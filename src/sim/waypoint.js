import * as T from 'three'

const target=new T.Vector3()
const mark=document.getElementById('nextMark')
function project(cam,x,y,z,margin){
 target.set(x,y,z).applyMatrix4(cam.matrixWorldInverse)
 const behind=target.z>=0,right=target.x>=0
 target.applyMatrix4(cam.projectionMatrix)
 const w=innerWidth,h=innerHeight
 const px=(1+target.x)*w/2,py=(1-target.y)*h/2
 const off=behind||px<margin||px>w-margin
 const left=behind?!right:px<w/2
 return {x:off?(left?margin:w-margin):px,
  y:off?h*.46:py,edge:off?(left?'left':'right'):''}
}
function position(el,p){
 el.style.transform='translateX('+Math.round(p.x)+'px)'
 el.style.setProperty('--mark-y',Math.round(p.y)+'px')
 el.dataset.edge=p.edge
}
export function showWaypoint(wp,cam,racing=false){
 mark.hidden=!wp
 if(!wp)return
 position(mark,project(cam,wp[0],2,wp[1],42))
 const text=racing?wp[2]:'WP '+wp[2]
 if(mark.firstElementChild.textContent!==text)mark.firstElementChild.textContent=text
}
