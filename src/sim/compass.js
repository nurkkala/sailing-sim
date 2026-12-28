import {apparentWind} from './sailing.js'

const wrap=a=>(a%360+360)%360
const signed=a=>wrap(a+180)-180
const calm=speed=>speed<1e-6

// Bearings are clockwise from true north. The dial uses angles off the bow,
// positive to starboard. On port tack the wind comes over the port bow.
export function readings({a,relative,wind,speed,grid=0,x,z,mark,limits,air=apparentWind(relative,wind,speed)}){
 const heading=wrap(a+grid)
 const twa=calm(wind)?null:signed(relative)
 const awa=calm(air.speed)?null:signed(air.angle)
 const from=twa===null?null:wrap(heading+twa)
 const port=from===null?null:wrap(from+limits.full)
 const starboard=from===null?null:wrap(from-limits.full)
 // No unambiguous other tack with the wind dead ahead or astern.
 const next=twa===null||Math.round(Math.abs(twa))%180===0?null:twa<0?'starboard':'port'
 const target=mark&&(mark[0]!==x||mark[1]!==z)?wrap(Math.atan2(mark[0]-x,z-mark[1])*180/Math.PI+grid):null
 return {heading,from,tws:wind,twa,aws:air.speed,awa,port,starboard,next,target}
}
export function offBow(angle){
 if(angle===null)return '—'
 const n=Math.round(Math.abs(angle))
 return n+'° '+(n===0?'ahead':n===180?'aft':angle<0?'port':'stbd')
}

// Sample from physics time so a passage and an open chart advance the
// same trace. A pause contributes no samples, even if frames still render.
export const windowSeconds=300
export function windHistory(){
 const samples=[]
 function record(time,wind,from){
  let last=samples.at(-1)
  if(last&&time<last.time){samples.length=0;last=null}
  if(last&&time-last.time<2)return
  while(samples.length&&samples[0].time<time-windowSeconds)samples.shift()
  // Unwrap before plotting, so crossing north produces a small change.
  const prior=samples.findLast(p=>p.direction!==null)?.direction
  const direction=calm(wind)?null:prior==null?wrap(from):prior+signed(from-prior)
  samples.push({time,speed:wind,direction})
 }
 return {samples,record,reset(){samples.length=0}}
}
