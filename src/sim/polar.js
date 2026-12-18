// Each boat's polar, worked out by sailing the physics model to a steady speed on every heading.
// Nothing here is tabulated, so a change to sailing.js or to a boat's figures changes the polar with it.
import {sail} from './sailing.js'
const rad=Math.PI/180
const open={gap:()=>1e5,sound:()=>100,inBounds:()=>true,docks:null,inland:false,feetWarning:1}
// Steady speed in knots at this true wind angle, sails trimmed as well as they can be.
export function targetSpeed(boat,wind,angle,raised=[true,true,true],crew=.5,reef=0,jibArea=1,kite=null){
 const env={...open,boat,wind,direction:angle}
 const hands={kite,rudder:0,manual:[0,0,0],auto:true,rate:1,raised,crew,reef,jibArea}
 let s={jibArea,reef:Number(reef),x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:100,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],power:[0,0,0],hoist:raised.map(Number),notice:'',relative:0,rate:1}
 // Long steps settle the hull quickly. Stop once the speed holds.
 for(let i=0;i<400;i++){
  const before=s.speed
  s=sail(s,hands,env,.5)
  s.x=s.z=0
  if(i>20&&Math.abs(s.speed-before)<1e-4)break
 }
 return Math.max(0,s.speed)
}
// Speeds every few degrees from head to wind to dead downwind, with the angles that make best progress up and down wind.
export function polar(boat,wind,raised=[true,true,true],every=5,crew=.5,reef=0,jibArea=1,kite=null){
 const points=[]
 for(let angle=0;angle<=180;angle+=every){
  const speed=targetSpeed(boat,wind,angle,raised,crew,reef,jibArea,kite)
  points.push({angle,speed,vmg:speed*Math.cos(angle*rad)})
 }
 const best=(pick)=>points.reduce((a,b)=>pick(b)>pick(a)?b:a)
 const up=best(p=>p.vmg),down=best(p=>-p.vmg)
 return {points,top:Math.max(...points.map(p=>p.speed)),upwind:up.vmg>.05?up:null,downwind:down.vmg<-.05?down:null}
}
// Remembers the last polar, since it only changes with the wind, sails and crew position.
export function polars(boat){
 let key='',last=null
 return function(wind,raised,crew=.5,reef=0,jibArea=1,kite=null){
  // Half a knot of wind is as fine as the picture needs.
  const breeze=Math.round(wind*2)/2,now=breeze+'|'+crew+'|'+Number(reef)+'|'+jibArea+'|'+(kite?.up?kite.trim:0)+'|'+raised.map(Number).join('')
  if(now!==key){key=now;last=polar(boat,breeze,raised,5,crew,reef,jibArea,kite)}
  return last
 }
}
// Target speed at any angle, read off a polar between its points.
export function lookup(curve,angle){
 const a=Math.min(180,Math.abs(angle)),step=curve.points[1].angle,i=Math.min(curve.points.length-2,Math.floor(a/step)),f=(a-i*step)/step
 return curve.points[i].speed*(1-f)+curve.points[i+1].speed*f
}
