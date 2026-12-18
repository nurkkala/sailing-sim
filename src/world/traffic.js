import {lake,lakeId,inland,lat0,lon0} from '../places/voyage.js'
import routes from '../../data/routes.json'
import {degrees,grid} from './sky.js'
import {scene,box,cyl,surface,mesh,rad} from './world.js'
import * as T from 'three'
import {fitLamps,showLamps} from './lamps.js'
const {hypot,sin,cos}=Math
// A track lookup by arc length keeps speed constant even in tight turns.
function track([x,z,a,b,angle,phase],index){
 const points=[],c=cos(angle*rad),s=sin(angle*rad)
 let length=0
 for(let i=0;i<=512;i++){
  const u=cos(phase+i*Math.PI/256)*a,v=sin(phase+i*Math.PI/256)*b
  const X=x+c*u-s*v,Z=z+s*u+c*v
  if(i)length+=hypot(X-points[i-1].x,Z-points[i-1].z)
  points.push({x:X,z:Z,length})
 }
 const sail=!!inland||index%3!==1,speed=inland?2.4+index*.6:(sail?4:10)+(index*17%32)/10
 return time=>{
  let d=(time*speed*.514444)%length
  let i=1
  while(points[i].length<d)i++
  const A=points[i-1],B=points[i],f=(d-A.length)/(B.length-A.length)
  return {id:'S'+(index+1),sail,name:(sail?'Sailboat ':'Motorboat ')+(index+1),x:A.x*(1-f)+B.x*f,z:A.z*(1-f)+B.z*f,course:degrees(Math.atan2(B.x-A.x,A.z-B.z)/rad),speed}
 }
}
const simulated=(lake.routes||routes).map(track)
const cabins=[]
function model(sail){
 const ship=new T.Group()
 surface(ship,24,8,(u,v)=>[1.63*Math.sin(u*2.65)**.73*cos(Math.PI*v),1.05-.99*sin(Math.PI*v),u*11-5.5],0x1c3856)
 box(ship,0xeee7dd,0,1.11,.48,2.5,.35,8.4)
 box(ship,0xffffff,0,1.65,0,2,.8,4.4)
 // The band of cabin windows, lit from inside after dark.
 cabins.push(box(ship,0x213342,0,1.76,0,2.1,.29,4.45).material)
 if(sail){
  cyl(ship,0x555555,0,9,0,.08,17)
  for(let side of [-1,1])surface(ship,9,3,(s,t)=>[-sin(s*Math.PI)*(1-t),2.4+14*t,(1-t)*(6*s+.2)*side],0xfff6e2)
 }else{
  cyl(ship,0xeeeedd,0,3,0,.06,2)
  box(ship,0x17355b,0,2.15,0,2.3,.18,4.6)
 }
 return ship
}
const models=[model(false),model(true)],shown=new Map()
function clear(){
 for(const o of shown.values())scene.remove(o)
 shown.clear()
}
// night lights the cabins and shows each vessel's navigation lights as seen from the eye.
// A vessel is given lights only from what her report says: sail or power, and her course. No course, no lights.
export function drawTraffic(ships,x,z,time,night=false,eye=null){
 for(const glass of cabins)glass.emissive.setHex(night?0xffb766:0)

 const ids=new Set()
 for(const v of ships){
  if(hypot(v.x-x,v.z-z)>6500)continue
  ids.add(v.id)
  let obj=shown.get(v.id)
  if(!obj){
   obj=models[+v.sail].clone()
   if(inland&&v.id.startsWith("S"))obj.scale.setScalar(.4)
   else if(v.length)obj.scale.setScalar(Math.min(9,Math.max(.55,v.length/11)))
   fitLamps(obj,11,v.sail?17:4)
   scene.add(obj);shown.set(v.id,obj)
  }
  obj.position.set(v.x,.09*sin(time*1.5+v.x),v.z)
  obj.rotation.set(.022*sin(time+v.z),-(v.course||0)*rad,v.sail?.112:.02,'YXZ')
  obj.userData.lit=eye?showLamps(obj,night,v.course==null?'unknown':v.sail?'sail':'power',v.course||0,eye):[]
 }
 for(const [id,o] of shown)if(!ids.has(id)){scene.remove(o);shown.delete(id)}
}
const arc='https://services8.arcgis.com/eQokUDmReWyB8og0/ArcGIS/rest/services/Current_Ship_Position/FeatureServer/1/query?'
const area=lakeId==='portage'?[-88.642,47.097,-88.507,47.151]:inland?[lon0-.011,lat0-.008,lon0+.011,lat0+.008]:[-91.8,46.2,-89.6,47.7]
const query=new URLSearchParams({f:'json',where:'1=1',geometry:area.join(','),geometryType:'esriGeometryEnvelope',spatialRel:'esriSpatialRelIntersects',inSR:4326,returnGeometry:'false',outFields:'AIS_MMSI,AIS_TIMESTAMP,AIS_LATITUDE,AIS_LONGITUDE,AIS_COURSE,AIS_SPEED,AIS_NAME,AIS_TYPE,AIS_A,AIS_B'})
export function reports(data){
 const hub=Array.isArray(data)
 if(hub?data[0]?.ERROR:!Array.isArray(data.features))throw Error('Invalid AIS response')
 const result=new Map()
 for(const i of (hub?data[1]:data.features)){
  const a=hub?i:i.attributes
  const lat=a.LATITUDE??a.AIS_LATITUDE,lon=a.LONGITUDE??a.AIS_LONGITUDE
  const id=String(a.MMSI??a.AIS_MMSI??'')
  let timestamp=a.TIME??a.AIS_TIMESTAMP
  if(typeof timestamp==='string')timestamp=Date.parse(timestamp.replace(' ','T').replace(/Z?$/,'Z'))
  else if(timestamp<1e11)timestamp*=1000
  if(!id||!Number.isFinite(timestamp)||timestamp>Date.now()+60000||timestamp<Date.now()-900000||timestamp<=result.get(id)?.timestamp)continue
  if(!(lat>area[1]&&lat<area[3]&&lon>area[0]&&lon<area[2]))continue
  const [x,z]=grid(lat,lon)
  const rawCourse=hub?a.COG:a.AIS_COURSE,rawSpeed=hub?a.SOG:a.AIS_SPEED
  const course=Number.isFinite(rawCourse)&&rawCourse<360?rawCourse:null
  const speed=Number.isFinite(rawSpeed)&&rawSpeed<102?rawSpeed:null
  result.set(id,{id,x,z,timestamp,course,speed,name:(a.NAME||a.AIS_NAME||id).slice(0,32),sail:+(a.TYPE??a.AIS_TYPE)===36,length:hub?a.A+a.B:a.AIS_A+a.AIS_B})
 }
 return [...result.values()]
}
// For tests: the lamps showing on each vessel in the scene, by id.
export const lampsShown=()=>Object.fromEntries([...shown].map(([id,o])=>[id,o.userData.lit||[]]))
export const vesselsDrawn=()=>shown.size
export class Traffic{
 constructor(){this.set('sim')}
 set(mode,url){
  this.cancel?.abort();clear();this.items=[];this.live=[];this.next=0;this.mode=mode;this.url=url
  this.message=mode==='sim'?'Simulated vessels':'Checking AIS…'
 }
 async poll(){
  const cancel=this.cancel=new AbortController()
  this.next=Date.now()+65000
  try{
   let url=arc+query
   if(this.mode==='hub'){
    url=new URL(this.url)
    if(url.protocol!=='https:')throw Error('HTTPS required')
   }
   const res=await fetch(url,{signal:AbortSignal.any([cancel.signal,AbortSignal.timeout(13000)]),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
   if(!res.ok)throw Error('Unavailable')
   const records=reports(await res.json())
   if(cancel.signal.aborted)return
   this.live=records;this.message='AIS'
  }catch{
   if(!cancel.signal.aborted){this.live=[];this.message='AIS unavailable'}
  }
 }
 update(time,opponents=[]){
  if(this.mode==='sim')this.items=simulated.map(track=>track(time)).concat(opponents)
  else{
   if(Date.now()>=this.next)this.poll()
   this.items=this.live.filter(v=>Date.now()-v.timestamp<900000)
  }
  return this.items
 }
}
