// Bayfield as scenery: the town, the City Dock, the marina and the ferry, built from the plan in bayfield.js.
import * as T from 'three'
import {land} from './geography.js'
import {bayfieldMap} from './voyage.js'
import {pave,signposts,short} from './streets.js'
import {streetscape} from './buildings.js'
import {building,finishes} from './architecture.js'
import {carnegie} from './carnegie.js'
import {rittenhouse} from './rittenhouse.js'
import * as plan from './bayfield.js'
import {footing,deckHeight,floatHeight} from './ashore.js'
const {sin,cos,atan2,hypot,floor,PI}=Math,rad=PI/180
// world.js builds this scenery while it is itself loading, so these two helpers are repeated here, not imported from it.
function solid(parent,shape,color,x,y,z){
 const m=new T.Mesh(shape,new T.MeshLambertMaterial({color}))
 parent.add(m);m.position.set(x,y,z);return m
}
const box=(p,color,x,y,z,w,h,d)=>solid(p,new T.BoxGeometry(w,h,d),color,x,y,z)
const cyl=(p,color,x,y,z,r,h)=>solid(p,new T.CylinderGeometry(r,r,h,12),color,x,y,z)
// The town stands on the mainland. Only the stretch of its shore beside the town is needed to tell land from water.
const mainland=land.find(area=>!area.name&&!area.surround),edges=[]
if(mainland)mainland.edge.forEach(([x,z],i)=>{
 const [X,Z]=mainland.edge[(i+1)%mainland.edge.length]
 if(Math.max(z,Z)>=28800&&Math.min(z,Z)<=30700)edges.push([x,z,X,Z])
})
function ashore(x,z){
 let inside=false
 for(const [u,v,U,V] of edges)if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 return inside
}
const height=mainland?plan.heightOn(mainland):()=>2
export const town=mainland&&bayfieldMap?plan.town(ashore,height,bayfieldMap):{buildings:[],trees:[],roads:[],landmarks:[]}
// Where a person can walk once ashore.
export const walkable=footing(plan,town.buildings,ashore,height)
const lit=[]

