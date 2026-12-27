// Bayfield, Wisconsin: the town on its hillside and the harbor at the foot of Rittenhouse Avenue.
// Chart metres, east and south of Devils Island Light, like the rest of the Apostles.
// NOAA shore, OpenStreetMap town and a simplified, navigable harbor (see CHARTS.md).
const {sin,cos,atan2,hypot,floor,PI}=Math
// City Dock runs east from Rittenhouse Avenue. The T approximates OSM way 963456514.
export const foot=[-6486,29845],out=[1,0],along=[0,-1]
// A place by its distance out along City Dock (s) and north of its centreline (v).
export const at=(s,v)=>[foot[0]+out[0]*s+along[0]*v,foot[1]+out[1]*s+along[1]*v]
export const place=(x,z)=>[(x-foot[0])*out[0]+(z-foot[1])*out[1],(x-foot[0])*along[0]+(z-foot[1])*along[1]]
// Yaw of a building that faces the lake, in the sense three.js and the inland lakes use.
export const facing=atan2(out[0],out[1])
export const inTown=(x,z)=>x>=-7660&&x<=-6210&&z>=29000&&z<=30650

// City Dock: a pier out from the foot of Rittenhouse with a head across its end. It parts the
// north basin, where the ferry lands, from the south basin and its marina.
export const piers=[
 {name:'City Dock',from:at(-8,0),to:at(150,0),width:9},
 {name:'City Dock head',from:at(150,-42),to:at(150,42),width:8}
]
// Marina floats in the south basin, each walked from the shore. sides: which sides have slips (1 north, -1 south).
export const floats=[
 {from:[-6567,30030],to:[-6476,30030],sides:[1,-1]},
 {from:[-6567,30068],to:[-6456,30068],sides:[1,-1]},
 {from:[-6556,30106],to:[-6462,30106],sides:[1]}
]
// South basin entrance, with a low breakwater out from the point.
export const breakwater=[[-6443,30136],[-6398,30015],[-6377,30002]]
export const beacons=[
 {at:breakwater[2],color:'green',height:5.2},
 {at:[-6341,29959],color:'red',height:8.5}
]
export const ferry={at:at(76,110),heading:270,length:27,beam:9}

function seeded(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
// Finger piers and the boats lying in their slips.
export const fingers=[],boats=[]
{
 const rand=seeded(54814)
 const colors=[0xf4f1e8,0xf4f1e8,0xf4f1e8,0xe9e2cf,0x1f3552,0x1f3552,0x7b2a25,0x2f5a45,0xdfe6ea]
 for(const {from,to,sides} of floats){
  const length=hypot(to[0]-from[0],to[1]-from[1]),ux=(to[0]-from[0])/length,uz=(to[1]-from[1])/length
  for(const side of sides){
   // Unit vector away from the float on this side. North is -z.
   const nx=uz*side,nz=-ux*side
   for(let t=15;t<length-2;t+=8){
    fingers.push({from:[from[0]+ux*t,from[1]+uz*t],to:[from[0]+ux*t+nx*9.4,from[1]+uz*t+nz*9.4]})
    for(const offset of [-2.05,2.05]){
     if(t+offset>length-1||rand()<.22)continue
     const size=7.4+rand()*4.3,sail=rand()<.72,bowIn=rand()<.55
     const reach=1.5+size/2
     boats.push({x:from[0]+ux*(t+offset)+nx*reach,z:from[1]+uz*(t+offset)+nz*reach,
      // Heading in degrees, the way the player's is: 0 north, 90 east.
      heading:(atan2(nx,-nz)*180/PI+(bowIn?180:0)+360)%360,length:size,beam:size*.31,sail,color:colors[floor(rand()*colors.length)]})
    }
   }
  }
 }
}

// Where the player can lie alongside: the north face of the City Dock, as the harbor guide says, and the
// outer face of its head. The inset lines leave room to slow down before taking up the slack.
export const docks=[
 [...at(42,3),...at(141,3)],
 [...at(152.5,-40),...at(152.5,40)]
]
// Everything else solid that is not on the chart: the other faces of the dock, the floats with
// the boats in their slips, and the ferry. Boats are kept off these the way they are off a dock.
export const hazards=[...docks,
 [...breakwater[0],...breakwater[1]],[...breakwater[1],...breakwater[2]],[-6343,29959,-6339,29959],
 [...at(6,-3),...at(143,-3)],
 [...at(147.5,-40),...at(147.5,-7)],[...at(147.5,7),...at(147.5,40)]
]
for(const {from,to,sides} of floats){
 hazards.push([...from,...to])
 // The line of bows and sterns on each side that has slips.
 for(const side of sides)hazards.push([from[0]+12,from[1]-side*11,to[0],to[1]-side*11])
 hazards.push([to[0]+2,to[1]-(sides.includes(1)?11:0),to[0]+2,to[1]+(sides.includes(-1)?11:0)])
}
{
 const h=ferry.heading*PI/180,l=ferry.length/2
 hazards.push([ferry.at[0]-sin(h)*l,ferry.at[1]+cos(h)*l,ferry.at[0]+sin(h)*l,ferry.at[1]-cos(h)*l])
}

// Both basins and their approach are dredged. The chart's general depth area shows 0 to 6 ft here.
const basin=[[-6470,29784],[-6421,29726],[-6290,29726],[-6232,29790],[-6228,30100],[-6290,30118],[-6432,30128],[-6567,30128],[-6567,29990],[-6521,29940],[-6500,29880],[-6462,29842]]
function within(ring,x,z){
 let inside=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [u,v]=ring[i],[U,V]=ring[j]
  if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 }
 return inside
}
// Dredged depth in metres at a spot, or 0 outside the harbor.
export const dredged=(x,z)=>x>-6570&&x<-6225&&z>29725&&z<30130&&within(basin,x,z)?3.6:0
export const dredgedArea=basin

