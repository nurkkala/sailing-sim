import {passage} from '../sim/circuit.js'
// Remembers settings and the sail in progress across reloads. Storage can be
// missing or throw (private mode, full quota), so every access is guarded and
// anything unreadable is discarded: the app then starts as if nothing was saved.
import {savedReef,savedJib} from '../sim/reef.js'
const root='sailing-sim:v1:'
const sailKey=(lake,boat)=>root+'sail:'+lake+':'+boat
function read(key){
 try{
  const text=localStorage.getItem(key)
  return text===null?null:JSON.parse(text)
 }catch{remove(key);return null}
}
function write(key,text){
 try{localStorage.setItem(key,text);return true}catch{return false}
}
function remove(key){
 try{localStorage.removeItem(key)}catch{}
}
const num=(v,low,high)=>typeof v==='number'&&Number.isFinite(v)&&v>=low&&v<=high
const far=1e6,isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
export function loadSettings(){
 const data=read(root+'settings'),out={}
 if(!isObject(data)){if(data!==null)remove(root+'settings');return out}
 if(typeof data.auto==='boolean')out.auto=data.auto
 if(['hub','public'].includes(data.traffic))out.traffic=data.traffic
 const gauges=data.gauges
 if(isObject(gauges)){
  const {order,hidden}=gauges
  if(Array.isArray(order)&&order.length===4&&['speed','wind','depth','heel'].every(id=>order.includes(id))&&
   Array.isArray(hidden)&&hidden.length<=4&&hidden.every(id=>order.includes(id)))out.gauges={order,hidden}
 }
 if(data.lesson===true)out.lesson=true
 if(data.haptics===true)out.haptics=true
 if(data.cues===true)out.cues=true
 if(isObject(data.wind)){out.wind={};for(const k of Object.keys(data.wind).slice(0,12))if(k.length<24&&num(data.wind[k],0,40))out.wind[k]=data.wind[k]}
 if(data.capsize===true)out.capsize=true
 if(data.heelAlert===true)out.heelAlert=true
 if(data.lens===true)out.lens=true
 if(num(data.glow,25,100))out.glow=data.glow
 if([1.15,1.3].includes(data.text))out.text=data.text
 // Unit choices are checked against the known ones where they are applied.
 if(isObject(data.units)){out.units={};for(const k of ['depth','distance','temperature','pressure'])if(typeof data.units[k]==='string'&&data.units[k].length<12)out.units[k]=data.units[k]}
 // Alarm depth in feet for each lake, since a setting that suits Superior would sound all day on a pond.
 if(isObject(data.alarm)){
  const alarm={}
  for(const k of Object.keys(data.alarm).slice(0,12))if(k.length<24&&num(data.alarm[k],0,99))alarm[k]=data.alarm[k]
  out.alarm=alarm
 }
 if(data.slow===true)out.slow=true
 for(const k of ['rate','weather','clock','palette','graphics'])if(typeof data[k]==='string'&&data[k].length<24)out[k]=data[k]
 return out
}
// The captain's logbook of finished sails. Its entries are checked by the caller.
export function loadPassages(){return read(root+'log')}
export function savePassages(list){return write(root+'log',JSON.stringify(list))}
// Saved routes by lake. Checked by the caller.
export function loadRoutes(){return read(root+'routes')}
export function saveRoutes(book){return write(root+'routes',JSON.stringify(book))}
export function saveSettings(settings){
 return write(root+'settings',JSON.stringify(settings))
}
// The track is stored as decimetre steps from point to point, a third the size of coordinate pairs.
function pack(track,stride){
 const out=[]
 let u=0,v=0
 for(let i=(track.length-1)%stride;i<track.length;i+=stride){
  const p=Math.round(track[i][0]*10),q=Math.round(track[i][1]*10)
  out.push(p-u,q-v);u=p;v=q
 }
 return out
}
function unpack(steps){
 if(!Array.isArray(steps)||steps.length<2||steps.length>12000||steps.length%2)return null
 const out=[]
 let u=0,v=0
 for(let i=0;i<steps.length;i+=2){
  u+=steps[i];v+=steps[i+1]
  if(!Number.isInteger(u)||!Number.isInteger(v)||Math.abs(u)>far*10||Math.abs(v)>far*10)return null
  out.push([u/10,v/10])
 }
 return out
}
// Safari signals a home-screen launch through navigator.standalone.
const installed=()=>globalThis.navigator?.standalone||globalThis.matchMedia?.('(display-mode: standalone)').matches
const homeKey=()=>root+'home:'+new URL('./',location.href).pathname
export function homeSail(){
 if(!installed())return null
 const last=read(homeKey())
 if(typeof last?.lake==='string'&&typeof last.boat==='string'&&loadSail(last.lake,last.boat))return last
 return null
}
export function saveSail(lake,boat,sail){
 const {track,...rest}=sail
 // Halve the track's detail until the record is comfortably small.
 for(let stride=1;stride<64;stride*=2){
  const text=JSON.stringify({...rest,track:pack(track,stride)})
  if(text.length<150000){
   if(!write(sailKey(lake,boat),text))return false
   return !installed()||write(homeKey(),JSON.stringify({lake,boat}))
  }
 }
}
export function clearSail(lake,boat){
 remove(sailKey(lake,boat))
}
function valid(d){
 if(!isObject(d))return null
 const point=(u,v)=>num(u,-far,far)&&num(v,-far,far)
 if(!point(d.x,d.z)||!num(d.a,0,360)||!num(d.speed,-10,40)||!num(d.simTime,0,1e9)||!num(d.epoch,0,1e14))return null
 if(!Number.isInteger(d.locationId)||d.locationId<0||d.locationId>99)return null
 if(!Array.isArray(d.trims)||d.trims.length!==3||!d.trims.every(v=>num(v,0,90)))return null
 if(!Array.isArray(d.waypoints)||d.waypoints.length>500)return null
 if(!d.waypoints.every(p=>Array.isArray(p)&&p.length===3&&point(p[0],p[1])&&Number.isInteger(p[2])&&p[2]>0&&p[2]<1e6))return null
 const track=unpack(d.track)
 if(!track)return null
 let fix=null
 if(d.fix!=null){
  if(!isObject(d.fix)||!point(d.fix.x,d.fix.z)||!num(d.fix.az,-360,360)||!num(d.fix.brg,-360,360))return null
  fix={x:d.fix.x,z:d.fix.z,az:d.fix.az,brg:d.fix.brg}
 }
 const m=d.mooring
 let mooring=null
 if(m?.dock===true)mooring={dock:true}
 else if(m&&point(m.x,m.z)&&num(m.rode,1,2000)&&num(m.radius,0,m.rode))mooring={x:m.x,z:m.z,rode:m.rode,radius:m.radius}
 return {kite:d.kite,circuit:isObject(d.circuit)?passage(d.circuit):null,capsized:[-1,1].includes(d.capsized)?d.capsized:0,mooring,reef:savedReef(d.reef),jibArea:savedJib(d.jibArea),x:d.x,z:d.z,a:d.a,speed:d.speed,simTime:d.simTime,epoch:d.epoch,locationId:d.locationId,
  strength:num(d.strength,0,40)?d.strength:undefined,
  direction:num(d.direction,0,359)?d.direction:undefined,
  trims:d.trims.slice(),waypoints:d.waypoints.map(p=>p.slice()),track,fix,
  weather:typeof d.weather==='string'&&d.weather.length<60?d.weather:undefined,
  totals:isObject(d.totals)?d.totals:null,
  leg:Array.isArray(d.leg)&&d.leg.length===2&&point(d.leg[0],d.leg[1])?d.leg.slice():null,
  // Sails are up and the motor off in a record saved before these were kept.
  raised:Array.isArray(d.raised)&&d.raised.length===3&&d.raised.every(v=>typeof v==='boolean')?d.raised.slice():[true,true,true],motor:d.motor===true,
  // A record from when the motor was only on or off ran it flat out.
  throttle:num(d.throttle,-1,1)?d.throttle:d.motor===true?1:0}
}
export function loadSail(lake,boat){
 const data=read(sailKey(lake,boat))
 let sail=null
 try{sail=valid(data)}catch{}
 if(!sail&&data!==null)remove(sailKey(lake,boat))
 return sail
}
