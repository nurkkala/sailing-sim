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
 // Leave the instrument rows and touch controls clear, including the
 // relocated compass and mini chart in portrait cockpit view.
 const cockpit=document.body.classList.contains('cockpit')
 const compact=h<=540,phone=w<=740
 const hud=compact?108:phone?(cockpit?128+w*.23:186):cockpit?287:w<=920?173:141
 const bottom=h-(compact?143:phone?(cockpit?156:161+Math.min(w*.28,140)):cockpit?24:207)
 const top=hud+(compact?41:56)
 return {x:off?(left?margin:w-margin):px,
  y:Math.max(top,Math.min(bottom,off?h*.46:py)),edge:off?(left?'left':'right'):''}
}
function position(el,p){
 el.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px)'
 el.dataset.edge=p.edge
}
export function showWaypoint(wp,cam){
 mark.hidden=!wp
 if(!wp)return
 position(mark,project(cam,wp[0],2,wp[1],42))
 const text='WP '+wp[2]
 if(mark.firstElementChild.textContent!==text)mark.firstElementChild.textContent=text
}