// How many of the shore's own trees to keep at a spot: none on the waterfront, the charted points and piers, a few in town.
export function wooded(x,z){
 // South-west of the marina the chart shows a yacht club's piers and breakwall as slivers of land. No trees grow on those.
 if(x>-7110&&x<-6790&&z>30188&&z<30395)return 0
 if(!inTown(x,z))return 1
 // The town plants its own trees clear of mapped roads, paths and houses.
 return 0
}

// Ground height from a charted land area's own mesh, for the ground under the town.
export function heightOn({verts,faces}){
 const tris=[]
 for(let i=0;i<faces.length;i+=3){
  const t=[verts[faces[i]],verts[faces[i+1]],verts[faces[i+2]]]
  if(t.some(([x,z])=>hypot(x-foot[0]+300,z-foot[1]+150)<1500))tris.push(t)
 }
 return(x,z)=>{
  for(const [[ax,az,a],[bx,bz,b],[cx,cz,c]] of tris){
   const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
   if(!det)continue
   const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return u*a+v*b+(1-u-v)*c
  }
  return 2
 }
}

// Roads and outlines are local OSM data, stored in decimetres. The same rings
// drive the chart, scenery, tree clearance, walking and destination picker.
const names={steeple:'Holy Family Church',chapel:'Christ Episcopal Church',courthouse:'Old Courthouse',
 social:'St. James Social',books:'Apostle Islands Booksellers',library:'Bayfield Carnegie Library',
 mansion:'Old Rittenhouse Inn',inn:'Bayfield Inn',booth:'Ferry landing',shed:'Marina office',station:'Coast Guard station'}
// Direction of each main facade. Three.js yaw starts facing south.
const front={mansion:0,courthouse:0,inn:PI/2,library:PI/2,social:PI,books:PI,steeple:-PI/2}
// Treads and walkers share the slope from the landing to the street.
const steps={
 library:{u:0,z:9.46,top:1.859,w:3.97,n:13,run:.338},
 mansion:{u:-.68,z:9.74,top:1.26,w:2.58,n:11,run:.345},
 courthouse:{u:0,z:10.38,top:1.12,w:3.22,n:15,run:.337}
}
const metres=points=>points.map(([x,z])=>[x/10,z/10])

function lineDistance(points,x,z,closed=false){
 let best=Infinity
 for(let i=closed?0:1,j=closed?points.length-1:0;i<points.length;j=i++){
  const [a,b]=points[j],[c,d]=points[i],u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  best=Math.min(best,(a+t*u-x)**2+(b+t*v-z)**2)
 }
 return Math.sqrt(best)
}
export function nearBuilding(b,x,z,r){
 if(Math.abs(x-b.x)>b.w/2+r||Math.abs(z-b.z)>b.d/2+r)return false
 return within(b.ring,x,z)||lineDistance(b.ring,x,z,true)<=r
}
export function streetAt(roads,x,z){
 let best=Infinity,name=null
 for(const road of roads){
  if(!road.name)continue
  const dist=lineDistance(road.points,x,z)
  if(dist<=road.width/2+4&&dist<best){best=dist;name=road.name}
 }
 return name
}

