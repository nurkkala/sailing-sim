// Prepare an isolated inland chart. No source properties travel with the geometry.
import {ShapeUtils,Vector2} from 'three'

const {cos,sin,round,abs,hypot,min,max}=Math,rad=Math.PI/180
const metre=x=>round(x*100)/100
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
function coordinate(p){
 check(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&abs(p[0])<=180&&abs(p[1])<=90,'Expected longitude,latitude')
 return p
}
function inside([x,z],ring){
 let inRing=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [u,v]=ring[i],[U,V]=ring[j]
  if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inRing=!inRing
 }
 return inRing
}
const inWater=(p,[outer,...islands])=>inside(p,outer)&&!islands.some(r=>inside(p,r))
const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
function distance([x,z],[u,v],[a,b]){
 const dx=a-u,dz=b-v
 const t=min(1,max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
 return hypot(x-u-t*dx,z-v-t*dz)
}
function mesh(rings){
 const [outer,...holes]=rings.map(r=>r.map(([x,z])=>new Vector2(x,z)))
 const faces=ShapeUtils.triangulateShape(outer,holes).flat()
 check(faces.length>0,'Cannot triangulate outline')
 return {verts:rings.flat(),faces}
}
function centroid(a,b,c){
 return [metre((a[0]+b[0]+c[0])/3),metre((a[1]+b[1]+c[1])/3)]
}
// Split the containing face for each supplied terrain height, so that
// adding relief never moves the waterline or fills an island channel.
function insert({verts,faces},p){
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2]
  const s=[cross(verts[a],verts[b],p),cross(verts[b],verts[c],p),cross(verts[c],verts[a],p)]
  if(min(...s)<=0&&max(...s)>=0)continue
  const n=verts.push(p)-1
  faces.splice(i,3,a,b,n)
  faces.push(b,c,n,c,a,n)
  return true
 }
 return false
}

