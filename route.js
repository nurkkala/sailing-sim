// Progress along the active leg of a route, with no DOM, so it can be tested in Node.
// Local coordinates in metres with z growing to the south. Velocity in metres per second.
const {hypot}=Math
// from and to are the ends of the leg, at is the boat and velocity is her actual motion
// over the ground, so leeway and sternway count.
// xte is metres off the leg, positive when the boat is to starboard of it.
// vmg is knots made good toward the end of the leg, negative when she is opening the distance.
export function legProgress(from,to,at,velocity){
 const dx=to[0]-from[0],dz=to[1]-from[1],length=hypot(dx,dz)
 const tx=to[0]-at[0],tz=to[1]-at[1],range=hypot(tx,tz)
 // A leg with no length has no line to be off. Only the range to the mark is left.
 const xte=length<1e-6?0:(dx*(at[1]-from[1])-dz*(at[0]-from[0]))/length
 const vmg=range<1e-6?0:(velocity[0]*tx+velocity[1]*tz)/range/.51444
 return {xte,vmg,range}
}
// Motion over the ground from two positions, smoothed so a single frame does not flicker.
export function groundTrack(){
 let last=null,velocity=[0,0]
 return (x,z,seconds,reset=false)=>{
  if(reset){last=null;velocity=[0,0]}
  // A relocation or a clock set back starts a new baseline without inventing motion.
  if(!last||seconds<=last.seconds||hypot(x-last.x,z-last.z)>200){last={x,z,seconds};return velocity}
  const dt=seconds-last.seconds
  if(dt<.05)return velocity
  const blend=Math.min(1,dt/1.5)
  velocity=[velocity[0]+((x-last.x)/dt-velocity[0])*blend,velocity[1]+((z-last.z)/dt-velocity[1])*blend]
  last={x,z,seconds}
  return velocity
 }
}
