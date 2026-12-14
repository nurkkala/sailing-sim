// Bayfield, Wisconsin: the town on its hillside and the harbor at the foot of Rittenhouse Avenue.
// Chart metres, east and south of Devils Island Light, like the rest of the Apostles.
// The shore, the ferry point and the south breakwall point are the charted ones. Streets, piers,
// slips and buildings are laid out from published descriptions (see CHARTS.md), not surveyed.
const {sin,cos,atan2,hypot,floor,PI}=Math
// Rittenhouse Avenue runs down the hill to the City Dock. `out` points down it and out along the dock
// (S 56° E); `along` follows the waterfront to the north-east.
const bearing=56*PI/180
export const foot=[-6532,29957],out=[sin(bearing),cos(bearing)],along=[cos(bearing),-sin(bearing)]
// A place by its distance down the avenue past the water's edge (s) and along the waterfront (v).
export const at=(s,v)=>[foot[0]+out[0]*s+along[0]*v,foot[1]+out[1]*s+along[1]*v]
export const place=(x,z)=>[(x-foot[0])*out[0]+(z-foot[1])*out[1],(x-foot[0])*along[0]+(z-foot[1])*along[1]]
// Yaw of a building that faces the lake, in the sense three.js and the inland lakes use.
export const facing=atan2(out[0],out[1])
export const inTown=(x,z)=>{const [s,v]=place(x,z);return s>-880&&s<190&&v>-470&&v<570}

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
// Harbor entrance lights on the south basin: green on the dock head, red on the breakwall point.
export const beacons=[
 {at:at(150,-42),color:'green',height:5.2},
 {at:[-6447,30137],color:'red',height:7.2}
]
export const ferry={at:at(19,110),heading:(atan2(-out[0],out[1])*180/PI+360)%360,length:27,beam:9}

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
// outer face of its head. Each line runs just inside the face, so a hull stops a metre or two off the timber.
export const docks=[
 [...at(30,3),...at(141,3)],
 [...at(152.5,-40),...at(152.5,40)]
]
// Everything else solid that is not on the chart: the other faces of the dock, the floats with
// the boats in their slips, and the ferry. Boats are kept off these the way they are off a dock.
export const hazards=[...docks,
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
const basin=[[-6418,29794],[-6290,29758],[-6232,29790],[-6228,30100],[-6290,30118],[-6432,30128],[-6567,30128],[-6567,29990],[-6521,29940],[-6500,29880],[-6462,29842]]
function within(ring,x,z){
 let inside=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [u,v]=ring[i],[U,V]=ring[j]
  if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 }
 return inside
}
// Dredged depth in metres at a spot, or 0 outside the harbor.
export const dredged=(x,z)=>x>-6570&&x<-6225&&z>29755&&z<30130&&within(basin,x,z)?3.6:0
export const dredgedArea=basin

// How many of the shore's own trees to keep at a spot: none on the waterfront, the charted points and piers, a few in town.
export function wooded(x,z){
 // South-west of the marina the chart shows a yacht club's piers and breakwall as slivers of land. No trees grow on those.
 if(x>-7110&&x<-6790&&z>30188&&z<30395)return 0
 if(!inTown(x,z))return 1
 const [s,v]=place(x,z)
 return s>-70&&v>-330&&v<330?0:.14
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

// Avenues run up the hill every block; streets cross them along it. Front Street is the first above the water.
export const avenues=[-448,-336,-224,-112,0,112,224,336,448,560],streets=[-48,-156,-264,-372,-480,-588,-696,-804]
// The buildings a sailor picks out from the water, placed by street and avenue.
export const landmarks=[
 // Holy Family Catholic Church: brownstone, the tallest steeple in town.
 {name:'Holy Family Church',kind:'steeple',at:at(-212,236),w:15,d:31},
 // Christ Episcopal Church, 1870: a small board and batten chapel on North 3rd Street.
 {name:'Christ Episcopal Church',kind:'chapel',at:at(-470,62),w:8,d:17},
 // The old county courthouse of 1883, brownstone, now the national lakeshore's headquarters.
 {name:'Old Courthouse',kind:'courthouse',at:at(-534,112),w:26,d:20},
 // Old Rittenhouse Inn, 301 Rittenhouse Avenue: the Queen Anne house built in 1890 for Allen C. Fuller,
 // three floors under a steep gabled roof, a gabled front pavilion and a porch wrapped round it.
 {name:'Old Rittenhouse Inn',kind:'mansion',at:at(-452,-28),w:19,d:15},
 {name:'Waterfront inn',kind:'inn',at:at(-30,44),w:30,d:13},
 {name:'Ferry landing',kind:'booth',at:at(-27,113),w:7,d:6},
 {name:'Marina shed',kind:'shed',at:at(-34,-104),w:20,d:34},
 {name:'Coast Guard station',kind:'station',at:at(-34,-176),w:22,d:11}
]
// The town: landmarks, storefronts near the dock, houses up the hill, and trees between them.
// onLand(x,z) and height(x,z) come from the chart, so nothing is built in the water.
export function town(onLand,height){
 const rand=seeded(1856),buildings=[],trees=[]
 const dry=(x,z,margin)=>onLand(x,z)&&[0,1,2,3,4,5,6,7].every(i=>onLand(x+margin*cos(i*PI/4),z+margin*sin(i*PI/4)))
 for(const mark of landmarks){
  const [x,z]=mark.at
  buildings.push({...mark,x,z,y:height(x,z),yaw:facing,tone:0})
 }
 const clear=(x,z,r)=>buildings.every(b=>hypot(b.x-x,b.z-z)>r+Math.max(b.w,b.d)*.6)
 for(let i=0;i<streets.length-1;i++)for(let j=0;j<avenues.length-1;j++){
  const s0=streets[i]-9,s1=streets[i+1]+9,v0=avenues[j]+9,v1=avenues[j+1]-9
  const core=i<2&&avenues[j]>=-224&&avenues[j+1]<=224
  // The town thins toward its edges and up the hill.
  const mid=(avenues[j]+avenues[j+1])/2,edge=Math.max(0,(Math.abs(mid-56)-240)/330)+i*.055
  const rows=core?3:3,columns=core?5:4
  for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
   if(rand()<(core?.1:.24+edge*.75))continue
   const s=s0+(s1-s0)*(r+.5+(rand()-.5)*.3)/rows,v=v0+(v1-v0)*(c+.5+(rand()-.5)*.3)/columns
   const [x,z]=at(s,v)
   if(!dry(x,z,16))continue
   const store=core&&rand()<.8
   const w=store?9+rand()*7:7.5+rand()*3.5,d=store?15+rand()*8:8.5+rand()*4
   if(!clear(x,z,Math.max(w,d)*.62))continue
   buildings.push({kind:store?'store':'house',x,z,y:height(x,z),w,d,
    yaw:facing+(store||rand()<.6?0:PI/2)+(rand()-.5)*.05,tone:floor(rand()*8),floors:store?2+(rand()<.3):1+(rand()<.62)})
  }
 }
 for(let n=0;n<4200&&trees.length<760;n++){
  const s=-860+rand()*800,v=-450+rand()*1000,[x,z]=at(s,v)
  if(!dry(x,z,10))continue
  // Streets stay open, so the grid reads from the water.
  if(streets.some(t=>Math.abs(t-s)<6.5)||avenues.some(t=>Math.abs(t-v)<6.5))continue
  if(buildings.some(b=>hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)*.75+2.5))continue
  trees.push({x,z,y:height(x,z),h:8+rand()*9,pine:rand()<.3})
 }
 return {buildings,trees}
}
