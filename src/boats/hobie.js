// A 16 ft beach catamaran to the Hobie 16 class dimensions: two asymmetric hulls with no boards, a raised
// trampoline frame on four pylons, twin kick-up rudders joined by a tiller crossbar, and a raked rotating mast.
import {sailFlow} from './yarn.js'
import * as T from 'three'
import {scene,mesh,rod,box,cyl,surface,canvasMap,sin,cos,PI,vec,rad} from '../world/world.js'

import {length,beam,mastLength,hullWidth,spacing,half,side,deck,front,rear,step,rake,top,up,tackUp,luff,foot,chord,hounds,jibTack,jibFoot} from './hobie-plan.js'
const white=0xf7f8f4,spar=0x30363b,alloy=0xb9c2c6,mesh_=0x18232b,line=0x1b2a33
function cloth(jib){
 // Broad bands of colour between the battens, warm at the foot and cool at the head.
 const map=canvasMap(512,1536,(c,w,h)=>{
  const bands=jib?['#fffdf6','#ffd23f','#ff8a2b','#f2482f','#fffdf6']:['#fffdf6','#ffd23f','#ffab2e','#ff7a2b','#f2482f','#c92d5c','#2aa7c9','#fffdf6']
  bands.forEach((color,i)=>{c.fillStyle=color;c.fillRect(0,h-(i+1)*h/bands.length,w,h/bands.length+1)})
  for(let i=1;i<(jib?4:9);i++){c.fillStyle='#3c2f2455';c.fillRect(0,i*h/(jib?4:9),w,5)}
  c.strokeStyle='#5a534866';c.lineWidth=12;c.strokeRect(0,0,w,h)
 })
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function sheet(parent,color){
 const rope=cyl(parent,color,0,0,0,.007,1)
 return (a,b)=>{
  const d=b.clone().sub(a)
  rope.position.copy(a).lerp(b,.5);rope.scale.y=d.length()
  rope.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize())
 }
}
// A sailor in a few plain shapes, built lying along +x from the feet so one rotation sits them up or lays them out on the wire.
function sailor(parent,jacket){
 const body=new T.Group()
 parent.add(body)
 rod(body,0x26333c,[0,0,0],[.78,0,0],.085)
 rod(body,jacket,[.72,0,0],[1.32,0,0],.14)
 mesh(body,new T.SphereGeometry(.115),0xd9a57c,1.5,0,0)
 return body
}
let crewAt=.5
// Where the crew is: 0 in on the trampoline, .5 hiked on the windward hull, 1 out on the trapeze.
export function setCrew(position){crewAt=position}

