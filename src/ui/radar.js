import {inland,lat0,lon0} from '../places/voyage.js'
import {land,landAreas,lakeWater} from '../places/geography.js'
import {bearing,grid} from '../world/sky.js'
import {scenarios} from '../world/weather.js'
import {display as unit} from '../sim/units.js'
const $=id=>document.getElementById(id)
const {sin,cos,hypot,atan2,PI}=Math,rad=PI/180
const canvas=$('scopeMap'),g=canvas.getContext('2d')
const bitmap=document.createElement('canvas')
bitmap.width=bitmap.height=210
const brush=bitmap.getContext('2d')
const colors=['3c83f1','4fdae8','2cbe67','9dd741','ffd434','ff982d','ef403f','d350d9'].map(h=>h.match(/../g).map(n=>parseInt(n,16)))
const west=lon0-1,east=lon0+1,north=lat0+.8,south=lat0-.8
if(inland){
 $('range').prepend(new Option('0.5 NM'),new Option('0.25 NM'))
 $('range').value='0.5 NM'
}
let range=inland?.5:6,minutes=0,rain=true,vessels=true,targets=[],selected,last=-1e6,cached=null,radarImage,radarTime=0,next=0,request=false
function plotField(wx,x,z){
 let field=wx.frame(minutes*60)
 const image=brush.createImageData(210,210),d=range*1852/105
 for(let j=0;j<210;j++)for(let i=0;i<210;i++){
  let echo=field(x+d*(i-104.5),z+d*(j-104.5))
  if(echo<10)continue
  const k=Math.min(7,Math.floor((echo-10)/5.75)),o=4*(i+j*210)
  image.data.set(colors[k],o);image.data[o+3]=Math.min(235,68+echo*4)
 }
 brush.putImageData(image,0,0)
 cached=wx;last=wx.time
}
async function nexrad(){
 if(request||Date.now()<next)return
 request=true
 try{
  const url='https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0q.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=nexrad-n0q&STYLES=&SRS=EPSG:4326&BBOX='+[west,south,east,north].join(',')+'&WIDTH=800&HEIGHT=800&FORMAT=image/png&TRANSPARENT=TRUE'
  const res=await fetch(url,{signal:AbortSignal.timeout(14000)})
  if(!res.ok)throw Error()
  const img=await createImageBitmap(await res.blob())
  radarImage?.close();radarImage=img;radarTime=Date.now()
  next=Date.now()+300000
 }catch{radarImage=null;next=Date.now()+60000}
 finally{request=false}
}
export function toggleRadar(force=$('scope').hidden){
 if(document.body.classList.contains('visualFix'))force=false
 $('scope').hidden=!force;$('wxToggle').setAttribute('aria-expanded',String(force));last=-1e6
}
$('wxToggle').onclick=()=>toggleRadar()
$('hideRadar').onclick=()=>toggleRadar(false)
$('range').onchange=()=>{range=parseFloat($('range').value);last=-1e6;$('range').blur()}
$('rainLayer').onclick=()=>{$('rainLayer').setAttribute('aria-pressed',rain=!rain)}
$('shipLayer').onclick=()=>{$('shipLayer').setAttribute('aria-pressed',vessels=!vessels);selected=null}
for(const btn of document.querySelectorAll('[data-min]'))btn.onclick=()=>{
 minutes=+btn.dataset.min;last=-1e6
 for(const el of document.querySelectorAll('[data-min]'))el.setAttribute('aria-pressed',btn===el)
}
canvas.onclick=e=>{
 const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*620/b.width-310,z=(e.clientY-b.top)*570/b.height-285
 let best=40;selected=null
 for(const item of targets){
  const d=hypot(item.u-x,item.v-z)
  if(d<best){best=d;selected=item.id}
 }
}
export function resetTargets(){
 selected=null;targets=[]
 g.clearRect(0,0,620,570)
 $('details').textContent=''
}
export function radar(wx,traffic,x,z,a,time,status){
 if($('scope').hidden)return
 const scale=265/(range*1852),live=$('scenario').value==='live'
 $('credit').hidden=!live
 $('legend').hidden=live||!rain
 $('forecast').hidden=live||!rain
 g.resetTransform();g.clearRect(0,0,620,570);g.translate(310,285)
 g.save();g.beginPath();g.arc(0,0,265,0,PI*2);g.clip()
 g.fillStyle=lakeWater?'#3d5552':'#0b2432';g.fillRect(-265,-265,530,530)
 g.save();g.scale(scale,scale);g.translate(-x,-z)
 if(lakeWater){g.fillStyle='#0b2432';g.fill(lakeWater)}
 g.fillStyle='#3d5552'
 for(const island of landAreas)g.fill(island.outline)
 if(rain&&live){
  nexrad()
  if(radarImage&&Date.now()-radarTime<600000){
   const [left,top]=grid(north,west),[right,bottom]=grid(south,east)
   g.globalAlpha=.85;g.drawImage(radarImage,left,top,right-left,bottom-top);g.globalAlpha=1
  }
 }
 g.restore()
 if(rain&&!live){
  if(cached!==wx||wx.time-last>1.75)plotField(wx,x,z)
  g.drawImage(bitmap,-265,-265,530,530)
 }
 g.save();g.scale(scale,scale);g.translate(-x,-z)
 g.lineWidth=1.8/scale;g.strokeStyle='#a7d3be'
 for(const island of land)g.stroke(island.outline)
 g.restore()
 const sweep=(time*.87)%(2*PI)
 const gradient=g.createConicGradient(sweep,0,0)
 gradient.addColorStop(0,'#62efa400');gradient.addColorStop(.87,'#62efa400');gradient.addColorStop(1,'#62efa432')
 g.fillStyle=gradient;g.fillRect(-265,-265,530,530)
 function line(x,z,X,Z,stroke,width=1.5){
  g.strokeStyle=stroke;g.lineWidth=width;g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke()
 }
 line(0,0,265*cos(sweep),265*sin(sweep),'#9aefcc6b')
 for(let i=0;i<8;i++)line(0,0,265*cos(i*PI/4),265*sin(i*PI/4),'#d0ffef40')
 for(let r of [265/3,530/3,264]){
  g.beginPath();g.arc(0,0,r,0,2*PI);g.strokeStyle='#bcf3f691';g.stroke()
 }
 g.textAlign='center';g.font='bold 20px sans-serif';g.fillStyle='#ecffff'
 for(let [i,d] of ['N','E','S','W'].entries())g.fillText(d,245*sin(i*PI/2),7-245*cos(i*PI/2))
 g.setLineDash([10,8]);line(0,0,266*sin(a*rad),-266*cos(a*rad),'#ffd192',3);g.setLineDash([])
 targets=[]
 if(vessels)for(const ship of traffic.items){
  const u=(ship.x-x)*scale,v=(ship.z-z)*scale
  if(hypot(u,v)>264)continue
  targets.push({...ship,u,v})
  const chosen=ship.id===selected
  if(ship.course!==null&&ship.speed>0)line(u,v,u+sin(ship.course*rad)*29,v-cos(ship.course*rad)*29,'white',3)
  g.beginPath();g.arc(u,v,chosen?12:8,0,2*PI);g.fillStyle=chosen?'#fff498':'#fff';g.fill();g.strokeStyle='#092238';g.lineWidth=3;g.stroke()
  if(chosen){g.beginPath();g.arc(u,v,23,0,2*PI);g.strokeStyle='#ffdd75';g.stroke()}
  // A vessel on a close approach gets a broken orange ring.
  if(ship.id===traffic.threat?.id){g.beginPath();g.setLineDash([9,6]);g.arc(u,v,31,0,2*PI);g.strokeStyle='#ff9d4d';g.lineWidth=4;g.stroke();g.setLineDash([])}
 }
 g.rotate(a*rad);g.beginPath();g.moveTo(0,-17);g.lineTo(-10,12);g.lineTo(0,7);g.lineTo(10,12);g.closePath();g.fillStyle='#ff8e3a';g.fill();g.strokeStyle='white';g.lineWidth=2.5;g.stroke()
 g.restore()
 g.font='500 20px Inter Variable';g.textAlign='left';g.fillStyle='#dafaf7'
 if(rain)g.fillText(live?'IEM':minutes?'+'+minutes+'m':'WX SIM',-291,-248)
 g.fillText(range+' NM',211,263)
 const target=targets.find(s=>s.id===selected)
 const age=target?.timestamp?' · '+Math.floor((Date.now()-target.timestamp)/60000)+'m old':''
 $('details').textContent=target?target.name+' · '+unit.range(hypot(target.u,target.v)/scale)+' · BRG '+bearing(atan2(target.u,-target.v)/rad)+' · COG '+(target.course==null?'—':bearing(target.course))+' · '+(target.speed==null?'—':unit.speed(target.speed))+' '+unit.speedUnit+age:vessels?(traffic.threat?'Close approach · '+traffic.threat.text:targets.length?'Tap a white vessel for range and bearing.':'No vessels in range'):'Vessel overlay off'
 $('trafficCount').textContent=vessels?targets.length+' in range':'Hidden'
 $('wxInfo').textContent=bearing(wx.local?.direction??wx.direction)+' local wind · Gust '+unit.speed(wx.gust*(wx.wind&&wx.local?wx.local.wind/wx.wind:1),0)+' '+unit.speedUnit+' · Vis '+unit.range(wx.visibility*1852,1)+' · '+(wx.mm/25.4).toFixed(2)+' in/h'
 $('wxSource').textContent=live?status+(rain?' · '+(radarImage&&Date.now()-radarTime<600000?'IEM NEXRAD fetched '+new Date(radarTime).toISOString().slice(11,16)+' UTC':request?'Loading NEXRAD…':'Radar unavailable'):''):'Simulated weather · '+(minutes&&rain?'Rain forecast only. Vessels show current positions.':'North up · Rings '+(range/3).toFixed(range<=1?2:0)+' NM')
 $('shipSource').textContent=traffic.mode==='sim'?'Simulated traffic':(traffic.mode==='public'?'SubTel Forum · limited fleet. ':'AISHub · ')+(traffic.message==='AIS'?(traffic.items.length?'Reports under 15 minutes old':'No recent reports in area'):traffic.message)+'. No simulated vessels.'
}