export function generate(collection,{id,at,launch,draft=1.37}={}){
 check(!!id!==!!at,'Choose one lake ID or water coordinate')
 if(at)coordinate(at)
 check(Number.isFinite(draft)&&draft>0,'Expected positive draft in metres')
 const matches=[]
 for(const {geometry:g,properties:p,id:key} of collection.features){
  if(p?.depths_m!==undefined)continue
  if(id&&![key,p?.Permanent_Identifier,p?.GNIS_NAME].some(value=>value!=null&&String(value)===id))continue
  const parts=g?.type==='MultiPolygon'?g.coordinates:g?.type==='Polygon'?[g.coordinates]:[]
  for(const part of parts)if(!at||inWater(at,part))matches.push(part)
 }
 check(matches.length===1,'Expected exactly one water polygon. Try a point in open water.')
 const rings=matches[0]
 for(const ring of rings)for(const p of ring)coordinate(p)
 const [lon,lat]=at||rings[0].reduce(([u,v],[x,y],i)=>[u+(x-u)/(i+1),v+(y-v)/(i+1)],[0,0])
 // Same local east/south grid as sky.grid. Intended for small inland lakes.
 function local(point){
  const [x,y]=coordinate(point),dl=(x-lon)*rad
  return [metre(dl*6389550*cos(y*rad)),metre(-(y-lat)*111172-dl*dl*3194775*sin(y*rad)*cos(y*rad))]
 }
 const edges=rings.map(r=>{
  const points=r.map(local).filter(([x,z],i,a)=>!i||x!==a[i-1][0]||z!==a[i-1][1])
  check(points.length>=4&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1],'Invalid or open shoreline')
  points.pop()
  return points.map(([x,z])=>[x,z,.8])
 })
 const water=mesh(edges)
 const radius=water.verts.reduce((r,[x,z])=>max(r,abs(x),abs(z)),0)
 check(radius<20000,'Lake exceeds local grid limit')
 const limit=Math.ceil(radius+500)
 const rim=[[-limit,-limit,8],[limit,-limit,8],[limit,limit,8],[-limit,limit,8]]
 const land=edges.map((edge,i)=>({
  surround:!i,edge,name:i?'Island '+i:'Shore',label:edge[0].slice(0,2),
  ...mesh(i?[edge]:[rim,edge])
 }))
 const segments=edges.flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]]))
 const gap=p=>segments.reduce((d,[a,b])=>min(d,distance(p,a,b)),Infinity)
 const depth={nodes:[],points:[],triangles:[],bands:[]}
 let heights=0
 // Optional survey is already triangulated. Never interpolate across a
 // survey gap, land or the boundary between two disconnected basins.
 for(const {geometry:g,properties:p} of collection.features){
  if(g?.type==='Point'&&Number.isFinite(p?.height_m)){
   const point=[...local(g.coordinates),max(.8,p.height_m)]
   if(land.some(area=>insert(area,point)))heights++
  }
  if(p?.depths_m===undefined)continue
  check(g?.type==='Polygon'&&Array.isArray(p.depths_m),'Expected a sounding triangle')
  const r=g.coordinates[0]
  check(g.coordinates.length===1&&r.length===4&&r[0][0]===r[3][0]&&r[0][1]===r[3][1]&&p.depths_m.length===3&&p.depths_m.every(d=>Number.isFinite(d)&&d>=0),'Expected three surveyed depths in metres')
  const tri=r.slice(0,3).map((v,i)=>[...local(v),p.depths_m[i]])
  check(abs(cross(...tri))>.01,'Degenerate depth triangle')
  if(!tri.some(v=>inWater(v,edges)))continue
  check(tri.every(v=>inWater(v,edges))&&!segments.some(([u,v])=>inside(u,tri)||tri.some((a,i)=>{
   const b=tri[(i+1)%3]
   return cross(a,b,u)*cross(a,b,v)<0&&cross(u,v,a)*cross(u,v,b)<0
  })),'Depth triangle overlaps land')
  for(const v of tri)depth.triangles.push(depth.nodes.push(v)-1)
  depth.points.push(...tri)
 }
 function sounding(point){
  for(let i=0;i<depth.nodes.length;i+=3){
   const [a,b,c]=depth.nodes.slice(i,i+3),area=cross(a,b,c)
   const u=cross(b,c,point)/area,v=cross(c,a,point)/area,w=1-u-v
   if(min(u,v,w)>=-1e-8)return metre(u*a[2]+v*b[2]+w*c[2])
  }
  return null
 }
 const candidates=[]
 if(launch)candidates.push(local(launch))
 else{
  if(at)candidates.push([0,0])
  for(let i=0;i<depth.nodes.length;i+=3)candidates.push(centroid(...depth.nodes.slice(i,i+3)))
  for(let i=0;i<water.faces.length;i+=3)candidates.push(centroid(...water.faces.slice(i,i+3).map(j=>water.verts[j])))
 }
 let best=null
 for(const p of candidates){
  if(!inWater(p,edges))continue
  const clearance=gap(p),d=sounding(p)
  if(clearance<12||d!==null&&d<draft+.1)continue
  // Prefer measured clearance over a larger unsurveyed patch.
  if(!best||best.depth===null&&d!==null||(d===null)===(best.depth===null)&&clearance>best.clearance)
   best={point:p,clearance:metre(clearance),depth:d}
 }
 check(best,'No water launch with sufficient clearance and draft')
 const verified=best.depth!==null
 return {
  chart:{origin:[lat,lon],land,depth,lights:[],shoals:[]},
  water:{verts:water.verts.map(([x,z])=>[x,z,0]),faces:water.faces},
  shore:{terrain:{verts:land[0].verts,faces:land[0].faces},roads:[],trees:[],buildings:[],docks:[]},
  bounds:[-limit,-limit,limit,limit],
  launch:{...best,draft,verified},starts:verified?[['Open water',...best.point,90,0]]:[],
  terrainSamples:heights
 }
}
