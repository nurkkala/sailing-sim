// Progress along the active leg of a route, with no DOM, so it can be tested in Node.
// Local coordinates in metres with z growing to the south. Velocity in metres per second.
const {hypot}=Math
// from and to are the ends of the leg, at is the boat and velocity is her actual motion
// over the ground, so leeway and sternway count.
// xte is metres off the leg, positive when the boat is to starboard of it.
// vmg is knots made good toward the end of the leg, negative when she is opening the distance.
export function legProgress(from,to,at,velocity){
 const dx=to[0]-from[0],dz=to[1]-from[1],length=hypot(dx,dz)
 const tx=to[0]-at[0],tz=to[1]-at[1],range=hypot(tx,tz)
 // A leg with no length has no line to be off. Only the range to the mark is left.
 const xte=length<1e-6?0:(dx*(at[1]-from[1])-dz*(at[0]-from[0]))/length
 const vmg=range<1e-6?0:(velocity[0]*tx+velocity[1]*tz)/range/.51444
 return {xte,vmg,range}
}
// On the small chart a distant mark and the bow can cover each other.
// Zoom inside 144 chart pixels, leaving room for the scale bar. The gap still shrinks as she closes.
export function approachScale(base,range){
 // A capsized boat can sit inside the smallest arrival circle (12 m).
 if(!(range>0))return base
 const gap=Math.max(12,range)*base
 return gap<144?base*Math.cbrt(144/gap)**2:base
}
// Motion over the ground from two positions, smoothed so a single frame does not flicker.
export function groundTrack(){
 let last=null,velocity=[0,0]
 return (x,z,seconds,reset=false)=>{
  if(reset){last=null;velocity=[0,0]}
  // A relocation or a clock set back starts a new baseline without inventing motion.
  if(!last||seconds<=last.seconds||hypot(x-last.x,z-last.z)>200){last={x,z,seconds};return velocity}
  const dt=seconds-last.seconds
  if(dt<.05)return velocity
  const blend=Math.min(1,dt/1.5)
  velocity=[velocity[0]+((x-last.x)/dt-velocity[0])*blend,velocity[1]+((z-last.z)/dt-velocity[1])*blend]
  last={x,z,seconds}
  return velocity
 }
}

// Index of the mark within reach of a chart point, nearest first, or -1.
export function nearestMark(waypoints,u,v,reach){
 let best=-1,near=reach
 waypoints.forEach(([x,z],i)=>{
  const d=hypot(x-u,z-v)
  if(d<=near){near=d;best=i}
 })
 return best
}
// A route without mark i. Later marks close up so the numbers stay consecutive.
export function removeMark(waypoints,i){
 if(!(i>=0&&i<waypoints.length))return waypoints
 return [...waypoints.slice(0,i),...waypoints.slice(i+1).map(([x,z,n])=>[x,z,n-1])]
}
// A route with mark i at a new position, keeping its number and place in the order.
export function moveMark(waypoints,i,[u,v]){
 if(!(i>=0&&i<waypoints.length))return waypoints
 return waypoints.map((p,j)=>j===i?[u,v,p[2]]:p)
}

// Saved routes, kept by lake and apart from the sail in progress. Anything unreadable in storage is dropped.
// Shape: {lake:[{name,points:[[x,z],...]}]}.
export const routeLimit=30
export function routeBook(saved){
 const book={}
 if(!saved||typeof saved!=='object'||Array.isArray(saved))return book
 const fine=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e6
 for(const lake of Object.keys(saved).slice(0,20)){
  if(lake.length>24||!Array.isArray(saved[lake]))continue
  const routes=saved[lake].filter(r=>r&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=40&&Array.isArray(r.points)&&r.points.length>0&&r.points.length<=500&&
   r.points.every(p=>Array.isArray(p)&&p.length===2&&fine(p[0])&&fine(p[1]))).slice(0,routeLimit).map(r=>({name:r.name.trim(),points:r.points.map(p=>[p[0],p[1]])}))
  if(routes.length)book[lake]=routes
 }
 return book
}
// A tidy name, or '' if there is nothing left of it.
export const routeName=text=>String(text??'').replace(/\s+/g,' ').trim().slice(0,40)
// Keep a route under a name. The same name on the same lake is replaced, anything else is added at the top.
export function keepRoute(book,lake,name,waypoints){
 const route={name,points:waypoints.map(p=>[p[0],p[1]])},list=book[lake]||[]
 const at=list.findIndex(r=>r.name.toLowerCase()===name.toLowerCase())
 if(at<0&&list.length>=routeLimit)return book
 return {...book,[lake]:at<0?[route,...list]:list.map((r,i)=>i===at?route:r)}
}
export function renameRoute(book,lake,index,name){
 const list=book[lake]||[]
 if(!list[index]||list.some((r,i)=>i!==index&&r.name.toLowerCase()===name.toLowerCase()))return book
 return {...book,[lake]:list.map((r,i)=>i===index?{...r,name}:r)}
}
export function dropRoute(book,lake,index){
 const list=(book[lake]||[]).filter((r,i)=>i!==index),next={...book,[lake]:list}
 if(!list.length)delete next[lake]
 return next
}
