// Bayfield as scenery: the town, the City Dock, the marina and the ferry, built from the plan in bayfield.js.
import * as T from 'three'
import {land} from './geography.js'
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
 if(Math.max(z,Z)>=28800&&Math.min(z,Z)<=30600)edges.push([x,z,X,Z])
})
function ashore(x,z){
 let inside=false
 for(const [u,v,U,V] of edges)if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 return inside
}
const height=mainland?plan.heightOn(mainland):()=>2
export const town=mainland?plan.town(ashore,height):{buildings:[],trees:[]}
// Where a person can walk once ashore.
export const walkable=footing(plan,town.buildings,ashore,height)
let lit=null

export function addHarbor(scene,woods){
 // Repeated parts are instanced: boxes, roof slopes, gable ends and boat hulls.
 const boxes=[],slopes=[],ends=[],glass=[],glow=[],hulls=[]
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
 const paint=[0xf4f0e6,0xf4f0e6,0xece3cc,0xd3dcd9,0xdccca6,0xbcc8b4,0xa3b1bb,0xcfa98e]
 const shingle=[0x4a4846,0x5d4a42,0x39424a,0x6d2f27]
 const brick=[0x8c4a3a,0x7a3f33,0x9b5b45,0x74503f,0xcbb89a,0xd8d2c4,0x58646e,0x8a6a4a]
 const brownstone=0x7d4c3b
 for(const b of town.buildings){
  if(b.kind==='house'){
   const wall=3+(b.floors-1)*2.6
   gabled(b,wall,Math.min(4.4,b.d*.34),paint[b.tone],shingle[b.tone%4],b.floors)
  }else if(b.kind==='store'){
   // A flat-roofed block with a cornice, shop glass at the street and windows above.
   const put=frame(b),wall=b.floors*3.4+.7
   put(boxes,0x6b6459,0,-1.4,0,b.w+.2,3,b.d+.2)
   put(boxes,brick[b.tone],0,wall/2,0,b.w,wall,b.d)
   put(boxes,0x3f3a36,0,wall+.2,0,b.w+.5,.4,b.d+.5)
   const n=Math.max(2,floor(b.w/3.2))
   for(const side of [-1,1]){
    put(pane(),0x2b424c,0,1.6,side*(b.d/2+.04),b.w*.78,2.1,.1)
    put(boxes,0x3a2a22,0,1.1,side*(b.d/2+.1),1.2,2.2,.12)
    for(let row=1;row<b.floors;row++)for(let i=0;i<n;i++)
     put(pane(),0x2b424c,b.w*((i+.5)/n-.5),1.9+row*3.4,side*(b.d/2+.04),1.1,1.7,.1)
   }
  }else if(b.kind==='steeple'){
   // The nave runs back from a tower at the lake end. Its ridge follows the nave, so the plan is turned a quarter.
   const nave={...b,w:b.d,d:b.w,yaw:b.yaw+PI/2}
   const put=gabled(nave,9,7.5,brownstone,0x3d4244)
   put(boxes,brownstone,-b.d/2-2.4,11,0,6.2,22,6.2)
   put(boxes,0xd9d2c0,-b.d/2-2.4,20.4,0,6.6,.5,6.6)
   const spire=new T.Mesh(new T.ConeGeometry(4.5,16,4),new T.MeshLambertMaterial({color:0x3c4a44})),u=-b.d/2-2.4
   spire.position.set(b.x+cos(nave.yaw)*u,b.y+30,b.z-sin(nave.yaw)*u)
   spire.rotation.y=b.yaw+PI/4;scene.add(spire)
  }else if(b.kind==='chapel'){
   const nave={...b,w:b.d,d:b.w,yaw:b.yaw+PI/2}
   const put=gabled(nave,4.4,5.2,0x7b6a58,0x44403c)
   put(boxes,0x7b6a58,-b.d/2+1.5,11,0,2.1,3,2.1)
   put(boxes,0x44403c,-b.d/2+1.5,13,0,2.6,1,2.6)
  }else if(b.kind==='courthouse'){
   // Brownstone, two tall floors, a pediment on columns facing the lake and a cupola.
   const put=gabled(b,10.5,4.2,0x8a5a44,0x4a4f52,2)
   for(let i=0;i<4;i++)put(boxes,0xe9e2d0,(i-1.5)*3.4,5,b.d/2+2.4,.75,10,.75)
   put(boxes,0xe9e2d0,0,10.3,b.d/2+1.5,13,.8,3.4)
   put(boxes,0xe9e2d0,0,16.4,0,4.6,4.4,4.6)
   put(boxes,0x4a4f52,0,19,0,5.2,.8,5.2)
  }else if(b.kind==='mansion'){
   // Old Rittenhouse Inn: red with white trim on a brownstone base, a gabled pavilion to the front and dormers above the porch.
   const red=0x8f2f2a,white=0xf4f0e6,roof=0x3f4447
   const put=gabled(b,8.8,5.2,red,roof,3)
   put(boxes,brownstone,0,.5,0,b.w+.5,1.2,b.d+.5)
   // The front pavilion's own gable faces the lake.
   gabled({...b,x:b.x+cos(b.yaw)*-3.5+sin(b.yaw)*(b.d/2+1.2),z:b.z-sin(b.yaw)*-3.5+cos(b.yaw)*(b.d/2+1.2),w:5.2,d:6.4,yaw:b.yaw+PI/2},9.6,3.4,red,roof,3)
   for(const u of [3,7])gabled({...b,x:b.x+cos(b.yaw)*u+sin(b.yaw)*(b.d/2-2.2),z:b.z-sin(b.yaw)*u+cos(b.yaw)*(b.d/2-2.2),w:2.2,d:2.6,yaw:b.yaw+PI/2},10.2,1.5,red,roof,0)
   // The porch wraps the front and the downhill side: a deck, a roof and a row of white posts.
   put(boxes,0xb9a888,0,1.1,b.d/2+1.6,b.w+3.4,.25,3.2);put(boxes,roof,0,4.3,b.d/2+1.6,b.w+3.8,.25,3.6)
   put(boxes,0xb9a888,b.w/2+1.6,1.1,0,3.2,.25,b.d);put(boxes,roof,b.w/2+1.6,4.3,0,3.6,.25,b.d+.4)
   for(let i=0;i<9;i++)put(boxes,white,(i-4)*(b.w+3)/8,2.7,b.d/2+3.05,.2,3,.2)
   for(let i=0;i<5;i++)put(boxes,white,b.w/2+3.05,2.7,(i-2)*b.d/4.4,.2,3,.2)
   put(boxes,white,0,8.75,b.d/2+.05,b.w+.1,.3,.12)
   put(boxes,brownstone,-b.w/2+2.5,14.3,-2,1.1,3.4,1.1)
  }else if(b.kind==='inn'){
   const put=gabled(b,9.4,3.6,0xe9dfc5,0x6d2f27,3)
   put(boxes,0xb9a888,0,3,b.d/2+1.5,b.w,.25,3)
   for(let i=0;i<7;i++)put(boxes,0xf4f0e6,(i-3)*b.w/6.2,1.5,b.d/2+2.8,.22,3,.22)
  }else if(b.kind==='shed'){
   // The marina's boat shed: metal, tall doors to the water.
   const put=gabled({...b,w:b.d,d:b.w,yaw:b.yaw+PI/2},9,2.6,0x6f8794,0x8d979c,0)
   put(boxes,0x39444b,b.d/2+.05,3.6,0,.12,7,9)
  }else if(b.kind==='station'){
   // Coast Guard station: white under a red roof, with a lookout.
   const put=gabled(b,6.2,2.8,0xf4f1ea,0x9e2b22,2)
   put(boxes,0xf4f1ea,b.w/2-2.5,9.5,0,3.4,4.6,3.4)
   put(boxes,0x9e2b22,b.w/2-2.5,12,0,4.1,.5,4.1)
   put(boxes,0xdddddd,-b.w/2+2,11,b.d/2+3,.16,17,.16)
  }else{
   gabled(b,2.9,1.2,0xf4f0e6,0x39424a)
  }
 }

 // City Dock: a concrete deck on timber piles, with lamps down its length.
 const lamp=new T.MeshBasicMaterial({color:0xffe9b8})
 for(const {from,to,width} of plan.piers){
  const dx=to[0]-from[0],dz=to[1]-from[1],length=hypot(dx,dz),yaw=atan2(dx,dz),ux=dx/length,uz=dz/length
  part(boxes,0xb9b3a3,(from[0]+to[0])/2,1.62,(from[1]+to[1])/2,width,.5,length,yaw)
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

 // Streets: asphalt with a sidewalk each side, laid on the hill in short lengths so they follow it.
 const road=[],shade=[],faces=[]
 function ribbon(start,end,across,half,lift,tone){
  // start and end are [s,v] ends of a centreline; across is the unit [s,v] sideways.
  const length=hypot(end[0]-start[0],end[1]-start[1]),n=Math.ceil(length/6)
  let before=null
  for(let i=0;i<=n;i++){
   const s=start[0]+(end[0]-start[0])*i/n,v=start[1]+(end[1]-start[1])*i/n
   const row=[-1,1].map(side=>plan.at(s+across[0]*half*side,v+across[1]*half*side))
   // Nothing is paved over the water.
   const dry=row.every(([x,z])=>ashore(x,z))
   if(dry){
    const first=road.length/3
    for(const [x,z] of row){road.push(x,height(x,z)+lift,z);shade.push(...tone)}
    if(before!==null)faces.push(before,before+1,first,before+1,first+1,first)
    before=first
   }else before=null
  }
 }
 const asphalt=[.2,.21,.22],walk=[.6,.59,.55]
 for(const v of plan.avenues){
  ribbon([-826,v],[-30,v],[0,1],3.6,.13,asphalt)
  for(const side of [-1,1])ribbon([-826,v+side*4.7],[-36,v+side*4.7],[0,1],.9,.07,walk)
 }
 for(const s of plan.streets){
  ribbon([s,-452],[s,564],[1,0],3.6,.13,asphalt)
  for(const side of [-1,1])ribbon([s+side*4.7,-452],[s+side*4.7,564],[1,0],.9,.07,walk)
 }
 const paving=new T.BufferGeometry()
 paving.setAttribute('position',new T.Float32BufferAttribute(road,3));paving.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 paving.setIndex(faces);paving.computeVertexNormals()
 // Drawn just ahead of the ground it lies on, so the hill does not show through at its creases.
 scene.add(new T.Mesh(paving,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})))

 // Signboards: the named avenues at the waterfront, and a board in front of each landmark.
 function board(text,x,y,z,post=true){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  g.font='600 44px Georgia,serif';c.width=Math.ceil(g.measureText(text).width)+56;c.height=76
  g.fillStyle='#1d4a3a';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#f1e7c9';g.lineWidth=4;g.strokeRect(5,5,c.width-10,c.height-10)
  g.font='600 44px Georgia,serif';g.fillStyle='#f6efd8';g.textAlign='center';g.textBaseline='middle';g.fillText(text,c.width/2,c.height/2+2)
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture}))
  sprite.scale.set(c.width/76*.62,.62,1);sprite.position.set(x,y,z);scene.add(sprite)
  if(post)part(boxes,0x3a3f3c,x,y-1.5,z,.1,2.5,.1)
 }
 for(const [v,name] of [[0,'Rittenhouse Ave'],[-112,'Manypenny Ave'],[112,'Washington Ave']])for(const s of [-43,-259]){
  const [x,z]=plan.at(s,v+5.6)
  if(ashore(x,z))board(name,x,height(x,z)+3,z)
 }
 for(const b of town.buildings)if(b.name){
  // The board stands on the lake side, clear of the porch.
  const reach=(['steeple','chapel','shed'].includes(b.kind)?b.d:b.d)/2+(b.kind==='steeple'?9:6)
  const x=b.x+sin(plan.facing)*reach,z=b.z+cos(plan.facing)*reach
  board(b.name,x,(ashore(x,z)?height(x,z):b.y)+2.2,z)
 }
 board('City Dock',...(([x,z])=>[x,deckHeight+2.6,z])(plan.at(14,3.2)))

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
 lit=instanced(unit,glow,new T.MeshLambertMaterial({emissive:0})).material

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
 const [rx,rz]=plan.at(-3,110)
 const apron=box(scene,0x8a8a84,rx,2.02,rz,11,.3,16);apron.rotation.y=plan.facing

 // Entrance lights: a post and a lantern each.
 for(const {at:[x,z],color,height} of plan.beacons){
  const tint=color==='red'?0xff3b30:0x29e36a
  cyl(scene,color==='red'?0xb3261e:0x1f8a4c,x,height/2,z,.16,height)
  const lantern=new T.Mesh(new T.SphereGeometry(.42,12,10),new T.MeshBasicMaterial({color:tint}))
  lantern.position.set(x,height+.35,z);scene.add(lantern)
 }

 // Trees between the houses: two crossed planes each, from the same atlas as the shore's pines.
 const vertices=[],uv=[],colors=[],index=[],cuts=[0,382,690,1060,1460,1774]
 for(const {x,y,z,h,pine} of town.trees){
  const kind=floor(random()*5),u0=(cuts[kind]+4)/1774,u1=(cuts[kind+1]-4)/1774,c=pine?.3+random()*.4:.62+random()*.5
  let angle=random()*PI
  for(let m=0;m<2;m++){
   const first=vertices.length/3
   for(const point of [0,1,2,3]){
    const p=point%2,v=point>>1,off=(p-.5)*h*(u1-u0)*(pine?2.4:3.1)
    vertices.push(x+cos(angle)*off,y-.8+v*h,z+sin(angle)*off)
    uv.push(p?u1:u0,v)
    // Hardwoods are tinted lighter and yellower than the pines.
    colors.push(c*(v?(pine?.72:.9):.25),c*(v?(pine?.86:1):.3),c*(v?(pine?.92:.55):.3))
   }
   index.push(first,first+1,first+2,first+1,first+3,first+2);angle+=PI/2
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,values,size] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size))
 g.setIndex(index);scene.add(new T.Mesh(g,woods))
}