export function catamaran(){
 const boat=new T.Group(),wheel=new T.Group(),rigGroup=new T.Group()
 scene.add(boat);boat.add(wheel,rigGroup)
 // Each hull: fine bow, fullest a little aft of the middle, banana rocker along the keel and a sprung sheer.
 const width=t=>hullWidth*sin(PI*(.03+.93*t)**.8)**.62
 const sheer=t=>.33+.13*(2*t-1)**2
 const depth=t=>.2+.34*sin(PI*(.06+.9*t))**.7
 for(const s of [-1,1]){
  // The outboard side is rounder than the flat inboard side. That asymmetry is what lets her go without boards.
  surface(boat,60,14,(t,v)=>{
   const a=v*PI,bulge=cos(a)*s>0?1.12:.82
   return [s*side+cos(a)*width(t)/2*bulge,sheer(t)-depth(t)*sin(a)**.8,length*t-half]
  },white)
  surface(boat,60,2,(t,v)=>[s*side+(v-.5)*width(t)*.94,sheer(t)+.015*sin(PI*v),length*t-half],0xe9ece7)
  // Pylons carry the frame clear of the hulls.
  for(const z of [front,rear])rod(boat,alloy,[s*side,sheer((z+half)/length)-.02,z],[s*side,deck,z],.028)
  rod(boat,spar,[s*side,deck,front],[s*side,deck,rear],.026)
  // Shroud from the hull to the hounds, and a bridle wire from each bow to the jib tack.
  rod(boat,line,[s*side,sheer(.47)+.02,-.1],hounds,.004)
  rod(boat,line,[s*side,sheer(.04)+.02,-half+.2],jibTack,.004)
 }
 for(const z of [front,rear])rod(boat,spar,[-side,deck,z],[side,deck,z],.034)
 // Trampoline, laced inside the frame.
 box(boat,mesh_,0,deck-.01,(front+rear)/2,spacing-.09,.012,rear-front-.07)
 // Dolphin striker under the mast step.
 rod(boat,alloy,[0,deck-.03,front],[0,deck-.3,front],.012)
 for(const s of [-1,1])rod(boat,alloy,[0,deck-.3,front],[s*side*.92,deck-.02,front],.006)
 rod(boat,spar,step,top,.047)
 rod(boat,line,jibTack,hounds,.004)
 // Twin rudders on the transoms. Their tiller arms run forward to one crossbar, so they turn as a pair.
 const blades=[-1,1].map(s=>{
  const r=new T.Group()
  boat.add(r);r.position.set(s*side,sheer(1)-.02,half+.04)
  box(r,0x22292e,0,-.07,.02,.05,.34,.09)
  box(r,white,0,-.52,.06,.032,.78,.2).rotation.x=-.12
  rod(r,alloy,[0,.06,0],[0,.1,-.62],.014)
  return r
 })
 const tie=rod(boat,alloy,[-side,sheer(1)+.08,half-.58],[side,sheer(1)+.08,half-.58],.012)
 const extension=rod(boat,alloy,[0,sheer(1)+.09,half-.58],[.5,deck+.16,half-1.5],.011)
 // Boom and mainsail turn together about the mast.
 rigGroup.position.set(...step)
 const tackY=tackUp+.52,clewY=tackY-.06
 rod(rigGroup,spar,[0,tackY-.05,.05],[0,clewY-.05,foot+.06],.03)
 const main=surface(rigGroup,34,46,(s,t)=>{
  const c=chord(t),y=tackY+luff*cos(rake)*t+(clewY-tackY)*s*(1-t)
  // Draft is fullest a third back and fades toward the head and along the foot.
  return [sin(PI*s**.8)*(1-t)**.5*.11*c,y,luff*sin(rake)*t+c*s,1-s,t,.97-.14*s**3+.05*cos(s*PI*2)]
 },cloth())
 const jib=new T.Group()
 boat.add(jib);jib.position.set(...jibTack)
 const rise=hounds[1]-jibTack[1],run=hounds[2]-jibTack[2],jibAxis=vec(0,rise,run).normalize()
 const jibsail=surface(jib,24,36,(s,t)=>[.16*sin(PI*s)*(1-t),rise*t+.1*s*(1-t),run*t+jibFoot*s*(1-t),s,t,.98-.16*s],cloth(true))
 const stream=sailFlow(main,foot),fore=sailFlow(jibsail,jibFoot)
 const mainsheet=sheet(boat,0xd5452f),jibsheet=sheet(boat,0x2a7fa8)
 // Skipper aft on the windward side, crew forward. The crew's wire runs to the hounds when they are out on it.
 const skipper=sailor(boat,0x2a7fa8),crew=sailor(boat,0xe2572b),wire=sheet(boat,line)
 const rig=(t,angles,loose,rudder,heading,hoist,air)=>{
  for(const r of blades)r.rotation.y=rudder*32*rad
  tie.position.x=-sin(rudder*32*rad)*.6
  extension.position.x=tie.position.x*.6
  const angle=angles[0]+loose[0]*.022*sin(15*t)
  rigGroup.rotation.y=angle
  main.scale.x=Math.tanh(angle*8)*(1-.88*loose[0])
  const hoisted=Math.max(.05,hoist[0])
  main.scale.y=hoisted;main.position.y=tackY*(1-hoisted);main.visible=hoist[0]>.03
  stream(t,angle,loose[0],...air[0])
  const end=vec(sin(angle)*foot*.92,step[1]+clewY-.08,front+cos(angle)*foot*.92)
  mainsheet(end,vec(0,deck+.02,rear))
  const a=angles[1]+loose[1]*.04*sin(21*t)
  jib.quaternion.setFromAxisAngle(jibAxis,a)
  jibsail.scale.x=Math.tanh(8*a)*(1-.85*loose[1])
  jibsail.scale.y=Math.max(.04,hoist[1]);jibsail.visible=hoist[1]>.03
  fore(t,a,loose[1],...air[1])
  jibsheet(vec(0,.1,jibFoot).applyQuaternion(jib.quaternion).add(jib.position),vec(.55*Math.sign(a),deck+.03,front+.25))
  // The boom lies to leeward, so the sailors sit to the other side: windward.
  const w=-(Math.sign(angle)||1)
  // In: sitting on the trampoline. Hiked: on the hull with the shoulders outboard. Trapeze: feet on the hull, body laid out flat.
  const out=crewAt>=1,seat=crewAt<=0?side-.42:side-.02,lean=out?.06:crewAt<=0?1.15:.78
  crew.position.set(w*seat,deck+(out?.02:crewAt<=0?-.3:.1),front+.55)
  crew.rotation.set(0,w>0?0:PI,0);crew.rotateZ(lean)
  skipper.position.set(w*(side-.05),deck+.1,rear-.35)
  skipper.rotation.set(0,w>0?0:PI,0);skipper.rotateZ(.82)
  wire(out?vec(w*(seat+.95),deck+.12,front+.55):vec(...hounds),vec(...hounds))
 }
 return {boat,wheel,rig}
}