export function addHarbor(scene,woods,broadleaf){
 // Repeated parts are instanced: boxes, roof slopes, gable ends and boat hulls.
 const boxes=[],slopes=[],ends=[],glass=[],glow=[],hulls=[],windows=[],lights=[]
 const part=(list,color,x,y,z,w,h,d,yaw=0,pitch=0)=>list.push([color,x,y,z,w,h,d,yaw,pitch])
 let seed=1883
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pane=()=>random()<.45?glow:glass
 // A building's own axes: u across its front, l toward the lake, v up from the ground.
 const frame=({x,y,z,yaw})=>(list,color,u,v,l,w,h,d,turn=0,pitch=0)=>
  part(list,color,x+cos(yaw)*u+sin(yaw)*l,y+v,z-sin(yaw)*u+cos(yaw)*l,w,h,d,yaw+turn,pitch)
 // Walls under a gabled roof whose ridge runs across the front.
 function gabled(b,wall,ridge,walls,roof,rows=1){
  const put=frame(b)
  put(boxes,0x6b6459,0,-1.4,0,b.w+.3,3,b.d+.3)
  put(boxes,walls,0,wall/2,0,b.w,wall,b.d)
  put(ends,walls,0,wall,0,b.w,ridge,b.d)
  put(slopes,roof,0,wall,0,b.w+.9,ridge*(1+.9/b.d),b.d+.9)
  const n=Math.max(2,floor(b.w/3))
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++)for(const side of [-1,1])
   put(pane(),0x2b424c,b.w*((i+.5)/n-.5),1.55+row*2.7,side*(b.d/2+.04),1.05,1.35,.1)
  // A front door and its step, for anyone walking past.
  if(rows){put(boxes,0x3a2a22,0,1.05,b.d/2+.09,1.05,2.1,.12);put(boxes,0x9a958a,0,.1,b.d/2+.6,1.7,.24,1)}
  return put
 }
 const brownstone=0x975942,cream=0xf4e9d2
 streetscape(scene,town,height,{
  box:(...args)=>part(boxes,...args),
  pane:(...args)=>part(random()<.45?lights:windows,0xffffff,...args)
 })
 const materials=finishes(lit,random)
 const custom={library:carnegie,mansion:rittenhouse}
 for(const b of town.landmarks){
  const {kind}=b
  if(custom[kind]){
   const parts=building(scene,b,height,materials,random)
   custom[kind](parts)
   parts.end()
   continue
  }
  // Turn the wall dimensions into the local frame of the entrance.
  const face=Math.abs(cos(b.yaw))>.5?b:{...b,w:b.d,d:b.w}
  const put=frame(face)
  if(kind==='steeple'||kind==='chapel'){
   const tall=kind==='steeple',tint=tall?brownstone:0x795b47,w=tall?6:3
   const nave={...b,w:b.w-2.2,d:b.d*.83,yaw:0}
   gabled(nave,tall?8.9:4.1,tall?6.4:4.9,tint,0x403d38)
   const h=tall?20:10,z=face.d/2-w/2
   put(boxes,tint,0,h/2,z,w,h,w)
   put(boxes,cream,0,h-.45,z,w+.38,.38,w+.38)
   put(boxes,0x54341d,0,1.48,face.d/2+.08,2.05,2.96,.2)
   for(const side of [-1,1])put(glass,0x263747,side*w*.15,h*.81,face.d/2+.05,w*.16,h*.18,.12)
   const rose=cyl(scene,0x354351,b.x+sin(b.yaw)*(face.d/2+.09),b.y+h*.43,b.z,tall?1.3:.74,.17)
   rose.rotation.z=PI/2
   const spire=solid(scene,new T.ConeGeometry(w*.84,tall?10:4,4),0x3c4543,b.x+sin(b.yaw)*z,b.y+h+(tall?5:2),b.z)
   spire.rotation.y=PI/4
  }else if(kind==='courthouse'){
   const h=11,w=10
   const hall={...face,d:face.d-2.6,z:b.z-cos(b.yaw)*1.25}
   gabled(hall,h,3.2,brownstone,0x45454a,2)
   const front=face.d/2
   put(ends,brownstone,0,h,front-1.9,4.6,2.65,w,PI/2)
   put(slopes,0x45454a,0,h,front-1.9,5.1,2.9,w+.65,PI/2)
   put(boxes,cream,0,h-.18,front-.86,w+.34,.44,2.4)
   for(let i=0;i<4;i++)put(boxes,brownstone,(i-1.5)*(w-.85)/3,h/2,front-.44,.62,h,.6)
   for(let j=0;j<7;j++)put(boxes,0xa48a72,0,.82-j*.19,front-.34+j*.32,w,.24,.42)
   put(boxes,0x513226,0,2.45,front-2.44,2,3.4,.26)
  }else if(kind==='station'){
   gabled(face,6.2,2.8,0xf4f1ea,0x9e2b22,2)
   put(boxes,0xf4f1ea,face.w/2-4,9,0,3.4,4.6,3.4)
   put(boxes,0x9e2b22,face.w/2-4,11.35,0,4.1,.5,4.1)
   put(boxes,0xdddddd,-face.w/2+2,9,face.d/2+.5,.16,17,.16)
  }else if(kind==='shed'||kind==='booth'){
   gabled(face,3.3,1.44,kind==='booth'?cream:0x87a8af,0x39424a)
  }
 }

 // City Dock: a concrete deck on timber piles, with lamps down its length.
 const lamp=new T.MeshBasicMaterial({color:0xffe9b8})
 for(const {from,to,width} of plan.piers){
  const dx=to[0]-from[0],dz=to[1]-from[1],length=hypot(dx,dz),yaw=atan2(dx,dz),ux=dx/length,uz=dz/length
  part(boxes,0xb9b3a3,(from[0]+to[0])/2,1.62,(from[1]+to[1])/2,width,.5,length,yaw)
  // Expansion joints and an oak rubbing strip along each face.
  for(let t=3;t<length-1;t+=5)part(boxes,0x90897d,from[0]+ux*t,deckHeight,from[1]+uz*t,width-.18,.009,.032,yaw)
  for(const side of [-1,1])
   part(boxes,0x654733,(from[0]+to[0])/2+uz*side*width/2,1.45,(from[1]+to[1])/2-ux*side*width/2,.085,.35,length,yaw)
  part(boxes,0x8d8778,(from[0]+to[0])/2,1.2,(from[1]+to[1])/2,width-.5,.5,length-.4,yaw)
  for(let t=3;t<length;t+=7)for(const side of [-1,1])
   part(boxes,0x4d4439,from[0]+ux*t+uz*side*(width/2-.25),-.3,from[1]+uz*t-ux*side*(width/2-.25),.42,3.6,.42,yaw)
  for(let t=26;t<length-4;t+=26){
   const x=from[0]+ux*t+uz*(width/2-.6),z=from[1]+uz*t-ux*(width/2-.6)
   part(boxes,0x2f3a40,x,3.9,z,.14,4.1,.14,yaw)
   const bulb=new T.Mesh(new T.SphereGeometry(.26,10,8),lamp);bulb.position.set(x,6.05,z);scene.add(bulb)
  }
 }
 // Marina floats and their finger piers, low on the water, held by steel piles.
 for(const {from,to} of plan.floats){
  const length=hypot(to[0]-from[0],to[1]-from[1])
  part(boxes,0xc9b48f,(from[0]+to[0])/2,.36,(from[1]+to[1])/2,2.4,.34,length,atan2(to[0]-from[0],to[1]-from[1]))
 }
 for(const {from,to} of plan.fingers){
  part(boxes,0xc9b48f,(from[0]+to[0])/2,.34,(from[1]+to[1])/2,.95,.3,hypot(to[0]-from[0],to[1]-from[1]),atan2(to[0]-from[0],to[1]-from[1]))
  part(boxes,0x6c7175,to[0],.9,to[1],.28,3.4,.28)
 }
 // Boats in their slips. Sailboats carry a mast and a covered boom; the rest are cruisers with a bridge.
 const covers=[0x27466e,0x27466e,0x6e2f2a,0x2f5d49,0xd8d4c6]
 plan.boats.forEach((b,i)=>{
  const yaw=PI-b.heading*rad,free=.55+b.length*.045
  const put=(list,color,l,v,w,h,d)=>part(list,color,b.x+sin(yaw)*l,v,b.z+cos(yaw)*l,w,h,d,yaw)
  put(hulls,b.color,0,-.28,b.beam,free+.28,b.length)
  put(boxes,0xe4ddc9,0,free+.02,b.beam*.8,.06,b.length*.82)
  if(b.sail){
   put(boxes,0xf2efe6,b.length*.04,free+.27,b.beam*.58,.5,b.length*.36)
   put(boxes,0xd9dcdc,b.length*.12,free+b.length*.62,.11,b.length*1.24,.11)
   put(boxes,covers[i%covers.length],-b.length*.11,free+1.3,.22,.24,b.length*.4)
  }else{
   put(boxes,0xf2efe6,b.length*.02,free+.6,b.beam*.72,1.2,b.length*.46)
   put(glass,0x22323a,b.length*.02,free+.85,b.beam*.74,.42,b.length*.4)
   put(boxes,0xf2efe6,-b.length*.06,free+1.45,b.beam*.6,.5,b.length*.26)
  }
 })


 // Gangways from the bank down to each float.
 for(const {from,to} of walkable.ramps){
  const top=height(...from),length=hypot(to[0]-from[0],to[1]-from[1],top-floatHeight)
  part(boxes,0x8d8778,(from[0]+to[0])/2,(top+floatHeight)/2,(from[1]+to[1])/2,1.5,.14,length,atan2(to[0]-from[0],to[1]-from[1]),Math.asin((top-floatHeight)/length))
 }

 pave(scene,town.roads,ashore,height)
 signposts(scene,town,height,(...args)=>part(boxes,...args))

 // The low stone breakwater and caisson at the south entrance.
 for(let i=1;i<plan.breakwater.length;i++){
  const [x,z]=plan.breakwater[i-1],[u,v]=plan.breakwater[i]
  part(boxes,0x716e69,(x+u)/2,.22,(z+v)/2,6,1.7,hypot(u-x,v-z)+1,atan2(u-x,v-z))
 }
 cyl(scene,0x756c62,plan.beacons[1].at[0],.35,plan.beacons[1].at[1],4.4,2.1)

 const lambert=new T.MeshLambertMaterial({side:T.DoubleSide})
 const unit=new T.BoxGeometry()
 // Roof slopes and gable ends share one prism: ridge across the front, eaves fore and aft.
 const prism=[-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,0,.5,.5,1,0]
 const slope=new T.BufferGeometry(),gable=new T.BufferGeometry()
 for(const [g,index] of [[slope,[0,2,5,0,5,3,1,4,5,1,5,2]],[gable,[0,1,2,3,5,4]]]){
  g.setAttribute('position',new T.Float32BufferAttribute(prism,3));g.setIndex(index);g.computeVertexNormals()
 }
 // A hull one unit long, wide and deep: transom aft, fullest forward of the middle, pointed bow.
 const deck=new T.Shape([[-.4,-.5],[.4,-.5],[.5,-.08],[.38,.28],[0,.5],[-.38,.28],[-.5,-.08]].map(p=>new T.Vector2(...p)))
 const hull=new T.ExtrudeGeometry(deck,{depth:1,bevelEnabled:false}).rotateX(PI/2).translate(0,1,0)
 function instanced(shape,items,material=lambert){
  const m=new T.InstancedMesh(shape,material,items.length),o=new T.Object3D(),color=new T.Color()
  items.forEach(([tint,x,y,z,w,h,d,yaw,pitch],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,yaw,0,'YXZ')
   o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,color.set(tint))
  })
  scene.add(m)
  return m
 }
 instanced(unit,boxes);instanced(slope,slopes);instanced(gable,ends);instanced(hull,hulls);instanced(unit,glass)
 // About half the windows are lit after dark.
 lit.push(instanced(unit,glow,new T.MeshLambertMaterial()).material)
 // A single pane per window keeps thousands of shop and house windows cheap.
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=128;c.height=128
 const tint=g.createLinearGradient(0,0,0,128)
 tint.addColorStop(0,'#527685');tint.addColorStop(.55,'#29404a');tint.addColorStop(1,'#152935')
 g.fillStyle=tint;g.fillRect(0,0,128,128)
 g.fillStyle='#c9dfff20'
 for(const x of [48,70,80]){
  g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x-60,128);g.lineTo(x-68,128);g.fill()
 }
 g.strokeStyle='#362c26';g.lineWidth=17;g.strokeRect(0,0,128,128)
 g.strokeStyle='#f6ead5';g.lineWidth=12;g.strokeRect(0,0,128,128)
 g.fillStyle='#ead4ae';g.fillRect(62,0,4,62);g.fillRect(0,60,128,4)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const sheet=new T.PlaneGeometry()
 instanced(sheet,windows,new T.MeshLambertMaterial({side:T.DoubleSide,map}))
 lit.push(instanced(sheet,lights,new T.MeshLambertMaterial({side:T.DoubleSide,map})).material)

 // The Madeline Island ferry, bow to the landing: black hull, white house on a bridge over the car deck.
 const boat=new T.Group();scene.add(boat)
 boat.position.set(plan.ferry.at[0],0,plan.ferry.at[1]);boat.rotation.y=PI-plan.ferry.heading*rad
 const {length,beam}=plan.ferry
 box(boat,0x15191c,0,.55,0,beam,1.9,length)
 box(boat,0x9e2b22,0,.02,0,beam+.06,.3,length+.06)
 box(boat,0x5c6468,0,1.53,0,beam-.5,.06,length-.6)
 for(const side of [-1,1])box(boat,0xf4f1ea,side*(beam/2-.15),2.2,0,.3,1.4,length-3)
 box(boat,0x8a9094,0,1.7,length/2+1.6,beam-2.4,.18,3.6).rotation.x=-.12
 for(const side of [-1,1])for(const end of [-1,1])box(boat,0xf4f1ea,side*(beam/2-.5),3.9,end*2.2,.3,4.7,.3)
 box(boat,0xf4f1ea,0,6.5,0,beam-.2,.3,6)
 box(boat,0xf4f1ea,0,7.9,-.3,4.6,2.5,4.2)
 box(boat,0x1e2d35,0,8.2,-.3,4.7,.8,4.3)
 box(boat,0x9e2b22,0,10.1,-1.6,.9,1.9,.9)
 ;[[0x9b2f2a,-1.9,6],[0x2f5a7a,1.9,5],[0xd7d7d2,-1.9,-6.5],[0x3d4a40,1.9,-7.4]].forEach(([color,x,z])=>{
  box(boat,color,x,2.05,z,1.8,.9,4.3);box(boat,0x1e2d35,x,2.7,z-.2,1.6,.5,2.2)
 })
 // A ramp and apron ashore for the ferry's bow.
 const [rx,rz]=plan.at(55,110)
 const apron=box(scene,0x8a8a84,rx,2.02,rz,11,.3,16);apron.rotation.y=plan.facing

 // Entrance lights: a post and a lantern each.
 for(const {at:[x,z],color,height} of plan.beacons){
  const tint=color==='red'?0xff3b30:0x29e36a
  cyl(scene,color==='red'?0xb3261e:0x1f8a4c,x,height/2,z,.16,height)
  const lantern=new T.Mesh(new T.SphereGeometry(.42,12,10),new T.MeshBasicMaterial({color:tint}))
  lantern.position.set(x,height+.35,z);scene.add(lantern)
 }

 // Share both tree atlases with the shore so the town changes with the seasons.
 const vertices=[],uv=[],colors=[],index=[],hard=[],cuts=[0,382,690,1060,1460,1774]
 for(const {x,y,z,h,pine} of town.trees){
  const kind=floor(random()*(pine?5:3))
  const u0=pine?(cuts[kind]+4)/1774:(256*kind+4)/768
  const u1=pine?(cuts[kind+1]-4)/1774:(256*(kind+1)-4)/768
  const c=pine?.3+random()*.4:.68+random()*.39,faces=pine?index:hard
  let angle=random()*PI
  for(let m=0;m<2;m++){
   const first=vertices.length/3
   for(const point of [0,1,2,3]){
    const p=point%2,v=point>>1,off=(p-.5)*h*(u1-u0)*2.4
    vertices.push(x+cos(angle)*off,y-.17+v*h,z+sin(angle)*off)
    uv.push(p?u1:u0,v)
    // Hardwoods are tinted lighter and yellower than the pines.
    colors.push(c*(v?(pine?.72:.9):.25),c*(v?(pine?.86:1):.3),c*(v?(pine?.92:.55):.3))
   }
   faces.push(first,first+1,first+2,first+1,first+3,first+2);angle+=PI/2
  }
 }
 const trees=new T.BufferGeometry()
 for(const [name,values,size] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])trees.setAttribute(name,new T.Float32BufferAttribute(values,size))
 trees.setIndex(index.concat(hard))
 trees.addGroup(0,index.length,0)
 trees.addGroup(index.length,hard.length,1)
 const canopy=new T.Mesh(trees,[woods,broadleaf])
 canopy.castShadow=true
 scene.add(canopy)
}

