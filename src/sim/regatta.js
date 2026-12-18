import {advance,race,middle,target} from './race.js'

const rad=Math.PI/180,wrap=a=>(a+360)%360
const {sin,cos,atan2,hypot,abs}=Math
export function opponents(player,water){
 const {course,side,gun}=player,[[x,z],[u,v]]=course,len=hypot(u-x,v-z)
 const nx=(z-v)*side/len,nz=(u-x)*side/len
 return ['Kite','Swift','Tern'].map((name,i)=>{
  const f=(i+1)/4,a=x+(u-x)*f,b=z+(v-z)*f
  const start=[a+nx*9,b+nz*9]
  if(!water(...start))return null
  return {name,id:'race-'+i,x:start[0],z:start[1],speed:0,sail:true,length:6,
   course:wrap(atan2(-nx,nz)/rad),tack:i===1?-1:1,pace:.45+.024*i,
   gate:[a,b],nx,nz,run:race(course,start,gun-10)}
 }).filter(Boolean)
}
function aim(boat){
 const {run:r,nx,nz,x,z}=boat
 if(!r.next||r.next===r.course.length){
  const [a,b]=r.next?middle(r.course):boat.gate
  const beyond=r.next?8:-8
  return [a+nx*beyond,b+nz*beyond]
 }
 const [a,b,side]=target(r)
 const dx=x-a,dz=z-b,range=hypot(dx,dz)
 if(range>24)return [a,b]
 // Sail a short arc around the mark instead of aiming through it.
 const angle=atan2(dz,dx)+side*.86
 return [a+14*cos(angle),b+14*sin(angle)]
}
export function sailOpponent(boat,wind,direction,dt,time,water){
 const {run:r,x,z}=boat
 if(r.finished||time<r.gun){boat.speed=0;return}
 const [u,v]=aim(boat)
 const bearing=wrap(atan2(u-x,z-v)/rad),offset=(bearing-direction+540)%360-180
 let heading=bearing
 if(abs(offset)<46){
  if(offset*boat.tack< -28)boat.tack*=-1
  heading=wrap(direction+boat.tack*46)
 }else boat.tack=Math.sign(offset)
 const turn=(heading-boat.course+540)%360-180
 boat.course=wrap(boat.course+Math.max(-32*dt,Math.min(32*dt,turn)))
 const angle=abs((boat.course-direction+540)%360-180)
 const drive=Math.min(1,Math.max(0,(angle-28)/24))
 const goal=Math.min(7,wind*boat.pace)*drive*(.74+.26*sin(angle*rad))
 boat.speed+=(goal-boat.speed)*(1-Math.exp(-dt*.8))
 const m=boat.speed*.51444*dt,X=x+m*sin(boat.course*rad),Z=z-m*cos(boat.course*rad)
 if(water(X,Z)){boat.x=X;boat.z=Z}
 else{boat.speed=0;boat.tack*=-1;boat.course=wrap(boat.course+90)}
 advance(r,[boat.x,boat.z],time)
}
export function standings(player,others){
 const rows=[{name:'You',run:player},...others].map(({name,run:r})=>{
  const [x,z]=target(r)
  return {name,leg:r.next,remaining:hypot(x-r.prev[0],z-r.prev[1]),time:r.finished?r.elapsed:Infinity,faults:r.penalties.length}
 })
 return rows.sort((a,b)=>a.time-b.time||b.leg-a.leg||a.remaining-b.remaining)
}
