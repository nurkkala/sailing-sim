// Touch has its own lifecycle on iOS. A pointer cancellation or lost pointer
// capture must not discard an in-progress native touch.
export function bindChartInput(canvas,{tap,pan}){
 let finger=null,pointer=null,ignoreClickUntil=0
 function start(point,id,tolerance){
  return {id,x:point.clientX,y:point.clientY,tolerance,moved:false}
 }
 function move(drag,point){
  const dx=drag.x-point.clientX,dy=drag.y-point.clientY
  if(!drag.moved&&Math.hypot(dx,dy)<=drag.tolerance)return
  drag.moved=true
  if(dx||dy)pan(dx,dy)
  drag.x=point.clientX;drag.y=point.clientY
 }
 function finish(drag,point){
  ignoreClickUntil=performance.now()+700
  move(drag,point)
  if(!drag.moved)tap(drag.x,drag.y)
 }
 function cancel(){
  finger=pointer=null
  ignoreClickUntil=performance.now()+700
 }
 canvas.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){cancel();return}
  const t=e.touches[0]
  pointer=null
  finger=start(t,t.identifier,12)
  e.preventDefault()
 },{passive:false})
 canvas.addEventListener('touchmove',e=>{
  if(!finger)return
  if(e.touches.length!==1||e.touches[0].identifier!==finger.id){cancel();return}
  e.preventDefault()
  move(finger,e.touches[0])
 },{passive:false})
 canvas.addEventListener('touchend',e=>{
  if(!finger)return
  const t=Array.from(e.changedTouches).find(t=>t.identifier===finger.id)
  if(!t)return
  e.preventDefault()
  const drag=finger;finger=null
  finish(drag,t)
 },{passive:false})
 canvas.addEventListener('touchcancel',cancel)

 // Mouse, pen and browsers that supply only pointer events.
 canvas.onpointerdown=e=>{
  if(finger)return
  if(!e.isPrimary){cancel();return}
  if(e.pointerType==='mouse'&&e.button!==0)return
  pointer=start(e,e.pointerId,e.pointerType==='touch'?12:5)
  if(e.pointerType==='mouse'&&canvas.hasPointerCapture!==undefined)
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(pointer?.id===e.pointerId)move(pointer,e)
 }
 canvas.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return
  const drag=pointer;pointer=null
  finish(drag,e)
 }
 canvas.onpointercancel=e=>{if(pointer?.id===e.pointerId)cancel()}
 canvas.onlostpointercapture=e=>{if(pointer?.id===e.pointerId)pointer=null}
 // A browser or assistive input may supply a click without pointer events.
 canvas.onclick=e=>{
  if(performance.now()>=ignoreClickUntil)tap(e.clientX,e.clientY)
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 return cancel
}
