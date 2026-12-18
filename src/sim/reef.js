// Remaining exposed area. Interpolate while a reef is being taken in.
export const areas=[1,.75,.50,.30]
export function reefScale(level){
 const value=Math.max(0,Math.min(3,Number(level)))
 const i=Math.min(2,Math.floor(value))
 return Math.sqrt(areas[i]+(areas[i+1]-areas[i])*(value-i))
}
export function savedReef(value){
 if(value===true)return 1 // legacy single reef
 return Number.isInteger(value)&&value>=0&&value<=3?value:0
}
export const savedJib=value=>[.25,.5,.75,1].includes(value)?value:1

// Aft sail load turns the bow into the wind. The outer jib has more
// leverage than the staysail. Rates are degrees per second at sailing speed.
export function helmBias(boat,s){
 if(!boat.balance||s.speed<=0)return 0
 const aft=s.power[0]*reefScale(s.reef??0)**2
 const jib=s.power[1]*(s.jibArea??1)
 const fore=boat.drive.length===3?.82*jib+.18*s.power[2]:jib
 const heel=Math.abs(s.heel)
 const load=(aft-fore)+Math.max(0,heel-17)*.035*aft
 return Math.sign(s.heel)*Math.min(1,s.speed/3)*Math.min(1,heel/7)*load*(boat.small?1.1:.8)
}
export function setMainShape(sail,hoist,amount,tackY,tackZ){
 const scale=reefScale(amount),up=Math.max(.03,hoist)*scale
 sail.visible=hoist>.03
 sail.scale.y=up
 sail.position.y=tackY*(1-up)
 sail.scale.z=scale
 sail.position.z=tackZ*(1-scale)
 // Leave the lower panels in the fold, keeping the upper markings full size.
 sail.material.map.repeat.y=scale
 sail.material.map.offset.y=1-scale
}
