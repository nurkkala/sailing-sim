import {hatches,portlights,portRadius} from './cabin-shell.js'
import {sunCloth} from '../world/materials.js'
import {reefGear} from './reef-gear.js'
import {setMainShape} from '../sim/reef.js'
import {sailFlow} from './yarn.js'
import * as T from 'three'
import {scene,mesh,rod,box,cyl,surface,canvasMap,sin,cos,PI,rng} from '../world/world.js'
import {small,vesselId,vessel} from '../places/voyage.js'
import {catamaran} from './hobie.js'
import {dinghy} from './dinghy.js'
export const {boat,rig,wheel}=vesselId==='hobie'?catamaran():small?dinghy():cutter()
function cutter(){
const boat=new T.Group(), boom=new T.Group(), jib=new T.Group()
scene.add(boat);boat.add(boom,jib)
const navy=0x102b48,ivory=0xf8edd0,black=0x151e28,silver=0xa8b6c0,teak=0xa66439
const metal=new T.MeshPhongMaterial({color:0xa2a6ae,specular:0xffffff,shininess:19})
function paint(map){return new T.MeshPhongMaterial({map,side:T.DoubleSide,vertexColors:true})}
function line(x,y,w,c,b){x.fillStyle=c;x.fillRect(0,y,2048,b)}
const gel=paint(canvasMap(256,512,c=>{
 c.fillStyle='#faedce';c.fillRect(0,0,256,512)
 line(c,0,0,'#112c47',56);line(c,21,0,'#dca754',9);line(c,68,0,'#122f52',6);line(c,419,0,'#122c47',93);line(c,400,0,'#173755',10)
}))
const deck=paint(canvasMap(512,1024,c=>{
 c.fillStyle='#432714';c.fillRect(0,0,512,1024)
 for(let i=0;i<512;i+=14){
 c.fillStyle='hsl(29,42%,'+(48+rng()*15)+'%)';c.fillRect(i,0,12.7,1024)
 for(let k=0;k<160;k++){c.fillStyle='rgba(70,30,10,.14)';c.fillRect(i+rng()*13,rng()*1024,1,rng()*120)}
 }
}))
let width=t=>1.96*Math.sin(t*2.39)**.77, height=t=>1.38-.43*t+.17*cos(t*5.8)
for(let side of [-1,1]){
 surface(boat,56,14,(t,v)=>[side*width(t)*(1-.34*v*v),height(t)-1.6*v,t*11.6-6-.52*v*t,t,1-v,.99-.45*v],gel)
 let prev
 for(let j=0;j<=10;j++){
 let t=j/10,x=side*width(t),y=height(t),z=t*11.6-6
 rod(boat,metal,[x,y,z],[x,y+.64,z],.021)
 if(prev)for(let dy of [0,.33,.64])rod(boat,dy===0?teak:metal,[prev[0],prev[1]+dy,prev[2]],[x,y+dy,z],dy? (j<3||j>8?.022:.009):.044)
 prev=[x,y,z]
 }
 for(let z of [-1.65,.21]){
 rod(boat,silver,[1.81*side,1.18,z],[0,15.9,-1.5],.012)
 rod(boat,silver,[1.81*side,1.18,z],[0,8.8,-1.5],.017)
 }
 rod(boat,black,[1.36*side,1.13,5.4],[0,16.6,-1.5],.013)
 for(let y of [8.8,12.6]){
 let x=(17-y)*.151*side
 rod(boat,silver,[0,y,-1.5],[x,y+.12,-1.4],.041)
 rod(boat,silver,[x,y+.12,-1.4],[1.81*side,1.2,-.1],.01)
 rod(boat,silver,[x,y+.12,-1.4],[0,16.6,-1.5],.01)
 }
 for(let z of [2,4.1]){
 cyl(boat,metal,1.4*side,1.43,z,.12,.24,.16);cyl(boat,black,1.4*side,1.56,z,.16,.05)
 }
 box(boat,ivory,side*1.26,1.17,3.14,.47,.34,3.81)
 box(boat,teak,side*1.24,1.35,3.14,.42,.043,3.74)
 rod(boat,metal,[side*1.48,1.1,5.58],[side*.74,1.1,5.58],.043)
 rod(boat,metal,[side*1.48,1.76,5.58],[side*.74,1.76,5.58],.031)
 rod(boat,metal,[side*.74,1.76,5.58],[side*.74,1.1,5.58],.031)
}
surface(boat,20,50,(u,t)=>[(2*u-1)*width(t),height(t),t*11.6-6,u,t],deck)
surface(boat,20,12,(s,v)=>[(s*2-1)*width(1)*(1-.34*v*v),height(1)-1.6*v,5.6-.52*v,s,1-v],paint(canvasMap(1024,512,c=>{
 c.fillStyle='#faedce';c.fillRect(0,0,1024,512);line(c,0,0,'#122d4c',64);line(c,82,0,'#112c47',8);line(c,390,0,'#173453',122)
 c.fillStyle='#102a46';c.textAlign='center';c.font='bold 156px Georgia, serif';c.fillText(vessel.name.toUpperCase().split('').join(' '),512,239);c.font='42px sans-serif';c.fillText('B A Y F I E L D',512,305)
})))
// Raised coachroof, bronze-trimmed ports and teak handrails.
box(boat,ivory,0,1.34,-.72,2.4,.64,4.56)
box(boat,ivory,0,1.68,-.65,2.29,.17,4.6)
box(boat,teak,0,1.42,1.62,1.15,.74,.14)
for(let i=0;i<9;i++)box(boat,0x6a3a1c,0,1.24+i*.057,1.698,.99,.012,.01)
for(const z of hatches){
 box(boat,teak,0,1.797,z,.86,.1,.81)
 box(boat,navy,0,1.855,z,.76,.03,.71)
}
for(const side of [-1,1]){
 for(const z of portlights){
  for(const [color,r,off] of [[0xae7945,.17,1.202],[0x113344,portRadius,1.226]]){
   let port=cyl(boat,color,off*side,1.47,z,r,.04)
   // The glass, lit from inside after dark.
   if(r<.15)(boat.userData.ports||=[]).push(port.material)
   port.rotation.z=PI/2
  }
 }
 box(boat,teak,side*.89,1.86,-.8,.062,.067,3.94)
 for(let z=-2.64;z<1.2;z+=.57)box(boat,teak,side*.89,1.81,z,.062,.12,.09)
 // Bowsprit pulpit and supporting stays.
 rod(boat,metal,[.31*side,1.57,-6.84],[.31*side,2.21,-6.84],.026)
 rod(boat,metal,[.31*side,2.21,-6.84],[side*.76,2.02,-4.32],.025)
 rod(boat,silver,[.26*side,1.51,-6.83],[.67*side,1.29,-4.68],.022)
 rod(boat,metal,[1.18*side,1.54,1.63],[.93*side,2.27,1.27],.023)
 for(let i=0;i<4;i++)cyl(boat,ivory,1.38*side,1.64+i*.024,2,.134,.021)
}
box(boat,teak,0,1.53,-6.02,.55,.13,2.11)
rod(boat,metal,[-.31,2.21,-6.84],[.31,2.21,-6.84],.026)
rod(boat,metal,[0,.12,-5.87],[0,1.49,-6.97],.028)
box(boat,0x122d44,0,-.66,.1,.42,1.42,7.8)
// Canvas dodger. Keep the center panel clear from the helm.
surface(boat,22,5,(s,t)=>[(s-.5)*2.4,2.33-.23*(s*2-1)**4-.18*(1-t)**3,.64+t*.98],navy)
surface(boat,16,4,(s,t)=>[(s-.5)*2.4,1.74+t*(.41-.23*(s*2-1)**4),.43+t*.21],new T.MeshPhongMaterial({color:0x89bac9,transparent:true,opacity:.28,side:T.DoubleSide}))
for(const v of [-1,-.37,.37,1])rod(boat,navy,[v*1.2,1.74,.43],[v*1.2,2.15-.23*v**4,.64],.025)
// Wheel, king spoke and compass pedestal rotate independently of hull heel.
const wheel=new T.Group()
boat.add(wheel);wheel.position.set(0,1.93,3.68)
cyl(boat,ivory,0,1.56,3.39,.135,1.1,.175)
cyl(boat,black,0,2.13,3.39,.18,.19)
const compassCard=mesh(boat,new T.CylinderGeometry(.169,.169,.096,64,1,true),new T.MeshBasicMaterial({map:canvasMap(2048,112,(c,w,h)=>{
 c.fillStyle='#0b1c2c';c.fillRect(0,0,w,h);c.fillStyle='#fbf0d4';c.textAlign='center';c.font='bold 45px sans-serif'
 for(let i=0;i<=360;i+=5){
  let x=w*i/360;c.fillRect(x,0,3,i%30?16:37)
  if(i%30===0)c.fillText(i%90?i/10:['N','E','S','W'][i/90%4],x,92)
 }
})}),0,2.23,3.39)
mesh(boat,new T.SphereGeometry(.163,24,12),0x243848,0,2.215,3.39)
box(boat,0xf74c22,0,2.23,3.564,.007,.113,.007)
for(const side of [-1,1])rod(boat,metal,[side*.24,1.06,3.31],[side*.24,2.26,3.31],.026)
rod(boat,metal,[-.24,2.26,3.31],[.24,2.26,3.31],.026)
mesh(wheel,new T.TorusGeometry(.61,.033,12,72),0x643718)
mesh(wheel,new T.TorusGeometry(.579,.012,8,72),metal)
for(let j=0;j<8;j++)rod(wheel,metal,[0,0,0],[sin(j*PI/4)*.59,cos(j*PI/4)*.59,0],.013)
rod(wheel,metal,[0,0,-.27],[0,0,.052],.09)
rod(wheel,0xbe934c,[0,0,.052],[0,0,.067],.058)
mesh(wheel,new T.TorusGeometry(.61,.037,12,12,.21),ivory).rotation.z=PI/2-.105
rod(wheel,0xad6437,[0,.32,0],[0,.54,0],.026)
cyl(boat,silver,0,9,-1.5,.084,15.5,.126)

const flag=surface(boat,12,2,(u,v)=>[-u*1.46,16.55+.41*v*(1-u)-u*.14,-1.5+.13*sin(u*8)],0xf0421a)
function cloth(main){
 let m=canvasMap(1024,2048,(c,w,h)=>{
 let bg=c.createLinearGradient(0,0,1024,0)
 for(let [i,v] of [[0,'#e8e6d8'],[.18,'#fffef4'],[.7,'#f8f7ec'],[1,'#d1d2cc']])bg.addColorStop(i,v)
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 if(main){
 line(c,1830,0,'#213c59',61);line(c,1903,0,'#c49a50',12);line(c,1928,0,'#193552',21)
 c.fillStyle='#193959';c.font='600 88px Arial';c.textAlign='center';c.fillText('USA',512,660);c.fillText('IP 38',512,759)
 c.beginPath();c.moveTo(560,261);c.lineTo(554,478);c.lineTo(278,478);c.quadraticCurveTo(471,418,560,261);c.fill()
 c.beginPath();c.moveTo(596,289);c.lineTo(755,478);c.lineTo(596,478);c.fill()
 }else{line(c,1989,0,'#163959',59);c.fillStyle='#264563';c.fillRect(996,0,28,2048)}
 for(let y=0;y<h;y+=157){
 let a=c.createLinearGradient(0,y,0,y+157)
 a.addColorStop(0,'#3228012a');a.addColorStop(.05,'#0000000f');a.addColorStop(.35,'#00000000');a.addColorStop(.98,'#ffffff22');a.addColorStop(1,'#00000032');c.fillStyle=a;c.fillRect(0,y,w,157)
 }
 for(let j=0;j<w;j+=205){c.fillStyle='#453c3620';c.fillRect(j,0,2,h)}
 for(let j=0;j<45000;j++){c.fillStyle='rgba(20,42,62,.05)';c.fillRect(rng()*w,rng()*h,1,6)}
 c.strokeStyle='#74675066';c.lineWidth=12;c.strokeRect(0,0,w,h)
 })
 return sunCloth(m)
}
boom.position.set(0,2.85,-1.5)
rod(boom,silver,[0,0,0],[0,0,5.85],.112)
surface(boom,30,64,(u,t)=>{
 let s=1-u,q=(1-t)**.84
 return [-q*(.72*sin(PI*s)+s*t*.8),.1+13.52*t+.18*s*q,5.73*s*q+.08,u,t,.93-.22*s**3+.06*cos(7*s)-.25*t**5]
},cloth(true))
// Each headsail pivots around its own inclined stay. The luffs stay fixed
// while the sheets lead from moving clews to their deck fittings.
function headsail(group,foot,head,span,lift){
 const run=-1.5-foot, rise=head-1.64
 group.position.set(0,1.64,foot)
 rod(boat,metal,[0,1.58,foot],[0,head,-1.5],.018)
 const sail=surface(group,22,36,(s,t)=>[0,rise*t+lift*s*(1-t),run*t+span*s*(1-t),s,t,.94-.25*s+.055*cos(5*s)],cloth(false))
 const roll=span>4?rod(group,ivory,[0,0,0],[0,rise,run],.085):null
 if(roll)cyl(group,navy,0,.08,0,.15,.16)
 const stream=sailFlow(sail,span,false,true)
 const clothPos=sail.geometry.attributes.position
 const rope=rod(boat,0xe1d6ba,[0,0,0],[0,1,0],.016)
 const clew=vec3()
 const stayAxis=new T.Vector3(0,rise,run).normalize()
 const p=new T.Vector3()
 // The headsails roll up around their stays as they come down.
 return (angle,time,loose,furl,air)=>{
  sail.visible=rope.visible=furl>.03
  const side=Math.tanh(angle*7)
  for(let i=0;i<clothPos.count;i++){
   const s=sail.geometry.attributes.uv.getX(i),t=sail.geometry.attributes.uv.getY(i)
   let billow=span*.119*side*sin(PI*s)*(1-.8*loose)+loose*.09*sin(s*16+time*16)*s
   p.set(billow,lift*s,span*s).multiplyScalar((1-t)*furl).applyAxisAngle(stayAxis,angle)
   p.y+=rise*t;p.z+=run*t
   clothPos.setXYZ(i,p.x,p.y,p.z)
   if(i===22)clew.copy(p).add(group.position)
  }
  if(roll){
   roll.visible=furl<.99
   roll.scale.x=roll.scale.z=Math.sqrt(1-furl)
  }
  stream(time,angle,loose,...air,furl)
  clothPos.needsUpdate=true
  setRope(rope,clew,new T.Vector3(1.48*side,1.4,span>4?1.98:-.55))
 }
}
const vec3=()=>new T.Vector3()
function setRope(rope,a,b){
 const d=b.clone().sub(a)
 rope.position.copy(a).lerp(b,.5)
 rope.scale.y=d.length()
 rope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
}
const staysail=new T.Group();boat.add(staysail)
const flyingJib=headsail(jib,-6.99,16.37,5.76,1.12)
const inner=headsail(staysail,-4.98,12.1,3.16,.5)
const sheet=rod(boat,ivory,[0,1,2],[0,2,2],.022)
const streamMain=sailFlow(boom.children[1],5.73,true)
const gear=reefGear(boom.children[1],5.73,.08,.1,.18,3,true)
function rig(t,angles,loose,rudder,heading,hoist,air,reef=0,jibArea=1){
 compassCard.rotation.y=-heading
 const [angle,outer,stay]=angles
 wheel.rotation.z=-rudder*PI*1.28
 boom.rotation.y=angle+.012*loose[0]*sin(16*t)
 boom.children[1].scale.x=-Math.tanh(angle*9)*(1-loose[0]*.82)
 // The mainsail drops onto the boom.
 setMainShape(boom.children[1],hoist[0],reef,.1,.08)
 streamMain(t,angle,loose[0],...air[0])
 gear(reef,hoist[0])
 flyingJib(outer,t,loose[1],hoist[1]*jibArea,air[1]);inner(stay,t,loose[2],hoist[2],air[2])
 flag.scale.x=-Math.sign(angle)||1
 setRope(sheet,new T.Vector3(sin(angle)*4.7,2.85,cos(angle)*4.7-1.5),new T.Vector3(0,1.25,2.62))
}

return {boat,rig,wheel}
}
