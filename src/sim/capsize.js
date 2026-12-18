// A brief gust or a change of tack starts the count over. The dinghy model
// caps its normal sailing heel at 25 degrees.
export function overload(seconds,heel,dt,enabled){
 if(!enabled||Math.abs(heel)<22)return 0
 const side=Math.sign(heel)
 return side*(Math.max(0,side*seconds)+dt)
}
export const tipped=seconds=>Math.abs(seconds)>=3
