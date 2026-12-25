// The light stands on a low rise. Keep the south-west approach visible
// through a strip of shorter trees between the tower and the water.
export const raspberry={name:'Raspberry Island Light',x:-5829,z:12136,base:5.8,height:18}
export function treeScale(x,z){
 const distance=Math.hypot(x-raspberry.x+27,z-raspberry.z-23)
 return Math.min(1,.23+Math.max(0,distance-56)/36)
}
