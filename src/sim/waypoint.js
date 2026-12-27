import * as T from 'three'
import {display as unit} from './units.js'

const target=new T.Vector3()
const mark=document.getElementById('nextMark')
const name=mark.querySelector('span'),distance=mark.querySelector('strong')
function project(cam,x,z){
 // The chart point is on the water. Only the label may dodge the instruments.
 target.set(x,0,z).applyMatrix4(cam.matrixWorldInverse)
 const w=innerWidth,h=innerHeight,margin=30
 const side=()=>target.x<0?{x:margin,y:h*.46,edge:'left'}:{x:w-margin,y:h*.46,edge:'right'}
 // Never divide by a point behind the camera. The projection would reverse sides.
 if(target.z>=0)return side()
 target.applyMatrix4(cam.projectionMatrix)
 const px=(1+target.x)*w/2,py=(1-target.y)*h/2
 if(Math.abs(target.y)>Math.max(1,Math.abs(target.x))){
  const u=(1+target.x/Math.abs(target.y))*w/2
  return {x:Math.max(margin,Math.min(w-margin,u)),y:py<0?0:h,edge:py<0?'top':'bottom'}
 }
 if(px<0||px>w)return side()
 return {x:px,y:py,edge:''}
}
function position(el,p){
 el.style.transform='translateX('+Math.round(p.x)+'px)'
 el.style.setProperty('--mark-y',Math.round(p.y)+'px')
 if(el.dataset.edge!==p.edge)el.dataset.edge=p.edge
 el.classList.toggle('labelLeft',p.x>innerWidth-Math.min(165,innerWidth/2))
}
export function showWaypoint(wp,cam,racing=false,range){
 mark.hidden=!wp
 if(!wp)return
 position(mark,project(cam,wp[0],wp[1]))
 const text=racing?wp[2]:'WP '+wp[2]
 if(name.textContent!==text)name.textContent=text
 // Use the boat's distance even when the camera orbits or zooms.
 const metres=!racing&&Number.isFinite(range)?range:null
 const label=metres===null?'':unit.distance(metres)
 if(distance.textContent!==label)distance.textContent=label
 const radius=metres===null?12:Math.max(5,Math.round(12/Math.sqrt(1+metres/100)))
 mark.style.setProperty('--radius',radius+'px')
}
