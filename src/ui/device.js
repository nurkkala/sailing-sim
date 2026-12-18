import {pointing,cameraStep} from '../sim/device.js'

export function motionLook(active,move,center){
 const input=document.getElementById('motionLook'),note=document.getElementById('motionNote')
 const sensor=window.DeviceOrientationEvent
 if(!window.isSecureContext||!sensor)return ()=>false
 input.parentElement.hidden=false
 let previous=null,mode,timeout
 const reset=()=>{previous=null}
 const read=event=>{
  const next=pointing(event)
  if(next)clearTimeout(timeout)
  const view=active()
  const step=view&&view===mode&&cameraStep(previous,next)
  mode=view
  previous=next
  if(step)move(step)
 }
 function stop(message){
  clearTimeout(timeout)
  window.removeEventListener('deviceorientation',read)
  reset()
  input.checked=false
  note.textContent=message
  note.hidden=!message
 }
 input.onchange=async()=>{
  if(!input.checked)return stop('')
  input.disabled=true
  try{
   if(sensor.requestPermission&&await sensor.requestPermission()!=='granted'){
    stop('Motion access denied. Drag to look around.')
    return
   }
   window.addEventListener('deviceorientation',read)
   note.hidden=false
   note.textContent='Hold the screen upright. Turn to look around in the cockpit or binoculars. Double-tap the view to face forward.'
   timeout=setTimeout(()=>stop('No motion readings. Hold the screen upright and try again, or drag to look around.'),8000)
  }catch{stop('Motion unavailable. Drag to look around.')}
  finally{input.disabled=false}
 }
 document.addEventListener('visibilitychange',reset)
 return ()=>{
  if(!input.checked||!active())return false
  reset()
  center()
  return true
 }
}
