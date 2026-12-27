import {onLand} from './geography.js'
import {inland,superior} from './voyage.js'
import {dredged} from './bayfield.js'
import {pierSounding} from './raspberry.js'
const data=inland?.depth||superior
export const {points,bands}=data
const {triangles,nodes}=data,grid=new Map()
const bin=(x,z)=>Math.floor(x/400)+1000*Math.floor(z/400)
function register(pts,type,entry){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const [x,z] of pts){
  x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
 }
 for(let i=Math.floor(x0/400);i<=Math.floor(x1/400);i++)
 for(let j=Math.floor(z0/400);j<=Math.floor(z1/400);j++){
  const key=i+1000*j
  if(!grid.has(key))grid.set(key,[[],[]])
  grid.get(key)[type].push(entry)
 }
}
for(let i=0;i<triangles.length;i+=3){
 let tri=[nodes[triangles[i]],nodes[triangles[i+1]],nodes[triangles[i+2]]]
 register(tri,0,tri)
}
for(const band of bands){
 if(band[1]<=9.1)register(band[2][0],1,band)
}
// Cache the covered region as one union so deep-water queries don't need to
// scan thousands of coastline points on every frame.
const mask=new Path2D(),ctx=document.createElement('canvas').getContext('2d')
function path(rings){
 const outline=new Path2D()
 for(const ring of rings){
  outline.moveTo(...ring[0]);for(const p of ring)outline.lineTo(...p)
  outline.closePath()
 }
 return outline
}
for(const band of bands){
 band.path=path(band[2])
 mask.addPath(band.path)
}
// Generalized depth areas can disagree with individual soundings. Preserve
// the point measurement, blending back to the area constraint over 20 m.
const spot=new Set(points.map(([x,z])=>x*100000+z))
function weight(x,z,u,v){
 const distance=Math.hypot(x-u,z-v)
 return distance<20&&spot.has(u*100000+v)?1-distance/20:0
}
let previous
export function sound(x,z){
 if(previous&&previous.x===x&&previous.z===z)return previous.depth
 // The chart's general depth areas miss two local landing approaches.
 const cut=inland?0:dredged(x,z)||pierSounding(x,z)
 const depth=cut&&!onLand(x,z)?Math.max(cut,sample(x,z)??0):sample(x,z)
 previous={x,z,depth}
 return depth
}
function sample(x,z){
 const bucket=grid.get(bin(x,z))
 if(!bucket||(inland?onLand(x,z):!ctx.isPointInPath(mask,x,z)))return null
 for(const [[ax,az,a],[bx,bz,b],[cx,cz,c]] of bucket[0]){
  let det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
  if(!det)continue
  let u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det
  if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
  let depth=u*a+v*b+(1-u-v)*c
  if(inland)return depth
  let bounded=Math.max(9.1,depth)
  for(const band of bucket[1]){
   if(ctx.isPointInPath(band.path,x,z,'evenodd')){bounded=Math.max(band[0],Math.min(band[1],depth));break}
  }
  return bounded+(depth-bounded)*Math.max(weight(x,z,ax,az),weight(x,z,bx,bz),weight(x,z,cx,cz))
 }
 return null
}
