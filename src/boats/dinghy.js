import {reefGear} from './reef-gear.js'
import {setMainShape} from '../sim/reef.js'
import {sailFlow} from './yarn.js'
import * as T from 'three'
import {scene,mesh,rod,box,cyl,surface,canvasMap,sin,cos,PI,vec,rad} from '../world/world.js'
import * as lateen from './sunfish.js'
import {vesselId} from '../places/voyage.js'

const fish=vesselId==='sunfish'
const blue=0x002f6c,ivory=fish?0xfffae9:0xffffff,trim=fish?0x152e41:blue,spar=0xbcc6c8,wood=0xb86524
function sailcloth(jib=false){
 const map=canvasMap(768,1536,(c,w,h)=>{
  const ink='#002f6c'
  c.fillStyle=fish?'#fffbee':'#ffffff';c.fillRect(0,0,w,h)
  if(fish){
   const colors=['#f43b2d','#fc782d','#ffc436','#fff6dd','#17b2bc','#075177','#fff6dd','#f65927']
   colors.forEach((color,i)=>{c.fillStyle=color;c.fillRect(0,i*h/8,w,h/8)})
  }else{
   c.fillStyle=ink
   if(jib){
    c.fillRect(0,h*.88,w,h*.09)
    c.fillRect(0,h*.844,w,h*.013)
   }else{
    // The mainsail narrows toward the head. Compensate for that taper
    // so the Nordic cross stays parallel to the mast and uniform in width.
    c.fillRect(0,h*.605,w,h*.09)
    c.beginPath()
    for(let y=h;y>0;y--)c.lineTo(w*(1-.17*h/y),y)
    for(let y=1;y<=h;y++)c.lineTo(w*(1-.35*h/y),y)
    c.fill()
   }
  }
  for(let i=0;i<8;i++){
   const y=i*h/8
   const shade=c.createLinearGradient(0,y,0,y+h/8)
   for(const [p,v] of [[0,'#18253645'],[.04,'#ffffff18'],[.5,'#fff6eb10'],[1,'#533c291f']])shade.addColorStop(p,v)
   c.fillStyle=shade;c.fillRect(0,y,w,h/8)
   c.fillStyle='#59463545';c.fillRect(0,y,w,3)
  }
  c.strokeStyle='#6b645966';c.lineWidth=13;c.strokeRect(0,0,w,h)
  for(let x of [16,w-18]){c.strokeStyle='#ffffff80';c.lineWidth=6;c.strokeRect(x,0,1,h)}
 })
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function sheet(parent,color){
 const rope=cyl(parent,color,0,0,0,.006,1)
 return (a,b)=>{
  const d=b.clone().sub(a)
  rope.position.copy(a).lerp(b,.5);rope.scale.y=d.length()
  rope.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize())
 }
}

