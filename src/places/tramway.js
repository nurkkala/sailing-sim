import * as T from 'three'
import {building} from './architecture.js'
import {raspberry,climb as mapClimb,quay as mapQuay,heading,up,run,deck,steps,tramSide,haul,stepHeight,bluff,top,buildings,local as mapLocal} from './raspberry.js'
const {PI,sin,cos,atan2,hypot}=Math,rad=PI/180
const relative=([x,z])=>[x-raspberry.x,z-raspberry.z]
const climb=(u,v)=>relative(mapClimb(u,v)),quay=(t,v)=>relative(mapQuay(t,v))
const iron=0x443f39,rust=0x804327,concrete=0xc2b99e,beam=0x654430,wood=0xa67645

// The pier follows the bend of the cribwork. The boardwalk stays level to
// the first riser, with a lower apron around the boathouse.
function pier({box,post,bar,mesh,sign,random}){
 function dock(line,from,to,v,width,y){
  const [a,b]=line(from,v),[c,d]=line(to,v),angle=atan2(c-a,d-b)
  const at=(color,t,side,h,w,r,l)=>{
   const [x,z]=line(t,v+side)
   box(color,x,y+h,z,w,r,l,angle)
  }
  const mid=(from+to)/2,len=to-from
  const guest=line===quay
  at(guest?0x4a4944:beam,mid,0,-.84,width-.15,1.46,len)
  if(guest){
   // Concrete panels over steel bins, with timber rub rails above the edge.
   for(let i=0;i<8;i++)at(i%2?0xc2b697:0xbfb398,from+(i+.5)*len/8,0,-.119,width,.238,len/8-.023)
   for(let i=0;i<80;i++)for(const s of [-1,1])at(0x62605b,from+(i+.5)*len/80,s*(width/2-.059),-.807,.083,1.13,.182)
   for(let i=0;i<15;i++)at(0x55504a,from+.82+i*1.59,0,-.862,width+.032,1.12,.082)
  }
  const n=guest?0:Math.ceil(len/.235)
  for(let i=0;i<n;i++)at([0xdcc095,0xd5b88e,0xc8a779,0xe1c89e][Math.floor(random()*4)],from+(i+.5)*len/n,0,-.056,width,.112,len/n-.009)
  for(const s of [-1,1]){
   const side=s*width/2
   for(let i=0;i<(guest?1:5);i++)at(i?beam:wood,mid,side,-.195-i*.269,.139,.224,len)
   for(let t=from+.31;t<to;t+=3.67){
    const [x,z]=line(t,v+side)
    if(guest)at(beam,t,side,-.533,.161,2.37,.213)
    else post(0x53463a,x,.04,z,.131,2.39,.122,9)
    at(iron,t,side+s*.074,-.53,.066,.31,.141)
   }
  }
 }
 dock(quay,-1.21,23,0,4.6,deck)
 dock(climb,-18.32,.1,0,4.8,deck-.034)
 dock(climb,-14,.26,5.6,7,deck-.081)
 dock(climb,-18.1,-11.97,8.9,2.24,deck-.117)
 // Boarding ladder at the guest end.
 for(const t of [19.47,20.14]){
  const [x,z]=quay(t,2.512),[u,v]=quay(t,2.092)
  bar(iron,[x,-.86,z],[x,deck+.64,z],.047)
  bar(iron,[x,deck+.64,z],[u,deck+.64,v],.047)
  bar(iron,[u,deck+.64,v],[u,deck,v],.047)
 }
 const [x,z]=quay(19.805,2.51)
 for(let i=0;i<8;i++)box(0x927257,x,deck-.285*i,z,.19,.056,.78,PI-heading*rad)
 // Life ring beside the boathouse.
 const [rx,rz]=climb(-1.14,-1.65)
 post(beam,rx,deck+.816,rz,.066,1.68)
 for(let i=0;i<8;i++){
  const ring=new T.TorusGeometry(.357,.077,8,8,PI/4)
  ring.rotateZ(i*PI/4)
  mesh(ring,i%2?0xfff4de:0xe54a19,rx-.096,deck+1.15,rz+.076,-up*rad)
 }
 const [u,v]=climb(-9,-1.9)
 for(const s of [-1,1])post(beam,u+s*.754*cos(up*rad),deck+.714,v+s*.754*sin(up*rad),.066,1.5)
 sign(u,deck+1.318,v,2.015,.672,-up*rad,g=>{
  g.fillStyle='#423a2e';g.fillRect(0,0,512,512)
  g.strokeStyle='#e4d5ae';g.lineWidth=6;g.strokeRect(12,24,488,464)
  g.scale(1,3);g.fillStyle='#fff3cf';g.textAlign='center'
  g.font='bold 41px Georgia,serif';g.fillText('Raspberry Island',256,78)
  g.font='600 24px sans-serif';g.fillText('L I G H T   S T A T I O N',256,125)
 })
}