// A blade runs along the same centreline as its street. Where North becomes
// South at Rittenhouse, put the two names on their own sides of the avenue.
export function crossings(roads){
 const nodes=new Map(),posts=[]
 for(const {name,points,width} of roads)if(name)points.forEach(([x,z],i)=>{
  const key=x+','+z
  if(!nodes.has(key))nodes.set(key,new Map())
  const [u,v]=points[i+1]||points[i-1]
  const length=hypot(u-x,v-z)
  if(length)nodes.get(key).set(name,{name,x,z,width,dx:(u-x)/length,dz:(v-z)/length})
 })
 for(const node of nodes.values()){
  const streets=[...node.values()],avenue=streets.find(s=>Math.abs(s.dx)>.8)
  if(!avenue)continue
  for(const cross of streets){
   if(Math.abs(cross.dz)<.8)continue
   const x=avenue.x-Math.sign(cross.dz)*(cross.width/2+1.3)
   const z=avenue.z+Math.sign(cross.dz)*(avenue.width/2+1.3)
   posts.push({x,z,blades:[avenue,cross]})
  }
 }
 return posts
}

export function town(onLand,height,map){
 const rand=seeded(1856),buildings=[],trees=[]
 const roads=map.roads.map(([name,width,path])=>({name,width,points:metres(path)}))
 for(const [kind,levels,points] of map.buildings){
  const ring=metres(points),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs)
  const x=Math.min(...xs)+w/2,z=Math.min(...zs)+d/2
  // The NOAA bank takes precedence where the two sources disagree.
  if(!onLand(x,z)||ring.some(p=>!onLand(...p)))continue
  const y=height(x,z),yaw=front[kind]??facing
  let stairs
  if(steps[kind]){
   const {u,z:l,run,n,top}=steps[kind],end=l+run*n
   const bottom=height(x+cos(yaw)*u+sin(yaw)*end,z-sin(yaw)*u+cos(yaw)*end)-y
   stairs={...steps[kind],end,rise:(top-bottom)/n}
  }
  buildings.push({kind,name:names[kind],ring,x,z,w,d,y,yaw,stairs,
   tone:floor(rand()*8),floors:levels||(kind==='garage'?1:['house','store'].includes(kind)?1+(rand()<.62):2)})
 }
 // Index street segments by nearby cells once, before planting the town.
 const paths=new Map()
 const cell=(x,z)=>floor(x/32)+floor(z/32)*1000
 for(const {points,width} of roads)for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],r=width/2+2
  for(let u=floor((Math.min(a[0],b[0])-r)/32);u<=floor((Math.max(a[0],b[0])+r)/32);u++)
   for(let v=floor((Math.min(a[1],b[1])-r)/32);v<=floor((Math.max(a[1],b[1])+r)/32);v++){
    const key=u+v*1000
    if(!paths.has(key))paths.set(key,[])
    paths.get(key).push({line:[a,b],r})
   }
 }
 const [west,north,east,south]=map.bounds
 for(let n=0;n<6500&&trees.length<1800;n++){
  const x=west+rand()*(east-west),z=north+rand()*(south-north)
  if(!onLand(x,z)||!onLand(x+12,z)||z>29700&&z<30190&&x>-6560)continue
  if(paths.get(cell(x,z))?.some(p=>lineDistance(p.line,x,z)<p.r))continue
  if(buildings.some(b=>nearBuilding(b,x,z,b.name?9:3.5)))continue
  trees.push({x,z,y:height(x,z),h:7+rand()*9,pine:rand()<.3})
 }
 // Mature trees frame a few public entrances. Keep the sidewalks open.
 const gardens={
  mansion:[[-13.4,11.3,14.9],[-15.9,.7,14.8],[15,-12,18],[17,-5,11]],
  library:[[-12,8,11.7],[11.3,9,9.2],[14.1,4.8,14.7]],
  courthouse:[[-14,14,14],[13.3,13,16.7]],
  chapel:[[-10,10.1,7.3],[-12,-10,12.1],[11,-10,14.1]],
  steeple:[[-14,7,10.1],[14.9,9.4,15.4]],
  inn:[[18.7,20.5,12.2],[-16,19.8,8.6]]
 }
 for(const b of buildings)for(const [u,l,h] of gardens[b.kind]||[]){
  const x=b.x+cos(b.yaw)*u+sin(b.yaw)*l,z=b.z-sin(b.yaw)*u+cos(b.yaw)*l
  if(!onLand(x,z)||buildings.some(t=>nearBuilding(t,x,z,3)))continue
  if(roads.some(r=>lineDistance(r.points,x,z)<r.width/2+.5))continue
  trees.push({x,z,y:height(x,z),h,pine:false})
 }
 const signs=crossings(roads).filter(p=>onLand(p.x,p.z)&&!buildings.some(b=>nearBuilding(b,p.x,p.z,.8)))
 return {buildings,trees,roads,signs,landmarks:buildings.filter(b=>b.name)}
}