export function dinghy(){
 const boat=new T.Group(),wheel=new T.Group(),rigGroup=new T.Group()
 scene.add(boat);boat.add(wheel,rigGroup)
 const L=fish?4.19:3.66,half=L/2,beam=fish?.61:.745
 const mast=fish?-.97:-.51,head=fish?lateen.mastLength-.06:5.34
 const accent=fish?0xdf3825:blue
 const w=t=>beam*sin(t*(fish?2.67:2.48))**.73
 const sheer=t=>(fish?.208:.356)+.116*(2*t-1)**2
 const cockpit=t=>Math.min(1,Math.max(0,Math.min((t-(fish?.48:.34))*32,((fish?.765:.908)-t)*32)))* (fish?.326:.45)
 // Molded sides, rolled gunwales, footwell and a recessed sole.
 for(const side of [-1,1]){
  for(const [lo,hi,color] of [[0,.08,trim],[.08,.19,ivory],[.19,.62,accent],[.62,1,ivory]]){
   surface(boat,58,5,(t,v)=>{
    const f=lo+(hi-lo)*v
    return [side*w(t)*(1-f**3),sheer(t)*(1-f)-.19*f,L*t-half]
   },color)
  }
  surface(boat,100,6,(t,v)=>[side*(cockpit(t)+(w(t)-cockpit(t))*v),sheer(t)+.025*(1-v),t*L-half],ivory)
  surface(boat,100,2,(t,v)=>[side* cockpit(t),.067+v*(sheer(t)-.042),t*L-half],fish?0xd2e1df:0xe2eaf5)
  if(!fish){
   box(boat,blue,side*.48,.397,.46,.152,.034,1.53)
   rod(boat,spar,[side*.647,.38,-.20],[0,head-.22,mast],.004)
   rod(boat,trim,[side*.29,.13,-.35],[side*.29,.13,1.26],.023)
  }
  cyl(boat,trim,side*.51,fish?.25:.41,.15,.029,.05)
 }
 surface(boat,20,8,(u,v)=>[(u*2-1)*w(1)*(1-v**3),sheer(1)*(1-v)-.19*v,half],accent)
 box(boat,fish?0x8cacae:0xb4c4d7,0,.055,.5,fish?.65:.91,.025,fish?1.24:2.21)
 box(boat,ivory,0,.12,-.08,.083,fish?.36:.64,.38)
 box(boat,0xb79b66,0,-.39,-.08,.045,.91,.34)
 box(boat,wood,0,fish?.32:.46,-.08,.155,.045,.39)
 if(fish){
  for(const side of [-1,1])rod(boat,ivory,[0,.38,-.36],[side*.46,.25,-.1],.036)
 }
 // One rigid steering assembly. The blade trails aft, the tiller extends forward.
 wheel.position.set(0,fish?.35:.52,half+.058)
 box(wheel,wood,0,-.27,.064,.06,.58,.166)
 box(wheel,ivory,0,-.52,.12,.044,.74,.219).rotation.x=-.19
 rod(wheel,wood,[0,0,.1],[0,.041,-1.22],.032)
 rod(wheel,trim,[0,.041,-1.23],[0,.038,-1.02],.035)
 for(const y of [-.22,-.08])rod(boat,spar,[0,wheel.position.y+y,half-.03],[0,wheel.position.y+y,half+.09],.021)
 const base=fish?-.06:.39
 cyl(boat,spar,0,(head+base)/2,mast,.024,head-base,.04)
 const flag=surface(boat,12,2,(u,v)=>[-u*.49,head+.105*v*(1-u),mast+.044*sin(u*9)],fish?0xe04416:blue)
 rigGroup.position.z=mast
 const [foot,tackY]=fish?lateen.joint:[.04,1.12]
 const [clew,clewY]=fish?lateen.boomEnd:[2.03,1.23]
 const peak=.025,peakY=5.21
 if(fish){
  const [upper,upperY]=lateen.yardEnd
  const [u,v]=lateen.halyard
  // Both spars rotate together at the gooseneck. Lash the sail to each spar.
  rod(rigGroup,spar,[0,tackY,foot],[0,clewY,clew],.026)
  rod(rigGroup,spar,[0,tackY,foot],[0,upperY,upper],.026)
  rod(rigGroup,trim,[0,head,0],[0,v,u],.007)
  rod(boat,trim,[.045,head,mast],[.045,.28,mast],.005)
  for(const [corner,end] of [[lateen.clew,lateen.boomEnd],[lateen.peak,lateen.yardEnd]]){
   for(let j=0;j<=13;j++){
    const f=j/13
    const at=(a,b)=>[0,a[1]+f*(b[1]-a[1]),a[0]+f*(b[0]-a[0])]
    rod(rigGroup,ivory,at(lateen.joint,end),at(lateen.tack,corner),.009)
   }
  }
 }else rod(rigGroup,spar,[0,tackY,foot],[0,clewY,clew+.12],.032)
 const main=surface(rigGroup,34,45,fish?lateen.sailPoint:(s,t)=>{
  const z=foot+(clew-foot)*s
  return [sin(PI*s)*(1-t)*.12*(clew-foot),(tackY+.04+(clewY-tackY)*s)*(1-t)+t*peakY,z*(1-t)+t*peak,1-s,t,.96-.15*s**3+.053*cos(s*PI*2)]
 },sailcloth())
 const fairlead=vec(0,fish?.19:.16,.19)
 cyl(boat,trim,0,(fairlead.y+.065)/2,.19,.035,fairlead.y-.065)
 const mainsheet=sheet(boat,fish?0x124862:blue),lead=sheet(boat,0x234154)
 const jib=new T.Group()
 let jibsail,jibsheet
 const bow=-half+.08,rise=4.1,run=mast-bow,jibAxis=vec(0,rise,run).normalize()
 if(!fish){
  boat.add(jib);jib.position.set(0,.51,bow)
  rod(boat,spar,[0,.47,bow],[0,rise+.51,mast],.005)
  jibsail=surface(jib,24,36,(s,t)=>[.195*sin(PI*s)*(1-t),rise*t+.24*s*(1-t),run*t+1.57*s*(1-t),s,t,.98-.17*s],sailcloth(true))
  jibsheet=sheet(boat,blue)
 }
 const stream=sailFlow(main,fish?2.6:2),fore=fish?null:sailFlow(jibsail,1.57)
 const gear=fish?null:reefGear(main,clew-foot,foot,tackY,clewY-tackY,2)
 const rig=(t,angles,loose,rudder,heading,hoist,air,reef=0)=>{
  wheel.rotation.y=rudder*35*rad
  const angle=angles[0]+loose[0]*.026*sin(17*t)
  rigGroup.rotation.y=angle
  main.scale.x=Math.tanh(angle*8)*(1-.9*loose[0])
  // The sloop's main drops onto its boom. The Sunfish lowers yard and sail together onto the boom.
  if(fish){
   const up=Math.max(.05,hoist[0])
   rigGroup.scale.y=up;rigGroup.position.y=tackY*(1-up);main.visible=hoist[0]>.03
  }else setMainShape(main,hoist[0],reef,tackY,foot)
  stream(t,angle,loose[0],...air[0])
  if(gear)gear(reef,hoist[0])
  flag.scale.x=-Math.sign(angle)||1
  const sheetZ=fish?clew-.88:clew
  const end=vec(sin(angle)*sheetZ,tackY+(clewY-tackY)*(sheetZ-foot)/(clew-foot),mast+cos(angle)*sheetZ)
  mainsheet(end,vec(0,wheel.position.y+.03,half-.075))
  lead(vec(sin(angle)*1.02,tackY+(clewY-tackY)*(1.02-foot)/(clew-foot),mast+cos(angle)*1.02),fairlead)
  if(!fish){
   const a=angles[1]+loose[1]*.04*sin(21*t)
   jib.quaternion.setFromAxisAngle(jibAxis,a)
   jibsail.scale.x=Math.tanh(8*a)*(1-.85*loose[1])
   // The jib comes down onto the foredeck.
   jibsail.scale.y=Math.max(.04,hoist[1]);jibsail.visible=hoist[1]>.03
   fore(t,a,loose[1],...air[1])
   jibsheet(vec(0,.24,1.57).applyQuaternion(jib.quaternion).add(jib.position),vec(.47*Math.sign(a),.41,.15))
  }
 }
 return {boat,wheel,rig}
}
