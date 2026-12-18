const delta=(a,b)=>(a-b+540)%360-180
export function pilot(mode,{x,z,a,turn,speed,heading,mark,manual,blocked,wind,direction,motor,close=0}){
 if(manual||blocked||mode==='off'||mode==='route'&&!mark)return {mode:'off',rudder:0}
 const target=mode==='route'?(Math.atan2(mark[0]-x,z-mark[1])*180/Math.PI+360)%360:heading
 const warning=motor?'':wind<1?'No wind':Math.abs(delta(target,direction))<34+close?'Target into wind':''
 // Dampen the turn before the bow reaches the target. Water flow reverses astern.
 const command=delta(target,a)*.055-turn*.04
 return {mode,target,warning,rudder:Math.max(-.75,Math.min(.75,command))*(speed<0?-1:1)}
}
