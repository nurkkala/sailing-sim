// One simulated slab reef. A fifth off both dimensions leaves 64% of
// mainsail area. Keep the foot at the boom and move the clew inboard.
export const reefScale=amount=>1-.2*amount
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
