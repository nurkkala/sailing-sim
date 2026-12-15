import {lake,inland,coast} from './voyage.js'
export const {land,shoals,lights}=inland||coast
// Local transverse Mercator metres, origin at Devils Island Light. +z points south.
export const starts=lake.starts||[
 ['Devils Island • sea caves',240,-178,271,7],
 ['Raspberry Island Light',-6150,12210,330,66],
 ['Sand Island Light',-15740,8160,260,356],
 ['Stockton • Presque Isle Bay',13440,19240,90,186],
 ['Oak Island • west shore',-3160,16350,350,86],
 ['Bayfield • East Channel',-5840,29960,42,138],
 ['Outer Island Light',23780,-70,260,356],
 // On a line that passes close along the outer face of the City Dock's head, pointed down it.
 ['Bayfield • off the City Dock',-6253,29831,214,300]
]
export const bounds=lake.bounds||[-28300,-1620,30500,42900]
const buckets=new Map()
export const segments=[]
for(const island of land){
 const {edge}=island
 island.outline=new Path2D()
 let distance=0
 edge.forEach(([x,z,h],i)=>{
  if(i===0)island.outline.moveTo(x,z)
  else island.outline.lineTo(x,z)
  let [X,Z,H]=edge[(i+1)%edge.length]
  const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
  if(!len)return
  let seg={x,z,h,H,dx,dz,len,distance,name:island.name}
  distance+=len
  segments.push(seg)
  for(let u=Math.floor((Math.min(x,X)-55)/300);u<=Math.floor((Math.max(x,X)+55)/300);u++)
  for(let v=Math.floor((Math.min(z,Z)-55)/300);v<=Math.floor((Math.max(z,Z)+55)/300);v++){
   const key=u+v*1000
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(seg)
  }
 })
 island.outline.closePath()
}
// Keep water separate from the island polygons. Some canvas implementations
// normalize negative rectangle widths, which reverses a winding-based cutout.
export const lakeWater=land.find(area=>area.surround)?.outline
export const landAreas=land.filter(area=>!area.surround)
export function distanceTo({x,z,dx,dz,len},X,Z){
 const t=Math.max(0,Math.min(1,((X-x)*dx+(Z-z)*dz)/(len*len)))
 return Math.hypot(X-x-t*dx,Z-z-t*dz)
}
export function gap(x,z){
 let distance=60
 for(const seg of buckets.get(Math.floor(x/300)+1000*Math.floor(z/300))||[])
  distance=Math.min(distance,distanceTo(seg,x,z))
 return distance
}
export function inBounds(x,z){
 return x>bounds[0]&&x<bounds[2]&&z>bounds[1]&&z<bounds[3]
}

// Test the survey rings directly. An inland lake's outer ring encloses water,
// while individual island and mainland polygons enclose land.
export function onLand(x,z){
 return land.some(({edge,surround})=>{
  let inside=false
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
   const [u,v]=edge[i],[U,V]=edge[j]
   if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
  }
  return surround?!inside:inside
 })
}
