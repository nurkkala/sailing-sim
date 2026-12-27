// City Dock fittings and the boat's final pose after the lines are hauled in.
import {at,place} from './bayfield.js'
import * as island from './raspberry.js'
import {beam,side} from '../boats/hobie-plan.js'
const {sin,cos,round,PI}=Math,rad=PI/180
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export const halfBeam={cutter:1.96,sloop:.745,sunfish:.61,hobie:beam/2}
export const fenderGap=.26
const station=(head,t)=>head?at(153.6,t):at(t,4.1)
export const cleats=[]
for(const head of [true,false])for(let t=head?-40:40;t<=(head?40:140);t+=4)
 cleats.push({at:station(head,t),yaw:head?0:PI/2})

// Positions in the hull's own frame, just inboard of the rubbing strake.
function fairlead(id,t){
 if(id==='cutter')return [1.96*sin(t*2.39)**.77-.08,1.38-.43*t+.17*cos(t*5.8),t*11.6-6]
 if(id==='hobie')return [side,.34+.13*(2*t-1)**2,(t-.5)*5.05]
 const fish=id==='sunfish'
 return [halfBeam[id]*sin(t*(fish?2.67:2.48))**.73-.05,(fish?.208:.356)+.116*(2*t-1)**2,(t-.5)*(fish?4.19:3.66)]
}

// The outer face of the angled timber pier has a cleat every four metres.
function islandBerth(id,x,z,heading){
 const direction=cos((heading-island.heading)*rad)>0?1:-1
 const a=(island.heading+(direction<0?180:0))%360,hand=-direction
 const t=clamp(island.berthAt(x,z),9,15)
 const [u,w]=island.quay(t,island.halfWidth+halfBeam[id]+fenderGap)
 const lines=[.155,.935].map(f=>{
  const [X,Y,Z]=fairlead(id,f)
  const length=Z+Math.sign(Z)*(id==='cutter'?2.8:2.2)
  const nearest=clamp(2+4*round((t-direction*length-2)/4),2,22)
  return {from:[X*hand,Y,Z],to:island.quay(nearest,island.cleatSide)}
 })
 return {x:u,z:w,a,hand,lines,island:true,deck:island.deck}
}

export function alongside(id,x,z,heading){
 if(island.nearby(x,z))return islandBerth(id,x,z,heading)
 const [s,v]=place(x,z),a=(round(heading/90)*90+360)%360
 const head=a===0||a===180,hand=a===90||a===180?1:-1
 const t=head?clamp(v,-33,33):clamp(s,48,132)
 const offset=halfBeam[id]+fenderGap
 const [u,w]=head?at(154+offset,t):at(t,4.5+offset)
 const direction=head?cos(a*rad):sin(a*rad)
 const lines=[.155,.935].map(f=>{
  const [X,Y,Z]=fairlead(id,f)
  const reach=Z+Math.sign(Z)*(id==='cutter'?2.8:2.2)
  const to=station(head,4*round((t-direction*reach)/4))
  return {from:[X*hand,Y,Z],to}
 })
 return {x:u,z:w,a,hand,lines}
}

// A log tied up before the OSM alignment uses the old 56° dock grid.
// Only a verified old berth can be moved. Anchored and sailing logs stay put.
export function oldBerth(x,z,a){
 const u=x+6532,v=z-29957,h=56*rad
 const s=u*sin(h)+v*cos(h),t=u*cos(h)-v*sin(h)
 const heading=(a-34+360)%360
 if(s>35&&s<=141&&Math.abs(t-3)<=9&&Math.abs(sin(heading*rad))>.86||
    t>=-36&&t<=40&&Math.abs(s-152.5)<=9&&Math.abs(cos(heading*rad))>.86)
  return [...at(s,t),heading]
 return null
}
