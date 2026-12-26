import {at,place} from '../places/bayfield.js'

// The outer face lies along 000°/180°. Start offshore in either wind.
export function approach(side){
 const [x,z]=at(235,0)
 return {x,z,heading:side==='upwind'?270:210,direction:side==='upwind'?90:270}
}
export function docking(x,z,a,speed,contact=false){
 const [s,v]=place(x,z)
 const angle=Math.abs((a+450)%180-90)
 const distance=Math.hypot(s-152.5,Math.max(0,Math.abs(v)-40))
 const knots=Math.abs(speed)
 const ready=!contact&&distance>=7&&distance<=9&&v> -36&&v<40&&angle<=30&&knots<=1
 const score=ready?Math.round(100-40*knots-40*angle/30):0
 return {distance,angle,knots,ready,score}
}