// Windows and lamps come on after dark.
export function harborNight(on){
 if(lit)lit.emissive.setHex(on?0xffb35c:0)
}

// The dredged basins, drawn over the chart's shoal tint and under the land.
export function plotBasin(g){
 g.beginPath();g.moveTo(...plan.dredgedArea[0])
 for(const p of plan.dredgedArea)g.lineTo(...p)
 g.closePath();g.fillStyle='#164662';g.fill()
}
// The harbor on the chart and the small plotter: streets, piers, floats, the ferry and the lights.
export function plotHarbor(g,scale,big,phone,walker){
 const line=(from,to)=>{g.moveTo(...from);g.lineTo(...to)}
 g.save();g.lineCap='butt';g.lineJoin='round'
 if(scale>.07){
  g.beginPath()
  for(const v of plan.avenues)line(plan.at(-40,v),plan.at(-820,v))
  for(const s of plan.streets)line(plan.at(s,-450),plan.at(s,562))
  g.save()
  // Streets stop at the water's edge.
  if(mainland?.outline)g.clip(mainland.outline)
  g.strokeStyle='#f4e4ba';g.lineWidth=Math.max(5,1.2/scale);g.stroke()
  if(scale>.3){
   g.fillStyle='#694837'
   for(const {x,z,w,d,yaw} of town.buildings){
    g.save();g.translate(x,z);g.rotate(-yaw);g.fillRect(-w/2,-d/2,w,d);g.restore()
   }
  }
  g.restore()
  for(const {from,to,width} of plan.piers){
   g.beginPath();line(from,to);g.strokeStyle='#e9dcc0';g.lineWidth=Math.max(width,2.2/scale);g.stroke()
  }
  g.beginPath()
  for(const {from,to} of plan.floats)line(from,to)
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
 const label=(text,[x,z],size)=>{
  g.font='600 '+size/scale+'px Inter Variable'
  // Leave room for the blue marker and its caption on the walking chart.
  if(walker){
   const dx=Math.abs(x-walker.x)*scale,dz=(z-walker.z)*scale,k=phone?1.3:1
   if(!big||dz>-50*k&&dz<115*k&&dx<55*k+g.measureText(text).width*scale/2)return
  }
  g.strokeText(text,x,z);g.fillText(text,x,z)
 }
 if(big||scale>.07)label('Bayfield',scale>.07?plan.at(-330,60):plan.at(-900,300),big?(phone?30:21):24)
 if(big&&scale>.55){
  const small=phone?25:19
  label('City Dock',plan.at(95,34),small)
  label('Marina',[-6510,30092],small)
  label('Ferry',plan.at(52,134),small)
 }
 g.restore()
}