function stairs({box,bar,post}){
 const at=(u,v,h)=>{const [x,z]=climb(u,v);return [x,stepHeight(u)+h,z]}
 const width=run/steps,face=-up*rad
 for(let i=0;i<steps;i++){
  const u=(i+.5)*width
  box(i%2?concrete:0xb6ae98,...at(u,0,-.41),2.29,.82,width+.002,face)
  box(0x665946,...at(u+.017,0,.009),2.14,.019,.035,face)
  if(i%2===0)box(beam,...at(u,tramSide,-.152),1.66,.197,.225,face)
 }
 // Inclined stringers, rail heads and sleepers, independent of the visitor lane.
 const pitch=Math.atan2(top-deck,run)
 box(0x776854,...at(run/2,tramSide,-.52),1.68,.776,hypot(run,top-deck),face).rotateX(pitch)
 for(const v of [tramSide-.567,tramSide+.567]){
  for(const [h,w,d] of [[-.01,.118,.112],[.079,.078,.068]])
   box(iron,...at(run/2,v,h),w,d,hypot(run,top-deck),face).rotateX(pitch)
 }
 for(const v of [-1.03,1.04]){
  for(let i=0;i<=19;i++)post(iron,...at(run*i/19,v,.491),.034,1.042)
  for(const h of [.41,1.03])bar(iron,at(0,v,h),at(run,v,h),h===1.03?.047:.027)
 }
 // The hoist room is inside the southern end of the brick building.
 const [x,z]=relative(mapLocal(buildings[1],5.36,3.64))
 bar(iron,at(run,tramSide,.55),[x,top+.77,z],.037)
 for(const v of [tramSide-.31,tramSide+.31])post(rust,...at(run,v,.33),.088,.796)
 bar(iron,at(run,tramSide-.341,.5),at(run,tramSide+.341,.5),.144)
}


// The platform stays level on its wedge-shaped frame. Only the tow cable
// changes length. Its uphill end stays at the fixed guide sheave.
function car(scene){
 const truck=new T.Group(),load=new T.Group(),wheels=[]
 truck.name='Supply tram';load.name='Crates';truck.rotation.y=-up*rad
 scene.add(truck);truck.add(load)
 const pitch=Math.atan2(top-deck,run),red=0xb23422
 function part(parent,geo,color,x,y,z){
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.71}))
  o.castShadow=o.receiveShadow=true
  o.position.set(x,y,z);parent.add(o)
  return o
 }
 const box=(p,c,x,y,z,w,h,d)=>part(p,new T.BoxGeometry(w,h,d),c,x,y,z)
 box(truck,wood,0,.951,0,1.435,.126,1.932)
 for(const s of [-1,1]){
  box(truck,rust,s*.51,.478,0,.083,.131,2.044).rotation.x=pitch
  for(const k of [-1,1]){
   const z=k*.57,h=.297-z*Math.tan(pitch)
   const wheel=part(truck,new T.CylinderGeometry(.166,.166,.12,12).rotateZ(PI/2),iron,s*.568,h,z)
   wheels.push(wheel)
   box(truck,rust,s*.46,(h+.885)/2,z,.094,.885-h,.092)
   box(truck,red,s*.722,1.326,k*.871,.074,.81,.072)
  }
  for(const y of [1.12,1.39,1.67])box(truck,red,s*.726,y,0,.088,.124,1.94)
  box(truck,red,0,.92,s*.94,1.489,.19,.115)
 }
 for(const [x,z,h,w] of [[-.33,.041,.81,.588],[.32,-.427,1.005,.61],[.32,.397,.568,.622]]){
  const d=x<0?1.381:.683
  box(load,0xce985b,x,1.018+h/2,z,w,h,d)
  for(let i=0;i<4;i++)box(load,0x966035,x,1.018+(i+.5)*h/4,z,w+.016,.012,d+.014)
  for(const s of [-1,1])box(load,0x6c5538,x+s*w*.329,1.021+h/2,z,.033,h+.035,d+.036)
  for(const s of [-1,1]){
   box(load,0x805739,x,1.018+h/2,z+s*d*.332,w+.019,h+.026,.06)
   box(load,0xe2be83,x,1.018+h/2,z+s*d*.433,w+.045,h+.048,.057)
  }
 }
 box(truck,iron,0,1.028,-.885,.142,.256,.131)
 const cable=part(scene,new T.CylinderGeometry(.024,.024,1,8),iron,0,0,0)
 cable.name='Hoist cable'
 const guide=mapClimb(run,tramSide),end=new T.Vector3(guide[0],top+.58,guide[1])
 const hook=new T.Vector3(),axis=new T.Vector3(0,1,0),direction=new T.Vector3()
 return t=>{
  const {u,loaded}=haul(t)
  const [x,z]=mapClimb(u,tramSide)
  truck.position.set(x,stepHeight(u),z)
  load.visible=loaded
  for(const wheel of wheels)wheel.rotation.x=-u/(.166*cos(pitch))
  hook.set(0,1.134,-.868).applyQuaternion(truck.quaternion).add(truck.position)
  direction.subVectors(end,hook)
  cable.position.lerpVectors(hook,end,.5)
  cable.scale.y=direction.length()
  cable.quaternion.setFromUnitVectors(axis,direction.normalize())
 }
}

export function tramway(scene,materials,random){
 const p=building(scene,{...raspberry,name:'Raspberry Island pier',y:0,yaw:0},bluff,materials,random)
 pier(p)
 stairs(p)
 p.end()
 const group=new T.Group()
 scene.add(group)
 const animate=car(group)
 return (t,x,z)=>{
  group.visible=hypot(x-raspberry.x,z-raspberry.z)<365
  if(group.visible)animate(t)
 }
}
