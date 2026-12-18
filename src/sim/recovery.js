const rad=Math.PI/180
export function drop(x,z,a){
 return {x:x-14*Math.sin(a*rad),z:z+14*Math.cos(a*rad),track:[[x,z]],elapsed:0,closest:14,range:14,done:false}
}
export function recover(b,{x,z,speed,wind,direction},dt,water){
 if(b.done)return
 // Approximate wind drift at two percent of wind speed, knots to metres per second.
 const drift=.02*.51444*wind*dt,u=b.x-drift*Math.sin(direction*rad),v=b.z+drift*Math.cos(direction*rad)
 if(water(u,v)){b.x=u;b.z=v}
 b.elapsed+=dt
 b.range=Math.hypot(b.x-x,b.z-z)
 b.closest=Math.min(b.closest,b.range)
 b.done=b.range<=5&&Math.abs(speed)<=1.5
 const [px,pz]=b.track.at(-1)
 if(b.done||Math.hypot(x-px,z-pz)>=2){
  b.track.push([x,z])
  if(b.track.length>3000)b.track.shift()
 }
}
