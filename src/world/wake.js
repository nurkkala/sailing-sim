import * as T from 'three'
const {sin,cos,abs,hypot,min,max}=Math

// Follow actual stern positions rather than rotating old foam with the boat.
// Broken foam: patches and holes, so the wake reads as froth and not as painted stripes.
function froth(){
 const n=128,data=new Uint8Array(n*n*4)
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647
 const layers=[8,16,32,64].map(k=>({k,v:Array.from({length:k*k},r)}))
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let sum=0
  layers.forEach(({k,v},o)=>{
   const x=i*k/n,y=j*k/n,a=x|0,b=y|0,f=x-a,g=y-b,at=(p,q)=>v[(q%k)*k+p%k]
   sum+=[.34,.28,.22,.16][o]*((at(a,b)*(1-f)+at(a+1,b)*f)*(1-g)+(at(a,b+1)*(1-f)+at(a+1,b+1)*f)*g)
  })
  const c=255*max(0,min(1,(sum-.42)*4.6))
  data.set([c,c,c,255],(j*n+i)*4)
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function wakeTrail(scene,size){
 const count=64,history=[]
 const geo=new T.BufferGeometry(),faces=[]
 const xyz=new T.BufferAttribute(new Float32Array(count*6*3),3)
 const colors=new T.BufferAttribute(new Float32Array(count*6*4),4)
 for(let i=1;i<count;i++)for(const n of [0,1,3,4]){
  const k=i*6+n
  faces.push(k-6,k,k+1,k-6,k+1,k-5)
 }
 const uv=new T.BufferAttribute(new Float32Array(count*6*2),2)
 geo.setAttribute('position',xyz);geo.setAttribute('color',colors);geo.setAttribute('uv',uv);geo.setIndex(faces)
 const strip=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,alphaMap:froth(),vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
 const drops=new T.BufferGeometry(),sprayPos=new T.BufferAttribute(new Float32Array(96*3),3)
 drops.setAttribute('position',sprayPos)
 const spray=new T.Points(drops,new T.PointsMaterial({color:0xeafaff,size:.057*Math.sqrt(size),transparent:true,opacity:.64,depthWrite:false}))
 strip.frustumCulled=spray.frustumCulled=false
 scene.add(strip,spray)
 let last,run=0
 return (t,x,z,h,v,chop,height,reduced,reset,daylight=1)=>{
  strip.material.color.setRGB(.8*daylight,.88*daylight,.92*daylight)
  spray.material.color.setRGB(daylight,daylight,daylight)
  const reverse=v<0,dir=h+(reverse?Math.PI:0),speed=min(1,abs(v)/6)
  const right=cos(dir),aft=sin(dir)
  if(reset||!last||t<last.t||hypot(x-last.x,z-last.z)>12*size||last.reverse!==reverse)history.length=0
  last={x,z,t,reverse}
  if(history.length&&t-history[history.length-1].t>18)history.pop()
  const X=x-4.8*size*aft,Z=z+4.8*size*right
  if(speed>.04&&(!history.length||hypot(X-history[0].x,Z-history[0].z)>.48*size)){
   run+=history.length?hypot(X-history[0].x,Z-history[0].z):0
   history.unshift({x:X,z:Z,right,aft,t,speed,run})
   if(history.length>count)history.pop()
  }
  const length=min(history.length,reduced?28:count)
  strip.visible=length>1
  geo.setDrawRange(0,max(0,length-1)*24)
  for(let i=0;i<length;i++){
   const p=history[i],age=t-p.t
   const alpha=.95*p.speed*max(0,1-age/18)**1.6*(1-i/(reduced?28:count))
   for(let j=0;j<6;j++){
    const side=j<3?-1:1,k=i*6+j
    const r=size*side*(1+age*.43+(j%3-1)*(.6+age*.2)+.13*sin(i+age))
    const u=p.x+r*p.right,w=p.z+r*p.aft
    xyz.setXYZ(k,u,height(u,w)+.028,w)
    uv.setXY(k,r/(2.4*size)+.5,p.run/(2.9*size))
    colors.setXYZW(k,1,1,1,j%3===1?alpha*(.78+.22*sin(p.t*17)):0)
   }
  }
  xyz.needsUpdate=colors.needsUpdate=uv.needsUpdate=true
  spray.visible=speed>.15&&!reduced
  if(!spray.visible)return
  const intensity=speed*min(1,.26+chop)
  const n=Math.floor(96*intensity)
  drops.setDrawRange(0,n)
  for(let i=0;i<n;i++){
   const f=(t*2.5+i*.618)%1
   const r=(i%2?1:-1)*size*(.76+f*(1.1+.46*sin(i)))
   const l=size*(-4.4+f*(1.7+speed)+.4*sin(i*9))
   const u=x+r*right-l*aft,w=z+r*aft+l*right
   sprayPos.setXYZ(i,u,height(u,w)+.035+size*intensity*f*(1-f)*(2.6+sin(i*3)),w)
  }
  sprayPos.needsUpdate=true
 }
}