// Windows and lamps come on after dark.
export function harborNight(on){
 for(const glass of lit)glass.emissive.setHex(on?0xffb35c:0)
}

// The dredged basins, drawn over the chart's shoal tint and under the land.
export function plotBasin(g){
 g.beginPath();g.moveTo(...plan.dredgedArea[0])
 for(const p of plan.dredgedArea)g.lineTo(...p)
 g.closePath();g.fillStyle='#164662';g.fill()
}
// Cache the projected paths. The little plotter redraws while walking.
const paths=new Map(),outlines=new Path2D(),landmarks=new Path2D()
for(const {points,width} of town.roads){
 if(!paths.has(width))paths.set(width,new Path2D())
 const path=paths.get(width)
 path.moveTo(...points[0])
 for(let i=1;i<points.length;i++)path.lineTo(...points[i])
}
for(const b of town.buildings){
 const path=b.name?landmarks:outlines
 path.moveTo(...b.ring[0])
 for(let i=1;i<b.ring.length;i++)path.lineTo(...b.ring[i])
 path.closePath()
}
function plotTown(g,scale){
 g.lineCap='round'
 for(const [width,path] of paths){
  if(width<4&&scale<1)continue
  g.strokeStyle=width<4?'#cddeac':'#fff0cb'
  g.lineWidth=Math.max(width,1.4/scale);g.stroke(path)
 }
 if(scale>.3){
  g.fillStyle='#865d49';g.fill(outlines)
  g.fillStyle='#a14430';g.fill(landmarks)
  g.strokeStyle='#fff3c8';g.lineWidth=1.8/scale;g.stroke(landmarks)
 }
}

