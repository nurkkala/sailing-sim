import {gates} from '../sim/circuit.js'
import {chartBridge} from '../places/portage.js'
import {ctx,path,buttonText} from './instruments.js'
import {display as unit} from '../sim/units.js'
import {approachScale} from '../sim/route.js'
import {bearing,ll} from '../world/sky.js'
import {lake,inland} from '../places/voyage.js'
import {land,landAreas,lakeWater,shoals,lights} from '../places/geography.js'
import {points} from '../places/sounder.js'
import {shore,plotShore} from '../world/shoreline.js'
import {plotBasin,plotHarbor} from '../places/harbor.js'
const $=id=>document.getElementById(id)
const {abs,sin,cos,PI}=Math,rad=PI/180
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
// Keep the dot on the exact position. Only the pointer turns with the walker.
function plotWalker(g,x,z,a,big,phone){
 const w=g.canvas.width/2,h=g.canvas.height/2
 if(abs(x)>w||abs(z)>h)return
 const k=big?(phone?1.3:1):.9,blue='#0876e6',ink='#082842'
 g.save();g.translate(x,z);g.scale(k,k)
 g.beginPath();g.arc(0,0,36,0,2*PI);g.fillStyle='#2bdcff66';g.fill()
 g.save();g.rotate(a*rad);g.lineJoin='round'
 path(g,[[-15,-19],[0,-44],[15,-19]],ink,8,blue)
 g.strokeStyle='white';g.lineWidth=4;g.stroke()
 g.restore()
 g.beginPath();g.arc(0,0,17,0,2*PI);g.fillStyle=blue;g.fill()
 g.lineWidth=10;g.strokeStyle=ink;g.stroke()
 g.lineWidth=6;g.strokeStyle='white';g.stroke()
 if(big){
  // Keep the label upright and inside the frame, even after a pan.
  const u=clamp(x,-w+54*k,w-54*k)-x,v=z+108*k>h?-77:77
  g.translate(u/k,v)
  g.beginPath();g.roundRect(-50,-26,100,52,26)
  g.fillStyle=ink;g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke()
  g.font='bold 34px Inter Variable';g.fillStyle='white';g.fillText('You',0,2)
 }
 g.restore()
}
function plotOverlays(g,X,Z,sc,cx,cz,big,state){
 const {waypoints,plotWarningUntil,legSummary,speed,sky,traffic,fix,berth,mooring,track,offered,shifting,shiftTo,picked,x,z,a,moving}=state
 const screen=([u,v])=>[X(u),Z(v)]
 if(big){
  const count=waypoints.length
  const status=count?count+(count===1?' waypoint':' waypoints'):'Tap water to add a waypoint'
  if($('routeCount').textContent!==status)$('routeCount').textContent=status
  $('sailRoute').hidden=!count||moving
  if(performance.now()>plotWarningUntil){
   const info=count?legSummary():''
   if($('leg').textContent!==info)$('leg').textContent=info
  }
  const {walker}=state
  const [lat,lon]=walker?ll(walker.x,walker.z):ll(x,z)
  const coords=lat.toFixed(5)+'° N · '+(-lon).toFixed(5)+'° W'
  $('boatCoords').textContent=walker?'You · Facing '+bearing(walker.a+sky.gridAngle)+' T\n'+coords:
   coords+' · '+unit.speed(abs(speed))+' '+unit.speedUnit+(speed<-.05?' astern':'')+' · HDG '+bearing(a+sky.gridAngle)+' T'
  $('trafficLabel').textContent=traffic.mode==='sim'?'Simulated vessels':traffic.message==='AIS'?traffic.items.length+' AIS reports':traffic.message
  for(const id of ['undo','skip','resetRoute','saveRoute'])$(id).disabled=!waypoints.length
  $('clearFix').disabled=!fix
  const b=berth()
  $('berth').hidden=moving
  $('secure').disabled=!b.ok||!!walker;buttonText('secure',b.title)
  $('rode').textContent=b.hint
 }
 if(mooring&&!mooring.dock){
  const u=X(mooring.x),v=Z(mooring.z)
  g.save();g.strokeStyle='#ffd37b';g.lineWidth=big?4:2;g.setLineDash([7,6])
  g.beginPath();g.arc(u,v,mooring.radius*sc,0,2*PI);g.stroke()
  g.fillStyle='#ffd37b';g.beginPath();g.arc(u,v,big?9:4,0,2*PI);g.fill();g.restore()
 }
 if(track.length>1)path(g,track.map(screen),'#83eeed',big?4:3)
 if(state.buoy){
  const b=state.buoy
  if(b.track.length>1)path(g,b.track.map(screen),'#ffb05a',big?6:4)
  g.beginPath();g.arc(X(b.x),Z(b.z),big?15:10,0,2*PI)
  g.fillStyle='#ff6824';g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke()
 }
 if(fix){
  g.setLineDash([8,5])
  path(g,[screen([fix.x,fix.z]),screen([fix.x+90000*sin(fix.az*rad),fix.z-90000*cos(fix.az*rad)])],'#fbea8b',3)
  g.setLineDash([])
 }
 for(const v of traffic.items){
  let u=X(v.x),w=Z(v.z)
  if(abs(u)>620||abs(w)>510)continue
  g.save();g.translate(u,w);g.rotate((v.course||0)*rad)
  path(g,[[0,-10],[-7,7],[7,7]],'#092939',2,'white');g.restore()
 }
 if(big&&offered){
  // A saved route on offer, dashed and numbered, until it is accepted.
  const marks=offered.points.map(screen),r=innerWidth<700?20:13
  g.save();g.setLineDash([10,8]);if(marks.length>1)path(g,marks,'#ffe27a',3);g.setLineDash([])
  g.font=innerWidth<700?'bold 26px sans-serif':'bold 18px sans-serif'
  marks.forEach(([u,v],i)=>{g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle='#3d3a1ccc';g.fill();g.strokeStyle='#ffe27a';g.lineWidth=3;g.stroke();g.fillStyle='#ffe27a';g.fillText(i+1,u,v)})
  g.restore()
 }
 if(state.circuit){
  const next=state.circuit.next
  g.save()
  g.setLineDash([7,8])
  path(g,gates.map(({x,z})=>screen([x,z])),'#f9d16a',3)
  g.setLineDash([])
  for(const [i,{x,z,left,right}] of gates.entries()){
   const color=i===next?'#fff68d':i<next?'#86d7ac':'#ffb553'
   path(g,[screen(left),screen(right)],color,6)
   if(big||i===next){
    g.beginPath();g.arc(X(x),Z(z),i===next?20:15,0,2*PI)
    g.fillStyle=color;g.fill()
    g.font='bold 20px sans-serif';g.fillStyle='#112e45';g.fillText(i+1,X(x),Z(z))
   }
  }
  g.restore()
 }
 if(state.course){
  const pts=state.course.map(screen)
  if(pts.length>1)path(g,pts.slice(0,2),'#ffd548',6)
  pts.forEach(([u,v],i)=>{
   const side=state.course[i][2],r=big?22:10
   g.beginPath();g.arc(u,v,r,0,2*PI)
   g.fillStyle=!side?'#ffd548':side<0?'#ff7956':'#20e7ac';g.fill()
   if(big){
    g.fillStyle='#082435';g.font='bold 20px sans-serif'
    g.fillText(!side?'AB'[i]:(i-1)+(side<0?'P':'S'),u,v)
   }
  })
  return
 }
 if(!waypoints.length)return
 path(g,[screen([x,z]),...waypoints.map(screen)],'#f995db',4)
 const size=big?innerWidth<700?27:18:11
 if(big&&shifting&&shiftTo){
  // Where the selected mark would go, joined to its neighbours, before anything changes.
  const ends=[picked?waypoints[picked-1]:[x,z],shiftTo,waypoints[picked+1]].filter(Boolean).map(screen)
  g.save();g.setLineDash([10,8]);path(g,ends,shiftTo[2]?'#ffe27a':'#ff8f6b',3)
  g.setLineDash([]);g.beginPath();g.arc(X(shiftTo[0]),Z(shiftTo[1]),size,0,PI*2)
  g.strokeStyle=shiftTo[2]?'#ffe27a':'#ff8f6b';g.lineWidth=4;g.stroke()
  if(!shiftTo[2]){const r=size*.7,u=X(shiftTo[0]),v=Z(shiftTo[1]);path(g,[[u-r,v-r],[u+r,v+r]],'#ff8f6b',4)}
  g.restore()
 }
 waypoints.forEach(([u,v,n],i)=>{
  g.beginPath();g.arc(X(u),Z(v),size,0,PI*2)
  g.fillStyle='#992d75';g.fill();g.strokeStyle='#ffe2f5';g.lineWidth=3;g.stroke()
  if(big&&i===picked){g.beginPath();g.arc(X(u),Z(v),size+7,0,PI*2);g.strokeStyle='#ffe27a';g.lineWidth=4;g.stroke()}
  if(big){g.font=innerWidth<700?'bold 32px sans-serif':'bold 22px sans-serif';g.fillStyle='#fff';g.fillText(n,X(u),Z(v))}
 })
}
const plotted=shoals.map(rings=>{
 const p=new Path2D()
 for(const ring of rings){p.moveTo(...ring[0]);for(const pt of ring)p.lineTo(...pt);p.closePath()}
 return p
})
export function drawChart(big,state){
 const {x,z,a,lift,zoomLevel,panX,panZ,maxZoom,moving,movePoint,port}=state
 const walker=state.drill?null:state.walker
 const g=ctx(big?'chart':'mini')
 const sc=big?lake.scale*2**zoomLevel:walker?lake.mini*3:
  state.course||state.drill?lake.mini:approachScale(lake.mini,state.legRange)
 let w=g.canvas.width,h=g.canvas.height
 const phone=big&&innerWidth<700
 let cx=x,cz=z
 if(!big&&walker){cx=walker.x;cz=walker.z}
 if(big&&zoomLevel===0){cx=inland?0:850;cz=inland?0:20550}
 if(big&&!inland&&zoomLevel===1){cx=clamp(x,-15000,17000);cz=clamp(z,8900,31800)}
 if(state.drill){cx=inland?0:850;cz=inland?0:20550}
 if(big){cx+=panX;cz+=panZ}
 const X=p=>(p-cx)*sc,Z=p=>(p-cz)*sc
 g.fillStyle=lakeWater?'#87a576':'#164662';g.fillRect(-w/2,-h/2,w,h)
 g.save();g.scale(sc,sc);g.translate(-cx,-cz)
 g.save()
 if(lakeWater){
  g.fillStyle='#164662';g.fill(lakeWater)
  g.clip(lakeWater)
 }
 let step=lift&&sc<.4?500:inland?100:sc>.08?1852:9260
 for(let p=inland?-5500:-37040;p<(inland?5600:54000);p+=step){
  path(g,[[-40000,p],[40000,p]],'#9be7ff2b',1/sc)
  path(g,[[p,-40000],[p,54000]],'#9be7ff2b',1/sc)
 }
 g.fillStyle='#4095aa'
 for(const p of plotted)g.fill(p,'evenodd')
 if(port)plotBasin(g)
 g.restore()
 g.lineJoin='round';g.lineWidth=3/sc;g.strokeStyle='#e0d1a4'
 if(lakeWater)g.stroke(lakeWater)
 g.fillStyle='#87a576'
 for(const {outline} of landAreas){g.stroke(outline);g.fill(outline)}
 if(shore)plotShore(g,sc,big,phone)
 if(lift)chartBridge(g,inland,sc)
 const places=port?plotHarbor(g,sc,big,phone,walker):[]
 g.restore()
 if(big&&zoomLevel>=2){
  let used=[]
  g.font=phone?'500 36px Inter Variable':'italic 21px Georgia';g.fillStyle='#d2efff'
  for(const [u,v,d] of points){
   const px=X(u),pz=Z(v)
   if(abs(px)>562||abs(pz)>472||!state.drill&&Math.hypot(px-X(x),pz-Z(z))<75)continue
   if(used.some(([u,v])=>abs(px-u)<(phone?94:60)&&abs(pz-v)<(phone?52:34)))continue
   if(land.some(({label:[u,v]})=>abs(px-X(u))<95&&abs(pz-Z(v))<45))continue
   g.fillText(unit.sounding(d),px,pz);used.push([px,pz])
  }
 }
 g.font=big?(phone?(zoomLevel?'600 40px Inter Variable':'600 29px Inter Variable'):'600 22px Inter Variable'):'italic 28px Georgia'
 g.shadowBlur=5;g.shadowColor='#00182e';g.shadowOffsetY=2
 for(const {name,label:[u,v]} of land){
  let px=X(u),pz=Z(v)
  if(!big&&(abs(px)>151||abs(pz)>172))continue
  if(big&&!zoomLevel&&name==='Rocky'){px-=13;pz-=8}
  if(big&&!zoomLevel&&name==='North Twin')pz+=5
  if(big&&!zoomLevel&&name==='South Twin'){px+=33;pz+=28}
  if(big&&!zoomLevel&&name==='Cat'&&phone)px+=42
  if(big&&!zoomLevel&&name==='York'&&phone)px-=12
  if(big&&!zoomLevel&&name==='Devils')px+=71
  if(!state.drill&&Math.hypot(px-X(x),pz-Z(z))<44)pz+=36
  g.fillStyle='#fff';g.fillText(name||'Bayfield Peninsula',px,pz)
 }
 if(lift&&big){
  for(const [text,u,v] of [['Hancock',-950,-500],['Houghton',850,540],['Lift bridge',0,-150]]){
   if(!zoomLevel&&text==='Lift bridge')continue
   g.fillStyle=text==='Lift bridge'?'#ffdf94':'white'
   g.fillText(text,X(u),Z(v))
  }
 }
 g.shadowBlur=0;g.shadowOffsetY=0
 for(const [u,v] of lights){
  g.beginPath();g.arc(X(u),Z(v),5.5,0,2*PI)
  g.fillStyle='#ffcf76';g.fill();g.lineWidth=2;g.strokeStyle='#513527';g.stroke()
 }
 if(!state.drill)plotOverlays(g,X,Z,sc,cx,cz,big,state)
 const dest=walker&&state.destination
 const pin=state.drill?state.drill.pin:dest?[dest.x,dest.z]:moving&&movePoint
 if(big&&pin){
  const [u,v]=pin
  g.save();g.translate(X(u),Z(v));g.strokeStyle='#fff';g.lineWidth=5
  g.fillStyle=dest?'#e78b1d':'#05b7ad';g.beginPath();g.arc(0,0,29,0,2*PI);g.fill();g.stroke()
  path(g,[[-15,0],[15,0]],'#fff',5);path(g,[[0,-15],[0,15]],'#fff',5);g.restore()
 }
 if(!state.drill){
  g.save();g.translate(X(x),Z(z));g.rotate(a*rad)
  g.setLineDash([11,8]);path(g,[[0,0],[0,-(big?155:203)]],'#fff8cd',3)
  g.setLineDash([]);g.shadowBlur=6
  path(g,[[0,-23],[15,17],[0,10],[-15,17]],'white',4,'#ff913e');g.restore()
 }
 g.font='bold 28px Inter Variable';g.fillStyle='#fff';g.fillText('N',big?553:0,-h/2+35)
 if(big){
  const n=lift?[1000,500,250,100,50,25,10][zoomLevel]:inland?[250,100,50,25,10][zoomLevel]:[5,5,1,1,.5,.25,.1,.05,.025][zoomLevel],dx=n*(inland?1:1852)*sc
  g.fillStyle='#092332d9';g.fillRect(-585,421,dx+46,65)
  path(g,[[-562,461],[-562,470],[-562+dx,470],[-562+dx,461]],'white',3)
  g.font='500 21px Inter Variable';g.fillStyle='white';g.fillText(n+(inland?' m':' NM'),-562+dx/2,445)
  $('position').textContent=walker?'Ashore · '+state.shoreName(walker):
   (inland?lake.name:'Lake Superior')+' · '+(zoomLevel>=2?'Depths in '+(unit.depthUnit==='ft'?'feet':'metres'):'North up')
  $('minus').disabled=!zoomLevel;$('plus').disabled=zoomLevel>=maxZoom
 }
 // A scale bar distinguishes the approach zoom from the usual overview.
 if(!big&&!walker&&sc>lake.mini){
  const {metres,label}=unit.scaleBar(142/sc),half=metres*sc/2
  g.fillStyle='#071f32e6';g.beginPath();g.roundRect(-84,159,168,54,14);g.fill()
  g.font='600 36px Inter Variable';g.fillStyle='#fff';g.fillText(label,0,179)
  path(g,[[-half,194],[-half,204],[half,204],[half,194]],'#fff',4)
 }
 // Above the overlays and the boat, even when just a step apart on City Dock.
 if(state.returning){
  g.save();g.setLineDash([8,6])
  path(g,[[X(walker.x),Z(walker.z)],[X(x),Z(z)]],'#ffda7c',3)
  g.restore()
 }
 if(walker)plotWalker(g,X(walker.x),Z(walker.z),walker.a,big,phone)
 return {sc,cx,cz,places}
}
