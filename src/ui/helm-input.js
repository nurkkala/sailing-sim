import * as T from 'three'
import {degrees} from '../world/sky.js'
const $=id=>document.getElementById(id)
const {sin,cos,PI}=Math
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export function bindHelm(state,{keys,panel,sailKeys,sailsCount,trims,maxTrim,vessel,small,raised,cam,wheel,show,binoculars,toggleRadar,changeCamera,recenter,secure,plan,moveCrew,setMotor,setSail,feet,setAshore}){
function press(k,down){
 if(k.length!==1||!'adwsrftg'.includes(k))return
 if(down&&((sailsCount<3&&'tg'.includes(k))||(sailsCount<2&&'rf'.includes(k))))return
 // Ashore the helm keys walk her, and the sheets are out of reach.
 if(state.walker){
  if('adws'.includes(k)){feet[k]=down?1:0;document.querySelector('[data-walk="'+k+'"]')?.classList.toggle('down',down)}
  return
 }
 if(down&&'ad'.includes(k))state.manualHelm()
 keys[k]=down
 if(down&&'wsrftg'.includes(k))$('auto').checked=false
 document.querySelector('[data-key="'+k+'"]')?.classList.toggle('down',down)
}
let code=e=>({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'})[e.key]||e.key.toLowerCase()
window.onkeydown=e=>{
 const k=code(e)
 if(e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(panel.open&&!(k==='m'&&!$('atlas').hidden||k===' '&&!$('break').hidden||k==='?'&&!$('guide').hidden))return
 if(state.walker)feet.fast=e.shiftKey
 if(k===' '&&e.target===$('motor')&&e.target.getAttribute('aria-disabled')==='true')return
 if(k===' ')e.preventDefault()
 if(e.repeat)return
 if(k===' ')show('break')
 if(k==='b')binoculars(!state.sight)
 if(k==='escape'){if(state.sight)binoculars(false);else toggleRadar(false)}
 if(k==='v'&&!state.sight)toggleRadar()
 if(k==='m'){if(state.sight)binoculars(false);show('atlas')}
 if(k==='c'&&!state.walker){if(state.sight)binoculars(false);changeCamera()}
 if(k==='h')document.body.classList.toggle('clean')
 if(k==='k')secure()
 if(k==='o'&&!$('quickAshore').hidden)setAshore(!state.walker)
 if(k==='z')plan.step(e.shiftKey?-1:1)
 if(k==='t'&&vessel.cat)moveCrew(state.crewPlace+1)
 if(k==='e')setMotor(true,state.order+1)
 if(k==='q')setMotor(true,state.order-1)
 if(k==='x')setMotor(false)
 if(k.length===1&&'123'.includes(k))setSail(+k-1,!raised[+k-1])
 if(k==='?'){if(state.sight)binoculars(false);show('guide')}
 press(k,true)
}
window.onkeyup=e=>{feet.fast=e.shiftKey;press(code(e),false)}
function resetInput(){drag=null;feet.fast=false;state.helm=null;for(let k of 'adwsrftg')press(k,false);for(const k of 'adws')feet[k]=0}
window.onblur=resetInput
for(let el of document.querySelectorAll('[data-key]')){
 let k=el.dataset.key
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);press(k,true)
  const i=sailKeys.findIndex(pair=>pair.includes(k))
  if(i>=0)trims[i]=clamp(trims[i]+(sailKeys[i][0]===k?-1:1),4,maxTrim[i])
 }
 el.onlostpointercapture=()=>press(k,false)
 el.oncontextmenu=e=>e.preventDefault()
}
for(const el of document.querySelectorAll('[data-walk]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(el.dataset.walk,true)}
 el.onlostpointercapture=()=>press(el.dataset.walk,false)
 el.oncontextmenu=e=>e.preventDefault()
}
const canvas=$('scene')
let drag=null
const shoreZoom=value=>clamp(value,85,800)
function touchPoint(e){
 return {id:e.pointerId,x:e.clientX,y:e.clientY}
}
function span(p,q){
 return Math.max(8,Math.hypot(p.x-q.x,p.y-q.y))
}
// Quadratic travel gives the middle half of the track to gentle turns.
const steering=$('steering')
function updateSteering(){
 const value=state.helm?.slider?state.helm.value:state.rudder
 const degrees=Math.round(35*value)
 const position=50+50*Math.sign(value)*Math.sqrt(Math.abs(value))
 steering.style.setProperty('--position',position.toFixed(1)+'%')
 if(steering.getAttribute('aria-valuenow')!==String(degrees)){
  steering.setAttribute('aria-valuenow',degrees)
  steering.setAttribute('aria-valuetext',degrees?Math.abs(degrees)+' degrees '+(degrees<0?'port':'starboard'):'Centered')
  $('deflection').textContent=Math.abs(degrees)+'°'
 }
}
function slide(e){
 if(!state.helm?.slider||state.helm.id!==e.pointerId)return
 const track=steering.querySelector('i').getBoundingClientRect()
 const x=clamp(2*(e.clientX-track.left)/track.width-1,-1,1)
 state.helm.value=x*Math.abs(x)
 updateSteering()
}
steering.onpointerdown=e=>{
 if(e.button!==0||state.helm)return
 steering.setPointerCapture(e.pointerId)
 state.helm={slider:true,id:e.pointerId,value:0}
 slide(e)
}
steering.onpointermove=slide
steering.oncontextmenu=e=>e.preventDefault()
steering.onpointerup=steering.onpointercancel=steering.onlostpointercapture=e=>{
 if(state.helm?.slider&&state.helm.id===e.pointerId)state.helm=null
}
steering.onkeydown=e=>{
 const sign={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
 if(!sign||state.helm&&!state.helm.keyboard)return
 e.preventDefault();e.stopPropagation()
 const value=clamp((state.helm?.value??0)+sign/35,-1,1)
 state.helm={slider:true,keyboard:true,value}
}
steering.onkeyup=steering.onblur=()=>{if(state.helm?.keyboard)state.helm=null}
function helmAtScreen(pointer){
 const project=p=>{
  p.applyMatrix4(wheel.matrixWorld).project(cam)
  return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2,p.z]
 }
 if(small){
  const [x,y,z]=project(new T.Vector3(0,.041,-1.23))
  const [u,v]=project(new T.Vector3(0,.01,-.27))
  const dx=u-x,dy=v-y
  const f=clamp(((pointer.clientX-x)*dx+(pointer.clientY-y)*dy)/(dx*dx+dy*dy||1),0,1)
  return [x+f*dx,y+f*dy,z>1||z< -1?0:20]
 }
 const [x,y,z]=project(new T.Vector3()),[u,v]=project(new T.Vector3(.61,0,0))
 return [x,y,z>1||z< -1?0:Math.hypot(u-x,v-y)]
}
function startDrag(e){
 const dial=e.currentTarget===$('dial')
 // Ashore, a drag anywhere on the scene looks around.
 if((state.walker||state.view===4)&&!dial){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 if(!dial&&state.view===3&&!state.sight&&e.pointerType==='touch'){
  // Reserve touches on the shore scene for the camera, even over the boat.
  if(drag?.second)return
  canvas.setPointerCapture(e.pointerId)
  if(drag?.shore){
   drag.second=touchPoint(e)
   drag.scale=state.zoom*span(drag,drag.second)
  }else drag={...touchPoint(e),shore:true}
  return
 }
 const bounds=$('dial').getBoundingClientRect()
 let [cx,cy,r]=dial?[bounds.x+bounds.width/2,bounds.y+bounds.height/2,bounds.width/2]:helmAtScreen(e)
 const dx=e.clientX-cx,dy=e.clientY-cy
 e.currentTarget.setPointerCapture(e.pointerId)
 if(dial||(!state.sight&&r>0&&Math.hypot(dx,dy)<Math.max(18,r*1.24))){
  state.helm={id:e.pointerId,cx,cy,r,angle:Math.atan2(dy,dx),value:state.rudder,initial:state.rudder,horizontal:small||Math.hypot(dx,dy)<r*.45,start:e.clientX}
 }else drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
function move(e){
 if(drag?.second&&(drag.id===e.pointerId||drag.second.id===e.pointerId)){
  const point=drag.id===e.pointerId?drag:drag.second
  point.x=e.clientX;point.y=e.clientY
  if(state.view===3&&!state.sight)state.zoom=shoreZoom(drag.scale/span(drag,drag.second))
  return
 }
 if(state.helm?.id===e.pointerId){
  const h=state.helm,angle=Math.atan2(e.clientY-h.cy,e.clientX-h.cx)
  const delta=angle-h.angle
  h.value=clamp(h.horizontal?h.initial+(small?-1:1)*(e.clientX-h.start)/Math.max(42,h.r):h.value+Math.atan2(sin(delta),cos(delta))/(1.28*PI),-1,1)
  h.angle=angle
 }else if(drag?.id===e.pointerId){
  if(state.sight){
   const factor=60/state.magnification/innerHeight
   state.sightYaw=degrees(state.sightYaw-(e.clientX-drag.x)*factor)
   state.sightAlt=clamp(state.sightAlt+(e.clientY-drag.y)*factor,-65,89)
   drag.x=e.clientX;drag.y=e.clientY;return
  }
  if(state.walker){
   state.walker.guide=null;state.walker.arrived=false
   state.walker.a=degrees(state.walker.a-(e.clientX-drag.x)*.16)
   state.walker.pitch=clamp(state.walker.pitch+(e.clientY-drag.y)*.003,-1.2,1.2)
   drag.x=e.clientX;drag.y=e.clientY;return
  }
  state.yaw+=(e.clientX-drag.x)*.006
  state.elev=clamp(state.elev+(e.clientY-drag.y)*.004,state.view===1||state.view===4?-.89:.075,1.48)
  drag.x=e.clientX;drag.y=e.clientY
 }
}
for(const el of [canvas,$('dial')]){
 el.onpointerdown=startDrag;el.onpointermove=move
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(state.helm?.id===e.pointerId)state.helm=null
  // Resume orbiting from the remaining finger's latest position.
  if(drag?.id===e.pointerId)drag=drag.second?{...drag.second,shore:true}:null
  else if(drag?.second?.id===e.pointerId)drag.second=null
 }
}
canvas.onwheel=e=>{if(state.view===3)state.zoom=shoreZoom(state.zoom+e.deltaY*.32);else if(state.view!==1)state.zoom=clamp(state.zoom+e.deltaY*.02*vessel.size,14*vessel.size,78*vessel.size)}
canvas.ondblclick=()=>{if(recenter()||state.sight||state.walker)return;state.view=3;changeCamera()}
 return {resetInput,updateSteering,dragging:()=>!!drag}
}