// The harbor on the chart and the small plotter: streets, piers, floats, the ferry and the lights.
export function plotHarbor(g,scale,big,phone,walker){
 const line=(from,to)=>{g.moveTo(...from);g.lineTo(...to)}
 g.save();g.lineCap='butt';g.lineJoin='round'
 if(scale>.07){
  g.save()
  if(mainland?.outline)g.clip(mainland.outline)
  plotTown(g,scale)
  g.restore()
  for(const {from,to,width} of plan.piers){
   g.beginPath();line(from,to);g.strokeStyle='#e9dcc0';g.lineWidth=Math.max(width,2.2/scale);g.stroke()
  }
  g.beginPath()
  for(const {from,to} of plan.floats)line(from,to)
  for(let i=1;i<plan.breakwater.length;i++)line(plan.breakwater[i-1],plan.breakwater[i])
  g.strokeStyle='#dec295';g.lineWidth=Math.max(2.4,1.4/scale);g.stroke()
  if(scale>.3){
   g.beginPath()
   for(const {from,to} of plan.fingers)line(from,to)
   g.lineWidth=Math.max(1,.8/scale);g.stroke()
   g.fillStyle='#f6f3ea'
   for(const b of plan.boats){
    g.save();g.translate(b.x,b.z);g.rotate(b.heading*rad)
    g.beginPath();g.ellipse(0,0,b.beam/2,b.length/2,0,0,2*PI);g.fill();g.restore()
   }
  }
  const f=plan.ferry
  g.save();g.translate(...f.at);g.rotate(f.heading*rad)
  g.fillStyle='#f6f3ea';g.strokeStyle='#15191c';g.lineWidth=Math.max(1,.8/scale)
  g.fillRect(-f.beam/2,-f.length/2,f.beam,f.length);g.strokeRect(-f.beam/2,-f.length/2,f.beam,f.length);g.restore()
  for(const {at:[x,z],color} of plan.beacons){
   g.beginPath();g.arc(x,z,Math.max(3.5,4.5/scale),0,2*PI)
   g.fillStyle=color==='red'?'#ff5a4d':'#35e07a';g.fill();g.lineWidth=1.4/scale;g.strokeStyle='#10202b';g.stroke()
  }
 }else{
  // Far out, the town is a mark on the shore.
  const [x,z]=plan.at(-60,40)
  g.fillStyle='#f4e4ba';g.strokeStyle='#513527';g.lineWidth=2/scale
  g.beginPath();g.rect(x-5/scale,z-5/scale,10/scale,10/scale);g.fill();g.stroke()
 }
 g.textAlign='center';g.lineWidth=5/scale;g.strokeStyle='#0b2533';g.fillStyle='#fff'
 const used=[],places=[],m=g.getTransform()
 const label=(text,[x,z],size,b=null,angle=0,street=false)=>{
  const u=m.a*x+m.e,v=m.d*z+m.f
  if(u<0||v<0||u>g.canvas.width||v>g.canvas.height)return
  g.font='600 '+size/scale+'px Inter Variable'
  const width=g.measureText(text).width*scale/2+7,height=size*.65
  const w=Math.abs(cos(angle))*width+Math.abs(sin(angle))*height,h=Math.abs(cos(angle))*height+Math.abs(sin(angle))*width
  if(street&&(u<w||v<h||u+w>g.canvas.width||v+h>g.canvas.height))return
  if(used.some(r=>Math.abs(u-r.u)<w+r.w&&Math.abs(v-r.v)<h+r.h))return
  if(walker){
   const dx=Math.abs(x-walker.x)*scale,dz=(z-walker.z)*scale,k=phone?1.3:1
   if(!big||dz>-42*k-h&&dz<97*k+h&&dx<53*k+w)return
  }
  used.push({u,v,w,h})
  if(b)places.push({building:b,x,z,w:w/scale,h:h/scale})
  g.save();g.translate(x,z);g.rotate(angle)
  g.textBaseline='middle'
  if(street){g.fillStyle='#173e35';g.strokeStyle='#f6ebc9';g.lineWidth=6/scale}
  if(b)g.fillStyle='#ffe3a0'
  g.strokeText(text,0,0);g.fillText(text,0,0);g.restore()
 }
 if((big||scale>.07)&&scale<=.55)label('Bayfield',scale>.07?plan.at(-330,60):plan.at(-900,300),big?(phone?30:21):24)
 if(big&&scale>.55){
  const size=phone?31:24
  label('City Dock',plan.at(95,22),size)
  label('Marina',[-6510,30092],size)
  label('Ferry',plan.at(74,131),size)
  for(const b of town.landmarks){
   if(scale<1&&!['mansion','library','inn','steeple','courthouse'].includes(b.kind))continue
   label(b.name,[b.x,b.z],size,b)
  }
  if(scale>1){
   const drawn=[]
   for(const {blades} of town.signs)for(const {name,x,z,dx,dz} of blades){
    const p=[x+dx*47,z+dz*47]
    if(drawn.some(r=>r.name===name&&hypot(r.x-p[0],r.z-p[1])*scale<440))continue
    const angle=atan2(dz,dx)
    const before=used.length
    label(short(name),p,phone?28:21,null,Math.abs(angle)>PI/2?angle-PI:angle,true)
    if(used.length>before)drawn.push({name,x:p[0],z:p[1]})
   }
  }
 }
 g.restore()
 return places
}
