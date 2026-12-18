const {sin,cos,atan2,hypot,abs,sign,PI}=Math,rad=PI/180
const delta=(a,b)=>((a-b)%360+540)%360-180

// Project the back of the screen onto the horizon. Rolling the device
// from portrait to landscape leaves this line of sight unchanged.
export function pointing({alpha,beta,gamma}){
 if(![alpha,beta,gamma].every(Number.isFinite))return null
 const x=-sin(gamma*rad),y=sin(beta*rad)*cos(gamma*rad)
 if(hypot(x,y)<.08)return null // Flat on a table, the bearing is undefined.
 return {az:atan2(x,y)/rad-alpha,alt:atan2(-cos(beta*rad)*cos(gamma*rad),hypot(x,y))/rad}
}
export function cameraStep(previous,next){
 if(!previous||!next)return null
 return {pan:delta(next.az,previous.az),tilt:next.alt-previous.alt}
}

// A tack crosses the bow under sail and fills on the other side.
// A gybe, a wind shift alone or an aborted turn must not count.
export function feedback(){
 let side=0,from=0,crossed=false,grounded=false
 return (heading,relative,sailing,speed,power,aground)=>{
  const contact=aground&&!grounded
  if(aground)grounded=true
  else if(abs(speed)>.2)grounded=false
  if(aground||!sailing||abs(relative)>150){
   side=0
   crossed=false
  }else if(abs(relative)<30&&side)crossed=true
  else if(abs(relative)>42&&speed>.8&&power>.3){
   const tack=crossed&&sign(relative)===-side&&delta(heading,from)*side>25
   side=sign(relative)
   from=heading
   crossed=false
   if(tack)return 'tack'
  }
  return contact?'ground':''
 }
}
