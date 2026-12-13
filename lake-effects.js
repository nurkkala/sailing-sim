// Local coordinates in metres, bearings clockwise from grid north.
const {sin,cos,hypot,exp,min,max,abs,sqrt,PI}=Math,rad=Math.PI/180
const clamp=(x,a,b)=>min(b,max(a,x))
const delta=(a,b)=>((a-b+540)%360)-180

// Build a sparse canopy/terrain height map once. The nearest upwind bank
// breaks the fetch. Higher banks and nearby trees lengthen the wind shadow.
export function windField(segments,trees=[],terrain=[]){
 const heights=new Map(),key=(x,z)=>Math.floor(x/32)+Math.floor(z/32)*10000
 function add(x,z,h){
  const k=key(x,z)
  heights.set(k,max(heights.get(k)||0,h))
 }
 for(const [x,z,y,h] of trees)add(x,z,y+h)
 for(const [x,z,y] of terrain)add(x,z,y)
 const edges=segments.map(s=>{
  const x=s.x+s.dx/2,z=s.z+s.dz/2
  let h=max(s.h,s.H)+ (trees.length?1:9)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
   h=max(h,heights.get(key(x+i*32,z+j*32))||0)
  return {...s,height:min(h,65)}
 })
 function ray(x,z,angle){
  const u=sin(angle*rad),v=-cos(angle*rad)
  let fetch=45000,height=0
  for(const s of edges){
   const det=u*s.dz-v*s.dx
   if(abs(det)<1e-9)continue
   const a=s.x-x,b=s.z-z
   const f=(a*v-b*u)/det
   if(f<0||f>1)continue
   const d=(a*s.dz-b*s.dx)/det
   if(d>0&&d<fetch){fetch=d;height=s.height}
  }
  return {fetch,loss:height?.72*exp(-fetch/(height*7)):0}
 }
 return (x,z,angle)=>{
  let loss=0,bend=0,fetch=0
  for(let j=-2;j<=2;j++){
   const hit=ray(x,z,angle+j*7),weight=(3-abs(j))/9
   loss+=hit.loss*weight
   bend-=j*hit.loss*weight*27
   fetch+=hit.fetch*weight
  }
  return {loss,bend,fetch}
 }
}
// Deep-water wavelength in metres for a wave period in seconds, kept within what the water surface can draw.
const shortest=3,longest=70
export const waveLength=period=>min(longest,max(shortest,9.81*period*period/(2*PI)))
// How far a hull follows the slope of the water, from 0 to 1. Waves much shorter than the boat pass under her
// with hardly a nod. Waves a few times her length carry her fully.
export const hullResponse=(length,hull)=>min(1,max(0,(length-.5*hull)/(2*hull)))
export function lakeConditions(field){
 let sample,age=0,local
 return (dt,x,z,wind,dir,reset=false)=>{
  age+=dt
  if(reset||!sample||age>.4||hypot(x-sample.x,z-sample.z)>12||abs(delta(dir,sample.dir))>4){
   sample={...field(x,z,dir),x,z,dir};age=0
  }
  if(reset||!local)local={loss:sample.loss,bend:sample.bend,fetch:sample.fetch,waves:0,direction:dir}
  const blend=1-exp(-dt/1.6)
  for(const k of ['loss','bend','fetch'])local[k]+=(sample[k]-local[k])*blend
  const speed=wind*(1-local.loss),angle=(dir+local.bend+360)%360
  // Fetch-limited significant wave height, SMB deep water approximation.
  const u2=(speed*.51444)**2
  const target=u2?min(1.85,.283*u2/9.81*Math.tanh(.0125*(9.81*local.fetch/u2)**.42)):0
  // The same approximation gives the period, and from it the length of the waves: longer as the sea builds.
  const span=u2?waveLength(7.54*sqrt(u2)/9.81*Math.tanh(.077*(9.81*local.fetch/u2)**.25)):shortest
  if(reset){local.waves=target;local.length=span}
  local.waves+=(target-local.waves)*(1-exp(-dt/(target>local.waves?38:68)))
  local.length=(local.length||shortest)+(span-(local.length||shortest))*(1-exp(-dt/(span>local.length?38:68)))
  if(speed>.1)local.direction=(local.direction+delta(angle,local.direction)*(1-exp(-dt/10))+360)%360
  return {wind:speed,direction:angle,waves:local.waves,waveFrom:local.direction,fetch:local.fetch,waveLength:local.length}
 }
}

export function dockNear(docks,x,z,heading,small){
 let best=null
 for(const [a,b,c,d] of docks||[]){
  const u=c-a,v=d-b,len=hypot(u,v)
  if(!len)continue
  const f=clamp(((x-a)*u+(z-b)*v)/(len*len),0,1)
  const dist=hypot(x-a-u*f,z-b-v*f)
  if(dist>(small?5:9)||best&&best.dist<=dist)continue
  const parallel=abs(sin(heading*rad)*u-cos(heading*rad)*v)/len
  best={dist,alongside:parallel>=cos(30*rad)&&f>.05&&f<1}
 }
 return best
}
export function dropAnchor(x,z,depth,small){
 const vertical=depth+(small?.5:1.2),rode=Math.ceil(vertical*5)
 return {x,z,rode,radius:Math.sqrt(rode**2-vertical**2)}
}
// Anchor at the centre of a swing circle. A dragging anchor creeps downwind.
export function swing(anchor,boat,dt,wind,direction,small){
 const u=-sin(direction*rad),v=cos(direction*rad),limit=small?23:30
 const drag=max(0,wind-limit)*.025*dt
 const move=min(1,dt*min(.2,wind*.0015))
 const x=anchor.x+drag*u,z=anchor.z+drag*v
 const dx=(boat.x-x)*(1-move)+u*anchor.radius*move
 const dz=(boat.z-z)*(1-move)+v*anchor.radius*move
 const scale=min(1,anchor.radius/(hypot(dx,dz)||1))
 return {anchor:{...anchor,x,z},x:x+dx*scale,z:z+dz*scale,
  a:(boat.a+delta(direction,boat.a)*min(1,dt*min(.14,wind*.01))+360)%360,dragging:drag>0}
}
