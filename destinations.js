import maps from './addresses.json'
import {lakeId,inland,small} from './voyage.js'
import {shore} from './shoreline.js'
import {plan} from './passage.js'
import {bearing} from './sky.js'
import * as T from 'three'

const {sites,roads,grid}=maps[lakeId]
const abbreviations={north:'N',south:'S',east:'E',west:'W',road:'Rd',avenue:'Ave',street:'St',parkway:'Pkwy',
 boulevard:'Blvd',highway:'Hwy',lane:'Ln',drive:'Dr',court:'Ct',circle:'Cir',place:'Pl',trail:'Trl',county:'Co'}
function shorten(s){
 return s.replace(/[a-z]+/gi,t=>abbreviations[t.toLowerCase()]||t)
}
const words=s=>shorten(s).toLowerCase().match(/[a-z0-9]+/g)||[]
const state=lakeId==='harriet'?'MN':'WI'
const index=sites.map(([number,street,city,zip,x,z,y])=>{
 const title=number+' '+shorten(street)
 const locality=city+', '+state+' '+zip
 return {title,number,street,locality,x,z,y,keys:words(title+' '+locality+' '+(state==='MN'?'Minnesota':'Wisconsin'))}
})
export function searchSites(query){
 const tokens=words(query)
 if(!tokens.length)return []
 const num=/^\d/.test(tokens[0])?tokens[0]:null
 const matches=[]
 for(const site of index){
  if(num&&!site.keys[0].startsWith(num))continue
  if(!tokens.every(t=>site.keys.some(k=>k.startsWith(t))))continue
  const score=(num===site.keys[0]?20:0)+tokens.filter(t=>site.keys.includes(t)).length
  matches.push({site,score})
 }
 return matches.sort((a,b)=>b.score-a.score).map(m=>m.site)
}
export function nearestSite(x,z,radius){
 let result
 for(const site of index){
  const d=Math.hypot(x-site.x,z-site.z)
  if(d<radius){radius=d;result=site}
 }
 return result
}
export function approach(site,start){
 return plan(grid,small,start,[site.x,site.z])
}
const lines=inland?(shore.roads.some(r=>r.name)?shore.roads.map(r=>[r.name,r.line]):roads):roads
const streets=new Path2D()
for(const [,line] of lines){
 streets.moveTo(...line[0])
 for(const p of line.slice(1))streets.lineTo(...p)
}
export function drawStreets(g,sc){
 if(inland||sc<.07)return
 g.save()
 g.lineCap=g.lineJoin='round'
 g.strokeStyle='#66735b';g.lineWidth=Math.max(9,5/sc);g.stroke(streets)
 g.strokeStyle='#f8e8ba';g.lineWidth=Math.max(6,3/sc);g.stroke(streets)
 g.restore()
}
// Label addresses at street scale, prioritizing road names and the selected pin.
export function drawAddresses(g,X,Z,sc,phone,site){
 if(sc<(inland?1:.65))return
 const used=[],named=new Set()
 const size=phone?34:20
 g.save()
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle'
 function label(text,x,y,angle,color,background){
  const w=g.measureText(text).width/2+6,h=size*.62
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
  const a=w*c+h*s,b=h*c+w*s
  if(Math.abs(x)+a>594||Math.abs(y)+b>496||used.some(([u,v,m,n])=>Math.abs(x-u)<a+m&&Math.abs(y-v)<b+n))return false
  used.push([x,y,a,b])
  g.save();g.translate(x,y);g.rotate(angle)
  g.strokeStyle=background;g.lineWidth=phone?9:6;g.strokeText(text,0,0)
  g.fillStyle=color;g.fillText(text,0,0);g.restore()
  return true
 }
 if(site)used.push([X(site.x),Z(site.z)-30,40,60])
 g.font='650 '+size+'px "Inter Variable",sans-serif'
 for(const [name,line] of lines){
  if(!name||named.has(name))continue
  for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j]
   const a=X(x),b=Z(z),c=X(u),d=Z(v)
   if(Math.max(a,c)<-600||Math.min(a,c)>600||Math.max(b,d)<-500||Math.min(b,d)>500)continue
   const len=(c-a)**2+(d-b)**2
   if(len<36)continue
   const t=Math.min(1,Math.max(0,(-a*(c-a)-b*(d-b))/len))
   let angle=Math.atan2(v-z,u-x)
   if(Math.abs(angle)>Math.PI/2)angle+=Math.PI
   if(label(shorten(name),a+t*(c-a),b+t*(d-b),angle,'#26483a','#f9f2d2')){
    named.add(name);break
   }
  }
 }
 g.font='700 '+size+'px "Inter Variable",sans-serif'
 for(const a of index){
  const u=X(a.x),v=Z(a.z)
  if(Math.abs(u)>600||Math.abs(v)>500||site===a)continue
  g.fillStyle='#542f24';g.beginPath();g.arc(u,v,phone?6:4,0,Math.PI*2);g.fill()
  if(sc>1.25)label(a.number,u,v-size*.96,0,'#382919','#fff6de')
 }
 g.restore()
}
export function drawPin(g,X,Z,site,route,big){
 if(!site)return
 const u=X(site.x),v=Z(site.z)
 g.save()
 if(big&&route.length){
  const [x,z]=route.at(-1)
  g.strokeStyle='#ffc04f';g.lineWidth=5;g.setLineDash([10,9])
  g.beginPath();g.moveTo(X(x),Z(z));g.lineTo(u,v);g.stroke();g.setLineDash([])
  g.beginPath();g.arc(X(x),Z(z),26,0,Math.PI*2);g.stroke()
 }
 g.translate(u,v);g.scale(big?1:.47,big?1:.47)
 g.shadowColor='#172637';g.shadowBlur=8
 g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-14,-25,-35,-40,-35,-60)
 g.arc(0,-60,35,Math.PI,2*Math.PI);g.bezierCurveTo(35,-40,14,-25,0,0)
 g.fillStyle='#ff9f18';g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.stroke()
 g.beginPath();g.arc(0,-60,13,0,2*Math.PI);g.fillStyle='#172637';g.fill()
 g.restore()
}
const target=new T.Vector3()
const beacon=document.getElementById('beacon'),mark=document.getElementById('nextMark')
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
 const top=hud+(margin===30?(compact?72:108):(compact?41:56))
 return {x:off?(left?margin:w-margin):px,
  top,bottom,y:Math.max(top,Math.min(bottom,off?h*.46:py)),edge:off?(left?'left':'right'):''}
}
function position(el,p){
 el.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px)'
 el.dataset.edge=p.edge
}
export function showBeacon(site,wp,cam,x,z,gridAngle){
 beacon.hidden=!site;mark.hidden=!wp
 const dest=site&&project(cam,site.x,site.y+8,site.z,30)
 if(wp){
  const p=project(cam,wp[0],2,wp[1],42)
  // Keep both targets readable when approaching the destination.
  if(dest&&Math.abs(dest.x-p.x)<152&&Math.abs(dest.y-p.y)<116){
   const gap=innerHeight<=540?45:64
   dest.y=Math.max(dest.top,Math.min(p.bottom-gap,(dest.y+p.y-gap)/2))
   p.y=dest.y+gap
  }
  position(mark,p)
  const text='WP '+wp[2]
  if(mark.firstElementChild.textContent!==text)mark.firstElementChild.textContent=text
 }
 if(!site)return
 position(beacon,dest)
 const label=beacon.firstElementChild
 label.style.left=Math.max(108-dest.x,Math.min(0,innerWidth-108-dest.x))+'px'
 const meters=Math.hypot(x-site.x,z-site.z)
 const distance=meters<1000?Math.round(meters)+' m':(meters/1852).toFixed(2)+' NM'
 const line=bearing(Math.atan2(site.x-x,z-site.z)*180/Math.PI+gridAngle)+' T · '+distance
 if(label.firstElementChild.textContent!==site.title)label.firstElementChild.textContent=site.title
 if(label.lastElementChild.textContent!==line)label.lastElementChild.textContent=line
}
