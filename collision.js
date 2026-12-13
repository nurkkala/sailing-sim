// Closest point of approach between the boat and other vessels. No DOM, so it runs under Node.
// Positions in local metres with z growing south. Velocities in metres per second, east and south.
const {hypot,sin,cos,PI}=Math
const knot=.514444
// A vessel's velocity from its course in degrees true and speed in knots.
export const velocity=(course,speed)=>[sin(course*PI/180)*speed*knot,-cos(course*PI/180)*speed*knot]
// Distance at closest approach, in metres, and the time until it, in seconds. Negative time means it has passed.
export function approach(own,target){
 const rx=target.x-own.x,rz=target.z-own.z
 const vx=target.velocity[0]-own.velocity[0],vz=target.velocity[1]-own.velocity[1]
 const closing=vx*vx+vz*vz,range=hypot(rx,rz)
 // No relative motion: the range never changes.
 if(closing<1e-4)return {cpa:range,tcpa:0,range,steady:true}
 const tcpa=-(rx*vx+rz*vz)/closing
 return {cpa:hypot(rx+vx*tcpa,rz+vz*tcpa),tcpa,range,steady:false}
}
// Keeps watch over a list of vessels and names the most pressing close approach, or null.
// limit is the passing distance that counts as close, in metres, and horizon how far ahead to look, in seconds.
export function lookout(limit,horizon){
 let warned=new Set(),source=null
 return function(own,vessels,from){
  // Simulated and live vessels are never mixed: changing source forgets earlier warnings.
  if(from!==source){source=from;warned=new Set()}
  const seen=new Set()
  let worst=null
  for(const v of vessels){
   if(v.course==null||v.speed==null)continue
   const meet=approach(own,{x:v.x,z:v.z,velocity:velocity(v.course,v.speed)})
   // Converging means the closest point is still ahead. A warning holds a little past the limit so it does not flicker.
   const close=meet.cpa<(warned.has(v.id)?limit*1.3:limit)
   if(meet.steady||meet.tcpa<=0||meet.tcpa>horizon||!close)continue
   seen.add(v.id)
   if(!worst||meet.tcpa<worst.tcpa)worst={id:v.id,name:v.name,...meet}
  }
  // A vessel that has passed, opened out or dropped off the feed clears by not being seen again.
  warned=seen
  return worst
 }
}
// 'Sailboat 2 · CPA 18 m in 0:45' for the helm and radar.
// distance turns metres into text in the sailor's units.
export function describe(threat,distance=m=>Math.round(m)+' m'){
 const s=Math.max(0,Math.round(threat.tcpa))
 return threat.name+' · CPA '+distance(threat.cpa)+' in '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
