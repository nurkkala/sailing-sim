import {sailPlan} from './ui/sail-plan.js'
import {lakeConditions,windField,dropAnchor,dockNear,swing,hullResponse} from './world/lake-effects.js'
import {soundscape} from './audio/soundscape.js'
import {thunderQueue,halyards,sheets} from './audio/acoustics.js'
import {depthAlarm} from './sim/depth-alarm.js'
import {lookout,describe} from './sim/collision.js'
import {display as unit,setUnits,choices,clean as cleanUnits} from './sim/units.js'
import {showWaypoint} from './sim/waypoint.js'
import {shore,plotShore} from './world/shoreline.js'
import {harborNight,plotHarbor,plotBasin,walkable,town} from './places/harbor.js'
import * as bayfield from './places/bayfield.js'
import {downtown} from './world/skyline.js'
import {params,waters,fleet,lakeId,lake,inland,vesselId,vessel,small,feetWarning} from './places/voyage.js'
import {bindChartInput} from './ui/chart-input.js'
import {loadSettings,saveSettings,loadSail,saveSail,clearSail,loadPassages,savePassages,loadRoutes,saveRoutes} from './ui/logbook.js'
import {tally,entry,entries,duration} from './sim/passages.js'
import {lesson} from './sim/lesson.js'
import {polars,targetSpeed,lookup} from './sim/polar.js'
import {droplets,strength} from './world/lens.js'
import {starts,segments,land,landAreas,lakeWater,shoals,lights,gap,inBounds,bounds,onLand} from './places/geography.js'
import {sound,points} from './places/sounder.js'
import {obstructed} from './sim/obstacles.js'
import {steer,sail,apparentWind} from './sim/sailing.js'
import {legProgress,groundTrack,nearestMark,removeMark,moveMark,routeLimit,routeBook,routeName,keepRoute,renameRoute,dropRoute} from './sim/route.js'
import {landing,stride,whereabouts,eye as eyeHeight} from './places/ashore.js'
import '@fontsource-variable/inter'
import * as T from 'three'
import {scene,cam,water,seaMotion,environment,soar,updateLand,reflectEvery,PI,rad,sin,cos,abs} from './world/world.js'
import {levels,lower,frameWatch} from './sim/quality.js'
import {boat,rig,wheel} from './boats/yacht.js'
import {setCrew} from './boats/hobie.js'
import {side as hullOffset} from './boats/hobie-plan.js'
import {createIcons,VolumeX,Volume2,Camera,Settings,Pause,Maximize2,Sailboat,Gauge,Wind,Waves,X,Radar,ChevronDown,Binoculars,Thermometer,Droplets,Clock,Fan} from 'lucide'
const $=id=>document.getElementById(id)
if(!$("scene").getContext("webgl2",{antialias:true,powerPreference:"high-performance"})){$("loading").textContent="To sail, open in a browser with WebGL 2 and hardware acceleration enabled."}
const renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'high-performance'})
// The most device pixels drawn for each CSS pixel. The graphics quality setting moves it.
let pixelCap=1.6
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=sight?60/magnification:walker?(cam.aspect<.7?78:66):view===1?(cam.aspect<.7?75:68):cam.aspect<.9?61:49
 cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(pixelCap,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),wrap=a=>((a%360)+360)%360
let x,z,a,speed,heel,t,view,yaw,elev,zoom,turn,wind,relative,notice,depth
const city=lakeId==='harriet',skylineStart=city&&params.get('view')==='skyline'
let keys={},panel=$('panel'),rudder=0,helm=null,locationId=skylineStart?1:0
const trims=[38,27,22],angles=[0,0,0],loose=[0,0,0],sailKeys=['ws','rf','tg']
const power=[0,0,0]
const ideal=[38,27,22]
// Each sail is raised or doused on its own. hoist follows as the sail goes up or comes down.
const raised=[true,true,true],hoist=[1,1,1]
let reef=0,jibArea=1,heelTime=0
const plan=sailPlan(vesselId,vessel.name,raised,()=>show('sailPlan'),()=>panel.close(),()=>{
 aimed=-Infinity
 saveLog(true)
})
const storm=thunderQueue(),rigging=halyards()
// Sheets hiss as they run. Only the cutter has winches to click.
const sheetWatch=sheets(vessel.drive.map(()=>!small))
let sheetAt=0
const shoal=depthAlarm()
// Totals for the sail in progress and the kept entries for finished ones.
let voyageLog=tally(),passages=entries(loadPassages())
// The guided first sail, and whether it has been offered on this device.
const tutor=lesson()
// Bayfield's harbor is the Apostles' port. piers: where a boat can lie alongside, on whichever water this is.
const port=inland?null:bayfield,piers=shore?.docks||port?.docks||null
// Someone walking ashore: where they stand and face, or null while everyone is aboard. feet: the walking keys held.
let walker=null,walkSeconds=0
const feet={a:0,d:0,w:0,s:0}
const hazards=port?.hazards||piers,clearance=small?5:12
const clearOfObstacles=(u,v)=>!obstructed(hazards,clearance,u,v)
// The catamaran's crew: 0 sitting in on the trampoline, .5 hiked on the windward hull, 1 out on the trapeze.
const crewPlaces=[[0,'In'],[.5,'Hiked'],[1,'Trapeze']]
let crewPlace=1
// A hook for the tests: ?warp=8 runs the simulation clock eight times faster, so a test need not wait in real time
// for a boat to stop or a vessel to pass. Rendering, input and on-screen timers are unaffected.
const warp=clamp(+params.get('warp')||1,1,20)
// Going ashore is unfinished, so it stays out of sight unless the address asks for it with ?ashore=1.
const ashoreOn=params.get('ashore')==='1'
// Graphics quality in force, and the watch that lowers it when frames run slow.
let quality=levels.balanced,qualityName='balanced',frameMs=0
const slowFrames=frameWatch()
const calm=matchMedia('(prefers-reduced-motion: reduce)')
// Raindrops on the camera lens.
const rain=droplets()
let lessonSeen=false,lessonAt=0
// Close approaches: inside 25 m within a minute and a half on the small lakes, a cable within five minutes on Superior.
// A longer look ahead would hold the status line, and the trim advice it carries, for most of a crossing.
const watchOut=lookout(inland?25:185,inland?90:300)
let alarmFeet=feetWarning,pipped=0
let hush=()=>{}   // set once sound is switched on
// The motor is off, or running at one of these orders. It starts in neutral.
const orders=[[-1,'Full astern'],[-.5,'Slow astern'],[0,'Neutral'],[1/3,'Slow ahead'],[2/3,'Half ahead'],[1,'Full ahead']],neutral=2
let motor=false,order=neutral
const maxTrim=[87,76,67]
import {Weather,scenarios,getCurrentWeather} from './world/weather.js'
import {bearing,degrees,skyAt,ll} from './world/sky.js'
import {Traffic,drawTraffic} from './world/traffic.js'
import {fitLamps,showLamps} from './world/lamps.js'
import {lit as lampsLit} from './world/lights.js'
import {radar,toggleRadar,resetTargets} from './ui/radar.js'
const traffic=new Traffic()
const sailsCount=vessel.drive.length
const boatLabel=boat=>boat.model?boat.name+' · '+boat.model:boat.name
document.title=lake.name+' · '+vessel.name+' · Sailing Sim'
$('lakeTitle').textContent=lake.name
$('vesselTitle').textContent=vessel.name
$('pauseName').textContent=lake.name+' · '+vessel.name
$('boatName').textContent=boatLabel(vessel)
if(inland){
 $('chartNote').textContent=lake.note
 $('sounder').title=lake.note
 if(shore){
  const link=document.createElement('a')
  link.textContent='Map sources'
  link.href='https://github.com/nurkkala/sailing-sim/blob/main/CHARTS.md#'+(city?'lake-harriet-shore':'dowling-lake-shore')
  link.target='_blank';link.rel='noopener';link.style.color='#9ee9f8'
  $('chartNote').append(' ',link,'.')
 }
}
if(small){
 $('steerHelp').textContent='Drag the tiller on the boat or on the round dial. Push left to turn the bow right. Release to center. Steering reverses when backing up.'
 $('dial').title='Drag tiller opposite the desired turn'
 $('dial').setAttribute('aria-label',$('dial').title)
 $('stay').closest('.control').hidden=true
 $('jib').closest('.control').hidden=sailsCount<2
 for(const el of document.querySelectorAll('[data-sail]'))el.hidden=+el.dataset.sail>=sailsCount
}
for(const [id,place] of Object.entries(waters))$('water').add(new Option(place.name+' · '+place.region,id))
for(const [id,boat] of Object.entries(fleet))$('vessel').add(new Option(boatLabel(boat),id))
let choseBoat=false
function updateLaunch(){
 $('boatInfo').textContent=fleet[$('vessel').value].description
}
$('water').onchange=()=>{
 if(!choseBoat)$('vessel').value=waters[$('water').value].defaultBoat
 updateLaunch()
}
$('vessel').onchange=()=>{choseBoat=true;updateLaunch()}
$('launch').onclick=()=>{
 const url=new URL(location.href)
 url.search=new URLSearchParams({lake:$('water').value,boat:$('vessel').value})
 if($('scenario').value!=='showers')url.searchParams.set('weather',$('scenario').value)
 if(traffic.mode!=='sim')url.searchParams.set('traffic',traffic.mode)
 const water=$('water').value,boatId=$('vessel').value
 const same=water===lakeId&&boatId===vesselId
 // Only the destination slot is replaced. Keep a different current sail resumable.
 if(same&&!showcase){
  if(!logSail())return
 }else{
  const prior=loadSail(water,boatId)
  if(prior&&!recordTrip(tally(prior.totals),water,boatId,prior.weather||'Weather unknown'))return
 }
 clearSail(water,boatId)
 leaving=same
 if(url.href===location.href)location.reload()
 else location.assign(url.href)
}
$('direction').value=starts[locationId][4]
$('strength').value=lake.wind

const conditions=lakeConditions(windField(segments,shore?.trees,shore?.terrain.verts))
let resetWake=true,resetSea=true,mooring=null,hardContact=0
$('reduced').checked=matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches
let wx,sky,epoch,simTime=0,liveStatus='',lastRequest=0,fetching=false,abort,weatherFailed=false
let sight=false,magnification=7,sightYaw=0,sightAlt=0,fix=null
let zoomLevel=0,panX=0,panZ=0
const maxZoom=inland?4:8
let moving=false,movePoint=null,moveIndex=-1
// The waypoint selected on the chart, whether it is being moved, and where to: [u,v,allowed].
let picked=-1,shifting=false,shiftTo=null
// Routes kept by lake, and one of them being looked at before it replaces the working route.
let saved=routeBook(loadRoutes()),offered=null
let waypoints=[],track=[],chartTransform,underway=false,plotWarningUntil=0
// legFrom is where the leg to the next waypoint began: the last mark passed, or the boat when the leg was set.
let legFrom=null,progress=null
const overGround=groundTrack()
let savedClock
const clockFormat=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'America/Chicago'})
function localTime(timestamp){return clockFormat.format(timestamp)}
function lakeEpoch(){
 const t=Date.parse(($('dateTime').value||'2026-07-18T15:00')+'Z')
 const hours=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hourCycle:'h23',hour:'2-digit'})
 // Use a Central-time estimate first to account for daylight saving transitions.
 const offset=(new Date(t+18000000).getUTCHours()-Number(hours.format(t+18000000))+24)%24
 return t+offset*3600000
}
function dateNow(){
 return $('clockMode').value==='now'?Date.now():epoch+simTime*1000
}
// Beaufort forces by their lower bound in knots, with a typical speed for each.
const forces=[['Calm',0,0],['Light air',1,2],['Light breeze',4,5],['Gentle breeze',7,9],['Moderate breeze',11,13],['Fresh breeze',17,19],['Strong breeze',22,25],['Near gale',28,31],['Gale',34,37]]
const beaufort=knots=>forces.findLastIndex(([,low])=>knots>=low)
forces.forEach(([name],i)=>$('beaufort').add(new Option('Force '+i+' · '+name,i)))
$('beaufort').onchange=()=>{$('strength').value=forces[$('beaufort').value][2];$('strength').dispatchEvent(new Event('input'));$('beaufort').blur()}
for(const el of [$('scenario'),$('wxSetting')]){
 for(const [key,title] of Object.entries({...scenarios,live:'Current weather'}))el.add(new Option(title,key))
 el.onchange=()=>{setWeather(el.value);el.blur()}
}
async function refreshWeather(){
 fetching=true;lastRequest=Date.now()
 const token=abort=new AbortController()
 if(!wx.observed)liveStatus='Loading Open-Meteo…'
 try{
  const data=await getCurrentWeather(x,z,AbortSignal.any([token.signal,AbortSignal.timeout(14000)]))
  if(token.signal.aborted)return
  wx=data;weatherFailed=false
  liveStatus=localTime(wx.observed)+' CT'
 }catch{
  if(token.signal.aborted)return
  weatherFailed=true
  liveStatus=wx.observed?'Last data · '+localTime(wx.observed)+' CT':'Weather unavailable · holding previous conditions'
 }finally{if(!token.signal.aborted)fetching=false}
}
function setWeather(mode){
 abort?.abort();fetching=false;weatherFailed=false
 const live=mode==='live'
 $('wxSetting').value=$('scenario').value=mode
 $('strength').disabled=$('direction').disabled=$('beaufort').disabled=live
 $('wxNote').textContent=live?'Current estimates from Open-Meteo at your boat. Radar uses IEM NEXRAD. Wind controls are disabled.':'Base wind varies with gusts, squalls and passing rain.'
 if(live){
  savedClock??=$('clockMode').value
  $('clockMode').value='now';$('dateTime').disabled=true;updateSky()
  if(!wx)wx=new Weather('clear',x,z,7,13)
  refreshWeather()
 }else{
  if(savedClock){
   $('clockMode').value=savedClock;savedClock=null
   $('dateTime').disabled=$('clockMode').value==='now';updateSky()
  }
  wx=new Weather(mode,x,z,+$('direction').value,+$('strength').value)
 }
}
function setTraffic(mode){
 resetTargets()
 $('feedRow').hidden=mode!=='hub'
 traffic.set(mode,$('feed').value)
 traffic.update(simTime)
}
$('traffic').onchange=()=>{setTraffic($('traffic').value);$('traffic').blur()}
$('connect').onclick=()=>setTraffic('hub')
$('dateTime').onchange=()=>{epoch=lakeEpoch()-simTime*1000;updateSky()}
$('clockMode').onchange=()=>{savedClock=null;$('dateTime').disabled=$('clockMode').value==='now';$('dateTime').onchange()}
function updateSky(){
 sky=skyAt(dateNow(),x,z)
 nightMode()
 const angle=obj=>bearing(obj.bearing)+' · '+Math.round(obj.alt)+'° alt'
 $('ephemeris').textContent='Sun '+angle(sky.sun)+'  /  Moon '+angle(sky.moon)+' · '+Math.round(100*sky.phase)+'% lit'
}
function binoculars(on){
 sight=on
 document.body.classList.toggle('sighting',on)
 $('optics').hidden=!on;boat.visible=!on
 if(on){sightYaw=walker?walker.a:a;sightAlt=0;toggleRadar(false)}
 resize()
}
$('binoculars').onclick=()=>binoculars(true)
$('exitSight').onclick=()=>binoculars(false)
$('magnify').onclick=()=>{
 magnification=magnification===7?12:magnification===12?3:7
 $('magnify').textContent=magnification+'×';resize()
}
$('fix').onclick=()=>{
 fix={x,z,az:sightYaw,brg:degrees(sightYaw+sky.gridAngle)}
 $('marked').textContent='Marked '+bearing(fix.brg)+' T on chart'
}
for(const k of ['sun','moon'])$(k+'Sight').onclick=()=>{
 sightYaw=sky[k].bearing-sky.gridAngle;sightAlt=sky[k].alt
}
function instruments(){
 const now=dateNow(),live=$('scenario').value==='live'
 if(live&&!fetching&&(Date.now()-lastRequest>(weatherFailed?60000:600000)||(!weatherFailed&&Date.now()-lastRequest>60000&&Math.hypot(wx.x-x,wx.z-z)>4000)))refreshWeather()
 $('temp').textContent=unit.temperature(wx.temperature-(wx.observed?0:5*(1-sky.day)))
 $('rh').textContent=Math.round(wx.humidity)+'% RH'
 $('pressure').textContent=unit.pressure(wx.pressure)
 $('clock').textContent=localTime(now)
 $('condition').textContent=(live?(weatherFailed?'Offline · ':wx.observed?'Current · ':'Loading · '):'')+wx.condition+(traffic.mode!=='sim'?' · AIS':'')
 if(sight){
  $('bearing').textContent=bearing(sightYaw+sky.gridAngle)+' T'
  for(const body of ['sun','moon']){
   const obj=sky[body]
   $(body+'Sight').textContent=(body==='sun'?'Sun ':'Moon ')+bearing(obj.bearing)+' / '+Math.round(obj.alt)+'°'
   $(body+'Sight').disabled=obj.alt<0
  }
  $('skyTime').textContent=localTime(now)+' CT · Moon '+Math.round(100*sky.phase)+'% lit · Drag to scan'
 }
 radar(wx,traffic,x,z,a,t,liveStatus)
}

function initialYaw(){
 // Show the Sunfish from the windward side with the full hull in view.
 if(vesselId==='sunfish')return relative<0?-1.38:1.38
 if(!shore||locationId!==0)return .535
 return city?2.06:1.74
}
const weatherLabel=()=>$('scenario').selectedOptions[0]?.textContent||'Weather'
function storeJournal(next){
 if(!savePassages(next)){
  alert('Could not update the captain’s log. Check browser storage and try again.')
  return false
 }
 passages=next
 return true
}
function recordTrip(trip,water,boatId,weather){
 if(!trip.worth)return true
 const item=entry(trip.totals,{lake:waters[water].name,boat:fleet[boatId].name,weather,logged:Date.now()})
 return storeJournal([item,...passages.slice(0,199)])
}
function logSail(){
 if(!recordTrip(voyageLog,lakeId,vesselId,weatherLabel()))return false
 voyageLog.reset()
 return true
}
function restart(){
 hail='';hailUntil=0
 rain.clear()
 if(tutor.active||tutor.finished)endLesson()
 mooring=null;hardContact=0;resetWake=resetSea=true
 if(walker){walker=null;document.body.classList.remove('ashore')}
 windEdited=false
 storm.clear();hush()
 shoal.reset()
 const [,east,south,heading]=starts[locationId]
 x=east;z=south;a=heading
 panX=panZ=zoomLevel=0
 epoch=lakeEpoch();simTime=0;track=[[x,z]];waypoints=[];fix=null;$('marked').textContent=''
 legFrom=progress=null;overGround(x,z,0,true)
 setWeather($('scenario').value);updateSky();traffic.update(simTime)
 t=turn=rudder=0;helm=null;speed=small?3.2:6.3;heel=10;wind=+$('strength').value
 relative=wrap(+$('direction').value-a+180)-180
 view=0;yaw=initialYaw();elev=vesselId==='sunfish'?.32:.256;zoom=vessel.zoom;notice='';depth=sound(x,z)
 document.body.classList.remove('cockpit');resize()
 trims.splice(0,3,38,27,22)
 for(let i=0;i<sailsCount;i++)angles[i]=-Math.sign(relative)*trims[i]
 raised.fill(true);hoist.fill(1);setMotor(false)
 reef=heelTime=0;jibArea=1;plan.restore()
}
function setMotor(on,to=neutral){
 if(on&&mooring)return
 motor=on;order=on?clamp(to,0,orders.length-1):neutral
 $('motor').setAttribute('aria-pressed',on)
 $('motor').title=(on?'Stop':'Start')+' the motor'
 $('engine').hidden=!on
 document.body.classList.toggle('motoring',on)
 $('throttle').textContent=orders[order][1]
 $('engine').classList.toggle('astern',order<neutral)
 for(const el of document.querySelectorAll('[data-throttle]'))el.disabled=order===(+el.dataset.throttle<0?0:orders.length-1)
}
$('motor').onclick=()=>setMotor(!motor)
// Ahead and Astern each move the throttle one order, starting the motor if it is off.
for(const el of document.querySelectorAll('[data-throttle]'))el.onclick=()=>setMotor(true,order+ +el.dataset.throttle)
function setSail(i,up){
 if(i>=sailsCount)return
 raised[i]=up
 plan.sync();aimed=-Infinity;saveLog(true)
}
for(const el of document.querySelectorAll('.hoist')){
 const i=+el.dataset.hoist
 plan.bind(el,i)
 el.onclick=()=>setSail(i,!raised[i])
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.click()}}
}
// Stored settings are applied only where a value exists, so the page's own defaults hold on a first visit.
const stored=loadSettings(),showcase=['shore','skyline'].includes(params.get('view'))
// The wind strength last chosen on each lake. It outlives restarts and a change of boat, which a saved sail does not.
const winds={...stored.wind}
if(lakeId in winds)$('strength').value=winds[lakeId]
const offers=(el,value)=>Array.from(el.options).some(o=>o.value===value)
for(const [k,id] of [['rate','rate'],['weather','scenario'],['clock','clockMode'],['palette','palette'],['graphics','graphics']])if(!offers($(id),stored[k]))delete stored[k]
if('auto' in stored)$('auto').checked=stored.auto
// Inland lakes drop the faster passage speeds further down.
if(stored.rate)$('rate').value=inland&&+stored.rate>5?'5':stored.rate
if(stored.weather)$('scenario').value=stored.weather
if(stored.palette)$('palette').value=stored.palette
// Off unless she has asked for them.
$('heelAlert').checked=!!stored.heelAlert
$('heelAlert').onchange=()=>saveLog()
if(stored.lens===true)$('lensDrops').checked=true
// Graphics quality. Automatic starts at Balanced, or at Low on a device that needed it before.
if(stored.graphics)$('graphics').value=stored.graphics
let neededLow=!!stored.slow
function setQuality(name){
 qualityName=name;quality=levels[name]
 pixelCap=quality.ratio;resize()
 reflectEvery(quality.mirror)
 scene.traverse(o=>{const f=o.userData.forest;if(f)o.geometry.setDrawRange(0,quality.trees<1?f.half:f.all)})
 slowFrames.reset()
}
const chosenQuality=()=>$('graphics').value==='auto'?(neededLow?'low':'balanced'):$('graphics').value
function frameNote(){
 const auto=$('graphics').value==='auto'
 $('frameNote').textContent=(auto?'Now '+levels[qualityName].label+(neededLow?', lowered to keep sailing smooth':'')+'. ':'')+(frameMs?'About '+Math.round(frameMs)+' ms a frame, '+Math.round(1000/frameMs)+' a second.':'')
}
$('graphics').onchange=()=>{if($('graphics').value!=='auto')neededLow=false;setQuality(chosenQuality());frameNote();saveLog()}
// Dashes and stripes that mark port from starboard and low power without relying on colour. Off unless asked for.
if(stored.cues)$('cues').checked=true
const cues=()=>document.body.classList.toggle('cues',$('cues').checked)
cues()
$('cues').onchange=()=>{cues();saveLog()}
// Text size for panels and notices.
if(stored.text)$('textSize').value=stored.text
const textSize=()=>document.body.style.setProperty('--text',$('textSize').value)
textSize()
$('textSize').onchange=()=>{textSize();saveLog();chart(true)}
$('lensDrops').onchange=()=>saveLog()
// Shallow alarm depth, kept per lake. The default suits the lake and boat.
if(stored.alarm&&lakeId in stored.alarm)alarmFeet=stored.alarm[lakeId]
// Units for the readouts. The alarm list and the fixed text that names a unit follow the choice.
const unitChoice=cleanUnits(stored.units),alarms={...stored.alarm}
setUnits(unitChoice)
function alarmNote(){
 const draft=unit.depth(vessel.draft)+' '+unit.depthUnit
 $('alarmNote').textContent=alarmFeet?'Draft '+draft+' · Sounds with '+unit.depth(Math.max(0,alarmFeet*.3048-vessel.draft))+' '+unit.depthUnit+' under the keel. Tap the depth readout to silence it.':'Draft '+draft+' · No warning before grounding.'
}
function applyUnits(){
 setUnits(unitChoice)
 // The alarm keeps its depth and moves to the nearest one on offer in the new unit.
 const offered=[[0,'Off'],...unit.alarms().map(([m,label])=>[Math.round(m/.3048*100)/100,label])]
 $('alarmDepth').replaceChildren(...offered.map(([feet,label])=>new Option(label,feet)))
 if(alarmFeet)alarmFeet=offered.slice(1).reduce((best,o)=>abs(o[0]-alarmFeet)<abs(best[0]-alarmFeet)?o:best)[0]
 $('alarmDepth').value=alarmFeet
 alarmNote()
 for(const id of ['speedUnit','windUnit'])$(id).textContent=unit.speedUnit
 $('depthUnit').textContent=unit.depthUnit
 // km/h and mph are wider than kn, so their labels shrink to keep the numbers clear of each other on a phone.
 document.querySelector('.readouts').classList.toggle('long',unit.speedUnit.length>2)
 $('guideSlow').textContent=slowest()
 $('guideDepth').textContent=unit.depthUnit==='ft'?'feet':'metres'
}
// One knot, the speed for anchoring and docking, in the chosen unit.
const slowest=()=>unit.speed(1,unit.speedUnit==='kn'?0:1)+' '+unit.speedUnit
for(const [k,id] of [['depth','unitDepth'],['distance','unitDistance'],['temperature','unitTemperature'],['pressure','unitPressure']]){
 for(const [value,label] of choices[k])$(id).add(new Option(label,value))
 $(id).value=unitChoice[k]
 $(id).onchange=()=>{unitChoice[k]=$(id).value;applyUnits();if(lakeId in alarms)alarms[lakeId]=alarmFeet;shoal.reset();saveLog();updateUI()}
}
applyUnits()
$('alarmDepth').onchange=()=>{alarmFeet=alarms[lakeId]=+$('alarmDepth').value;shoal.reset();alarmNote();saveLog()}
$('chartSilence').onclick=$('sounder').onclick=()=>shoal.acknowledge()
$('sounder').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();shoal.acknowledge()}}
if(stored.glow)$('glow').value=stored.glow
// Night colours for the instruments, by choice or once the sun is well down.
function nightMode(){
 const mode=$('palette').value,on=mode==='night'||mode==='auto'&&sky.day<.1
 if(document.body.classList.contains('night')!==on)document.body.classList.toggle('night',on)
 const glow=$('glow').value
 if(nightMode.glow!==glow){
  nightMode.glow=glow
  document.body.style.setProperty('--glow',glow/100)
  $('glowRow').firstElementChild.textContent=glow+'%'
 }
}
for(const [id,event] of [['palette','change'],['glow','input']])$(id).addEventListener(event,()=>{nightMode();saveLog()})
if(stored.clock){$('clockMode').value=stored.clock;$('dateTime').disabled=stored.clock==='now'}
if(Array.from($('scenario').options).some(o=>o.value===params.get('weather')))$('scenario').value=params.get('weather')
const loaded={auto:$('auto').checked,rate:$('rate').value,weather:$('scenario').value,clock:$('clockMode').value,palette:$('palette').value,glow:+$('glow').value,graphics:$('graphics').value}
let storageWarning=false,hail='',hailUntil=0,lastSave=0,leaving=false,windEdited=false
function saveLog(force=false){
 // Controls are read here because manual trim unticks the checkbox without a change event.
 // A value left as loaded keeps what was stored: a link's weather or an inland
 // speed limit must not replace the player's own choice, nor a default be pinned.
 const now={auto:$('auto').checked,rate:$('rate').value,weather:$('scenario').value,clock:savedClock||$('clockMode').value,palette:$('palette').value,glow:+$('glow').value,graphics:$('graphics').value},settings={}
 if(Object.keys(choices).some(k=>unitChoice[k]!==choices[k][0][0]))settings.units={...unitChoice}
 for(const k in now){
  const value=now[k]===loaded[k]?stored[k]:now[k]
  if(value!==undefined)settings[k]=value
 }
 if(Object.keys(alarms).length)settings.alarm=alarms
 if(lessonSeen)settings.lesson=true
 if($('cues').checked)settings.cues=true
 if(neededLow)settings.slow=true
 if(Object.keys(winds).length)settings.wind=winds
 if($('heelAlert').checked)settings.heelAlert=true
 if($('lensDrops').checked)settings.lens=true
 if($('textSize').value!=='1')settings.text=+$('textSize').value
 const preferencesSaved=saveSettings(settings)
 // Preserve deliberate wind changes even before the first five seconds.
 if(showcase||leaving||(force!==true&&simTime<5&&!waypoints.length&&!fix&&!windEdited&&!mooring))return
 const storedTrip=saveSail(lakeId,vesselId,{weather:weatherLabel(),reef:plan.level,jibArea:plan.jib,x,z,a,speed,simTime,epoch,locationId,trims,waypoints,track,totals:voyageLog.totals,fix,leg:legFrom,raised,motor,mooring,strength:+$('strength').value,direction:+$('direction').value,throttle:orders[order][0]})
 if((!preferencesSaved||!storedTrip)&&!storageWarning)say('Could not save progress · Check browser storage')
 storageWarning=!preferencesSaved||!storedTrip
}
function resume(log){
 if(!log)return
 if(!starts[log.locationId]||!inBounds(log.x,log.z)||onLand(log.x,log.z)||sound(log.x,log.z)===null){clearSail(lakeId,vesselId);return}
 locationId=log.locationId
 $('direction').value=log.direction??starts[locationId][4]
 $('strength').value=winds[lakeId]??log.strength??lake.wind
 ;({x,z,a,speed,simTime,epoch,track,fix}=log)
 voyageLog=tally(log.totals)
 waypoints=log.waypoints.filter(([u,v])=>inBounds(u,v)&&!onLand(u,v))
 // The saved leg start only fits if the route survived whole.
 legFrom=waypoints.length===log.waypoints.length?log.leg:null;overGround(x,z,simTime,true)
 for(let i=0;i<3;i++){trims[i]=clamp(log.trims[i],4,maxTrim[i]);raised[i]=log.raised[i];hoist[i]=+raised[i]}
 plan.restore(log);reef=plan.level;jibArea=plan.jib
 if(log.mooring){
  const m=log.mooring
  if(m.dock?dockNear(piers,x,z,a,small)?.alongside:inBounds(m.x,m.z)&&!onLand(m.x,m.z)&&Math.hypot(m.x-x,m.z-z)<=m.radius+.01)mooring=m
 }
 // The saved throttle is matched to the nearest order.
 setMotor(log.motor,orders.reduce((best,[value],i)=>abs(value-log.throttle)<abs(orders[best][0]-log.throttle)?i:best,neutral))
 relative=wrap(+$('direction').value-a+180)-180
 for(let i=0;i<sailsCount;i++)angles[i]=-Math.sign(relative)*trims[i]*hoist[i]
 depth=sound(x,z);yaw=initialYaw()
 if(fix)$('marked').textContent='Marked '+bearing(fix.brg)+' T on chart'
 // Weather is rebuilt around the boat's restored position.
 setWeather($('scenario').value);updateSky();traffic.update(simTime)
 hail='Resumed your last sail'
}
// A notice that holds for a few seconds over the status line.
let hailFrames=0
function say(text){hail=text;hailUntil=0}
function logbook(now){
 // Resume may briefly replace trim advice, but warnings always take priority.
 const free=!$('status').classList.contains('alert')&&(notice===''||hail.startsWith('Resumed'))
 if(!free&&hail.startsWith('Resumed'))hail=''
 if(hail&&(hailUntil||free)){
  // The notice holds for a few seconds over the status the simulation writes each frame.
  // Four seconds, and at least a dozen frames, so a slow device still gets to show it.
  if(!hailUntil){hailUntil=now+4000;hailFrames=0}
  const showing=now<hailUntil||hailFrames<12
  if(showing&&free){$('status').textContent=hail;hailFrames++}
  else if(!showing){hail='';hailUntil=0}
 }
 if(now-lastSave>4000){lastSave=now;saveLog()}
}
addEventListener('pagehide',saveLog)
// A page brought back from the history cache sails on and saves again.
addEventListener('pageshow',()=>leaving=false)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveLog()})
panel.addEventListener('close',saveLog)
if(['hub','public'].includes(params.get('traffic'))){
 $('traffic').value=params.get('traffic')
 setTraffic($('traffic').value)
}
fitLamps(boat,11.6*vessel.size,15.6*vessel.size)
restart()
setQuality(chosenQuality())
if(!showcase)resume(loadSail(lakeId,vesselId))
if(shore&&params.get('view')==='shore')shoreView()
if(skylineStart)skylineView()
function skylineView(){
 if(panel.open)panel.close()
 if(!sight)binoculars(true)
 sightYaw=degrees(Math.atan2(downtown[0]-x,z-downtown[1])/rad)
 sightAlt=1.3
}
$('skylineView').hidden=$('skylineSight').hidden=!city
$('skylineView').onclick=$('skylineSight').onclick=skylineView
const input=k=>keys[k]?1:0
function berth(){
 const pier=dockNear(piers,x,z,a,small)
 const slow=abs(speed)<=1
 if(mooring)return {title:mooring.dock?'Cast off':'Weigh anchor',hint:mooring.dock?'Secured alongside':(notice==='Anchor dragging'?'Dragging · ':'')+mooring.rode+' m of rode',ok:true}
 if(pier)return {title:'Tie up',dock:true,ok:slow&&pier.alongside&&t>=hardContact,
  hint:t<hardContact?'Hard contact · Wait for boat to settle':!slow?'Slow to '+slowest():!pier.alongside?'Align alongside the pier':'Ready alongside'}
 const ok=slow&&depth!==null&&depth>vessel.draft&&clearOfObstacles(x,z)
 return {title:'Drop anchor',ok,hint:!slow?'Slow to '+slowest()+' to anchor':!ok?'Find deeper water clear of docks':dropAnchor(x,z,depth,small).rode+' m of rode'}
}
// Step onto the dock she is tied to, or come back aboard from wherever the walk has led.
function setAshore(on){
 if(on){
  if(!ashoreOn)return
  const spot=port&&mooring?.dock&&landing(port,x,z)
  if(!spot)return
  walker=spot
 }else walker=null
 for(const k of 'adws')feet[k]=0
 document.body.classList.toggle('ashore',!!walker)
 if(sight)binoculars(false)
 else resize()
}
function secure(){
 const b=berth()
 // The lines are cast off from on board.
 if(!b.ok||walker)return
 if(mooring)mooring=null
 else{
  mooring=b.dock?{dock:true}:dropAnchor(x,z,depth,small)
  setMotor(false);speed=turn=rudder=0;helm=null
 }
 notice='';hail='';saveLog(true)
 if(panel.open)chart(true)
}
$('secure').onclick=$('quickSecure').onclick=secure
$('quickAshore').onclick=()=>setAshore(!walker)
function applyMooring(dt){
 speed=turn=rudder=0
 if(mooring.dock){notice='Secured alongside';return}
 const p=swing(mooring,{x,z,a},dt,wind,wx.local.direction,small)
 const d=sound(p.x,p.z)
 const blocked=!inBounds(p.x,p.z)||d===null||d<vessel.draft||gap(p.x,p.z)<(small?4:10)||obstructed(hazards,clearance,x,z,p.x,p.z)
 if(!blocked){x=p.x;z=p.z;a=p.a;depth=d;mooring=p.anchor}
 notice=blocked?'Swing obstructed · Weigh anchor':p.dragging?'Anchor dragging':'At anchor · '+mooring.rode+' m rode'
}
function simulate(dt){
 t+=dt
 const controls={rudder:helm?helm.value:input('d')-input('a'),manual:sailKeys.map(([haul,ease])=>input(ease)-input(haul)),auto:$('auto').checked,rate:+$('rate').value,reef:plan.level,jibArea:plan.jib,raised,engine:motor,throttle:orders[order][0],crew:crewPlaces[crewPlace][0]}
 const env={boat:{drive:vessel.drive,draft:vessel.draft,limit:vessel.limit,motor:vessel.motor,small,maxTrim,balance:!!plan.max,cat:vessel.cat},wind,direction:wx.direction,inland,feetWarning:alarmFeet||feetWarning,gap,sound,inBounds,docks:hazards,open:!!port}
 let s=steer({x,z,a,speed,heel,turn,rudder,depth,trims,angles,loose,power,ideal,hoist,reef,jibArea,notice,relative},controls,env,dt)
 // The weather moves at the passage rate, which depends on the helm just applied.
 simTime+=dt*s.rate
 if($('scenario').value!=='live'||wx.observed)wx.advance(dt*s.rate,x,z,+$('direction').value,+$('strength').value)
 wx.local=conditions(dt*s.rate,x,z,wx.wind,wx.direction,resetSea)
 resetSea=false
 wind=env.wind=wx.local.wind;env.direction=wx.local.direction
 const approachSpeed=abs(speed)
 s=sail(s,controls,env,dt)
 if(controls.auto&&!s.auto)$('auto').checked=false
 if(mooring){applyMooring(dt*s.rate);voyageLog.jump()}
 else{
  if(s.notice.startsWith('Dock')&&approachSpeed>1)hardContact=t+4
  x=s.x;z=s.z;a=s.a;speed=s.speed;turn=s.turn;rudder=s.rudder;depth=s.depth;notice=s.notice
  if(!alarmFeet&&notice.startsWith('Shoal water'))notice=''
  if(t<hardContact)notice='Hard contact · Dock'
  voyageLog.step(dt*s.rate,x,z,speed,wind,dateNow())
 }
 reef=s.reef;jibArea=s.jibArea;heel=s.heel;relative=s.relative
 if(!plan.max||!$('heelAlert').checked||mooring||motor||!raised[0]||plan.level>=plan.max||abs(heel)<17)heelTime=0
 else if(abs(heel)>20)heelTime+=dt
 else if(heelTime<3)heelTime=0
 // Save code and the HUD hold these arrays, so they are filled in place.
 for(let i=0;i<3;i++){trims[i]=s.trims[i];angles[i]=s.angles[i];loose[i]=s.loose[i];power[i]=s.power[i];ideal[i]=s.ideal[i];hoist[i]=s.hoist[i]}
}
function draw(){
 updateSky()
 // Waves lengthen as the sea builds, and a hull much longer than they are barely answers them.
 const wave=seaMotion(t,x,z,a*rad,wx.local.waveFrom,wx.local.waves,wx.local.waveLength,hullResponse(wx.local.waveLength,11.6*vessel.size))
 const apparent=apparentWind(relative,wind,speed)
 const air=vessel.drive.map((_,i)=>[apparent.angle,trims[i]-ideal[i],power[i],apparent.speed])
 const brightness=environment(wx,sky,t,x,z)
 for(const sail of sails)sail.color.setScalar(brightness)
 const night=lampsLit(sky.day,wx.visibility)
 if(port)harborNight(night)
 drawTraffic(traffic.update(simTime),x,z,t,night,cam.position)
 if(wx.strike)storm.strike(t,wx.strike.id,wx.strike.distance)
 if(audio){
  if(enabled)ambience.mix(t,speed,wx.local.waves,Math.max(...loose),x,z,a*rad,wx.visibility)
  // Thunder follows its flash by the time sound takes to cover the distance. Unheard peals are dropped while muted.
  for(const peal of storm.due(t))if(enabled&&!panel.open)ambience.thunder(peal)
  // Slack halyards tap when she is at rest or under bare poles, less once the sails are drawing.
  const tap=rigging(t,wind,heel*rad+wave.roll)
  const slack=Math.max(1-Math.max(...vessel.drive.map((_,i)=>hoist[i])),.3*Math.max(0,1-abs(speed)/3))
  if(tap&&enabled&&slack>.05)ambience.slap({...tap,level:tap.level*slack})
  // Each sheet is heard only while it travels, and a winch only while it grinds one in.
  const lines=sheetWatch(trims.slice(0,sailsCount),t-sheetAt)
  sheetAt=t
  const heard=enabled&&!panel.open
  ambience.sheet(heard?Math.max(...lines.map((line,i)=>line.run*hoist[i])):0)
  if(heard)for(let i=Math.min(3,lines.reduce((n,line,i)=>n+(hoist[i]>.5?line.clicks:0),0));i>0;i--)ambience.click()
  volume.gain.setTargetAtTime(enabled?.15+wind*.012+wx.wet*.21:0,audio.currentTime,.25)
  engine.gain.setTargetAtTime(enabled&&motor?.035+.05*abs(orders[order][0]):0,audio.currentTime,.3)
 }
 // With reduced motion asked for, the sea still moves the boat a little but no longer rocks the view.
 const sway=calm.matches?.2:1
 wave.roll*=sway;wave.pitch*=sway
 let h=a*rad,b=view===3?-yaw:h-yaw,roll=heel*rad+wave.roll
 // A catamaran flying a hull turns about the hull still in the water, so she rises as she heels.
 boat.position.set(x,wave.y+(vessel.cat?hullOffset*abs(sin(heel*rad)):0),z)
 boat.rotation.set(wave.pitch,-h,roll,'YXZ')
 updateLand(x,z);rig(t,angles.map(angle=>angle*rad),loose,rudder,h,hoist,air,reef,jibArea)
 if(walker){
  // Ashore she walks at her own pace whatever the passage rate, and the view is from her own eyes.
  if(!mooring?.dock)setAshore(false)
  else{
   walker=stride(walker,{ahead:feet.w-feet.s,turn:feet.d-feet.a},walkSeconds,walkable)
   notice=whereabouts(port,town.buildings,walker)||'Ashore in Bayfield'
  }
 }
 if(walker){
  cam.position.set(walker.x,walker.y+eyeHeight,walker.z)
  cam.rotation.set(sight?sightAlt*rad:-walker.pitch,-(sight?sightYaw:walker.a)*rad,0,'YXZ')
 }else if(sight){
  cam.position.set(x,(small?1.38:3.35)+boat.position.y,z)
  cam.rotation.set(sightAlt*rad,-sightYaw*rad,0,'YXZ')
 }else if(view===1){
 cam.position.copy(boat.localToWorld(new T.Vector3(...vessel.eye)))
 cam.quaternion.copy(boat.quaternion);cam.rotateY(yaw);cam.rotateX(elev)
 }else{
 cam.position.set(x-sin(b)*zoom*cos(elev),zoom*sin(elev)+.13*vessel.size*sin(t*.8)*sway,z+cos(b)*zoom*cos(elev))
 let offset=view>=2||vesselId==='sunfish'?0:1.35*vessel.size
 cam.lookAt(x-offset*cos(b),view>=2?vessel.size:vessel.focus,z-offset*sin(b))
 if(view===3)cam.rotateX(Math.min(.138,elev*.55))
 }
 // Her own lights for the state she is in, and the cabin ports lit from inside after dark.
 boat.userData.lit=showLamps(boat,night,mooring?.dock?'alongside':mooring?'anchor':motor&&orders[order][0]?'power':'sail',a,cam.position)
 if(boat.userData.ports&&boat.userData.glow!==night){boat.userData.glow=night;for(const glass of boat.userData.ports)glass.emissive.setHex(night?0xffb766:0)}
 water(t,x,z,h,speed,$('reduced').checked||quality.few,resetWake);resetWake=false;soar(t)
 renderer.render(scene,cam)
 updateUI()
 showWaypoint(waypoints[0],cam)
}
const sails=new Set()
boat.traverse(o=>{if(o.material?.isMeshBasicMaterial&&o.material.map)sails.add(o.material)})
let previous=0
function loop(now){
 const frame=(now-previous)/1000
 let dt=Math.min(.32,frame)*warp;previous=now
 walkSeconds=frame>0&&frame<1?Math.min(.3,frame):0
 if(!panel.open&&frame>0&&frame<1){
  frameMs=frameMs?frameMs+(frame*1000-frameMs)*.05:frame*1000
  // On Automatic, step down once frames have stayed slow, and say so the one time.
  if($('graphics').value==='auto'&&lower[qualityName]&&slowFrames.add(frame)){
   setQuality(lower[qualityName])
   if(qualityName==='low'){neededLow=true;saveLog()}
   say('Graphics lowered to keep sailing smooth · Change in Settings')
  }
 }
 const movingChart=chartRunning()
 if(!panel.open||movingChart){
 if(dt<=0&&!wx.local)simulate(0)
 while(dt>0){let s=Math.min(dt,.032);simulate(s);dt-=s}
 if(movingChart){
  updateSky();traffic.update(simTime);navigation();updateWatch();instruments();chart(true)
 }else draw()
 }
 logbook(now)
 requestAnimationFrame(loop)
}
function icon(el,name){$(el).innerHTML='<i data-lucide="'+name+'"></i>';createIcons({icons:{VolumeX,Volume2,Camera,Settings,Pause,Maximize2,Sailboat,Gauge,Wind,Waves,X,Radar,ChevronDown,Binoculars,Thermometer,Droplets,Clock,Fan}})}
for(let [k,v] of Object.entries({sound:'volume-x',motor:'fan',camera:'camera',settings:'settings',pause:'pause',expand:'maximize-2'}))icon(k,v)
T.DefaultLoadingManager.onLoad=()=>{$("loading")?.remove();previous=performance.now();requestAnimationFrame(loop)}
const dirs=['N','NE','E','SE','S','SW','W','NW']
function ctx(id){
 const el=$(id),g=el.getContext('2d')
 g.resetTransform();g.clearRect(0,0,el.width,el.height)
 g.translate(el.width/2,el.height/2);g.textAlign='center';g.textBaseline='middle'
 return g
}
function path(g,pts,stroke,width,fill){
 g.beginPath();for(let [x,y] of pts)g.lineTo(x,y)
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
// The heading tape. Ashore it reads the way she is facing, not the way the boat lies.
function tape(a){
 let g=ctx('tape')
 for(let i=Math.floor(a/5)*5-50;i<a+53;i+=5){
 let pos=(i-a)*8.1,j=wrap(i)
 if(abs(pos)<Math.max(96,96*400/$("tape").clientWidth))continue
 path(g,[[pos,21],[pos,j%15?10:1]],'#fff',j%15?2:3)
 if(j%15===0){
 g.fillStyle='white';g.font=j%45?'500 26px Inter Variable':'bold 30px Inter Variable';g.fillText(j%45?j:dirs[j/45],pos,-23)
 }
 }
 $('course').textContent=String(wrap(Math.round(a))).padStart(3,'0')+'°'
}
function compass(){
 tape(walker?walker.a:a)
 let g
 g=ctx('windDial')
 g.save();g.rotate(-a*rad)
 for(let i=0;i<360;i+=3){
 path(g,[[0,-193],[0,i%15?-186:-175]],i%15?'#b9cfde99':'white',i%15?1.8:3)
 if(i%45===0){
 g.save();g.translate(0,-149);g.rotate((a-i)*rad)
 g.fillStyle=i===0?'#ffb358':'#eef6ff';g.font=i%90?'500 20px Inter Variable':'600 29px Inter Variable'
 g.fillText(dirs[i/45],0,0);g.restore()
 }
 g.rotate(rad*3)
 }
 g.restore()
 for(let i=0;i<2;i++){
 // With the pattern cues on, the green half is broken into dashes, so the two sides differ by more than colour.
 g.beginPath();g.arc(0,0,117,i*PI+.05,(i+1)*PI-.05);g.lineWidth=5;g.strokeStyle=i?'#f3816a':'#61d7bd';g.setLineDash(i||!$('cues').checked?[]:[16,8]);g.stroke();g.setLineDash([])
 }
 g.save();g.rotate(relative*rad)
 if(!wind)g.globalAlpha=0
 // Shade the no-go zone. Inside it the sails stall and the boat is in irons.
 g.beginPath();g.moveTo(0,0);g.arc(0,0,114,-124*rad,-56*rad);g.closePath();g.fillStyle='#f3816a38';g.fill()
 path(g,[[0,-112],[0,-69]],'#ffb052',5)
 path(g,[[0,-61],[-15,-93],[0,-86],[15,-93]],null,0,'#ffac49')
 g.restore()
 g.beginPath();g.moveTo(0,-63);g.quadraticCurveTo(39,-22,24,54);g.quadraticCurveTo(0,62,-24,54);g.quadraticCurveTo(-39,-22,0,-63);g.fillStyle='#f8fbff';g.fill()
 path(g,[[0,-45],[0,35]],'#20415a',3)
 g.save();g.rotate(-angles[0]*rad);path(g,[[0,-5],[0,46]],'#81deed',6);g.restore()
 if(small){
  // The forward end of a tiller moves opposite the bow.
  g.translate(0,58);g.rotate(-rudder*35*rad)
  g.lineCap='round';path(g,[[0,22],[0,-91]],'#182435',17)
  path(g,[[0,20],[0,-91]],'#f8b969',10)
  path(g,[[0,-62],[0,-91]],'#a44c20',11)
 }else{
 // A rotating helm ring with a bright king spoke.
 g.rotate(rudder*PI*1.28)
 g.beginPath();g.arc(0,0,83,0,2*PI);g.strokeStyle='#e5eff3b0';g.lineWidth=5;g.stroke()
 for(let i=0;i<8;i++){path(g,[[0,-67],[0,-97]],i?'#d9e7ee':'#ffbb57',i?5:9);g.rotate(PI/4)}
 }
 $('dial').setAttribute('aria-valuenow',Math.round(35*rudder))
 updateSteering()
}
function legSummary(){
 if(!waypoints.length)return 'Tap open water to add a waypoint'
 const [u,v]=waypoints[0],nm=Math.hypot(x-u,z-v)/1852
 const brg=bearing(Math.atan2(u-x,z-v)/rad+sky.gridAngle)
 // Arrival is reckoned on speed made good toward the mark, not speed through the water.
 const closing=progress?progress.vmg:speed
 const eta=closing>.25?localTime(dateNow()+nm/closing*3600000):'—'
 return 'WP '+waypoints[0][2]+' · '+brg+' T · '+unit.range(nm*1852)+' · ETA '+eta+(progress?'\n'+legDetail():'')
}
function legDetail(){
 const off=abs(progress.xte),side=progress.xte>0?' Stbd':' Port'
 const error=off<(inland?1:5)?'On track':'XTE '+unit.distance(off)+side
 return error+' · VMG '+unit.speed(progress.vmg)+' '+unit.speedUnit
}
function navigation(){
 let [u,v]=track.at(-1)
 if(Math.hypot(u-x,v-z)>15){track.push([x,z]);if(track.length>6000)track.shift()}
 // The next leg starts at the mark just passed.
 if(waypoints.length&&Math.hypot(waypoints[0][0]-x,waypoints[0][1]-z)<(inland?12:40)){legFrom=waypoints.shift().slice(0,2);if(picked>=0)pick(picked-1)}
 const velocity=overGround(x,z,simTime)
 // Judged on actual motion over the ground, so it holds under motor, astern and at anchor.
 const threat=mooring?.dock?null:watchOut({x,z,velocity},traffic.items,traffic.mode)
 traffic.threat=threat&&{...threat,text:describe(threat,inland?unit.distance:unit.range)}
 if(!waypoints.length)legFrom=progress=null
 else{
  legFrom||=[x,z]
  progress=legProgress(legFrom,waypoints[0],[x,z],velocity)
 }
 $('navLeg').hidden=!waypoints.length
 $('navLeg').textContent=legSummary()
}
function plotOverlays(g,X,Z,sc,cx,cz,big){
 const screen=([u,v])=>[X(u),Z(v)]
 if(big){
  chartTransform={sc,cx,cz}
  const count=waypoints.length
  const status=count?count+(count===1?' waypoint':' waypoints'):'Tap water to add a waypoint'
  if($('routeCount').textContent!==status)$('routeCount').textContent=status
  $('sailRoute').hidden=!count||moving
  if(performance.now()>plotWarningUntil){
   const info=count?legSummary():''
   if($('leg').textContent!==info)$('leg').textContent=info
  }
  const [lat,lon]=ll(x,z)
  $('boatCoords').textContent=lat.toFixed(5)+'° N · '+(-lon).toFixed(5)+'° W · '+unit.speed(abs(speed))+' '+unit.speedUnit+(speed<-.05?' astern':'')+' · HDG '+bearing(a+sky.gridAngle)+' T'
  $('trafficLabel').textContent=traffic.mode==='sim'?'Simulated vessels':traffic.message==='AIS'?traffic.items.length+' AIS reports':traffic.message
  for(const id of ['undo','skip','resetRoute','saveRoute'])$(id).disabled=!waypoints.length
  $('clearFix').disabled=!fix
  const b=berth()
  $('berth').hidden=moving
  $('secure').disabled=!b.ok;$('secure').textContent=b.title
  $('rode').textContent=b.hint
 }
 if(mooring&&!mooring.dock){
  const u=X(mooring.x),v=Z(mooring.z)
  g.save();g.strokeStyle='#ffd37b';g.lineWidth=big?4:2;g.setLineDash([7,6])
  g.beginPath();g.arc(u,v,mooring.radius*sc,0,2*PI);g.stroke()
  g.fillStyle='#ffd37b';g.beginPath();g.arc(u,v,big?9:4,0,2*PI);g.fill();g.restore()
 }
 if(track.length>1)path(g,track.map(screen),'#83eeed',big?4:3)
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
$('underway').onclick=()=>{
 underway=!underway
 $('underway').textContent=underway?'Pause sailing':'Sail with chart open'
 $('underway').setAttribute('aria-pressed',underway)
 volumeUpdate();updateWatch()
 chart(true)
}
$('undo').onclick=()=>{plotWarningUntil=0;pick(-1);waypoints.pop();navigation();chart(true)}
$('skip').onclick=()=>{plotWarningUntil=0;pick(-1);waypoints.shift();legFrom=null;navigation();chart(true)}
$('clearTrack').onclick=()=>{track=[[x,z]];chart(true)}
$('clearFix').onclick=()=>{fix=null;$('marked').textContent='';chart(true)}
$('resetRoute').onclick=()=>{plotWarningUntil=0;pick(-1);waypoints=[];navigation();chart(true)}
$('center').onclick=()=>{zoomLevel=Math.max(2,zoomLevel);panX=panZ=0;chart(true)}
const plotter=$('chart')
function centerMap(u,v,level){
 zoomLevel=level
 const wide=!inland&&level===1
 panX=u-(wide?clamp(x,-15000,17000):x)
 panZ=v-(wide?clamp(z,8900,31800):z)
 chart(true)
}
$('nextMark').onclick=()=>{if(waypoints.length)lookToward(waypoints[0][0],waypoints[0][1],0)}
function lookToward(u,v,height){
 if(panel.open)panel.close()
 const az=Math.atan2(u-x,z-v)
 if(sight){
  sightYaw=degrees(az/rad)
  sightAlt=Math.atan2(height,Math.hypot(u-x,v-z))/rad
 }else{
  yaw=(view===3?0:a*rad)-az
  elev=view===1?.02:view===3?.7:.21
 }
}
function setMove(on){
 if(on){pick(-1);if(offered)offerRoute(null);$('routeBook').hidden=true}
 moving=on;movePoint=null;moveIndex=-1
 $('moveControls').hidden=!on
 $('restartTools').hidden=$('underway').parentElement.hidden=on
 $('shoreView').hidden=on||!shore
 $('skylineView').hidden=on||lakeId!=='harriet'
 $('moveBoat').hidden=$('routeTools').hidden=on
 $('routeStatus').hidden=$('leg').hidden=on
 if(!on)return
 setAim(false)
 if(underway)$('underway').click()
 const menu=$('moveTarget')
 menu.replaceChildren(new Option('Tap any open water','tap'))
 waypoints.forEach((p,i)=>menu.add(new Option('Waypoint '+p[2],i)))
 $('jump').disabled=true
 $('moveInfo').textContent='Tap water or choose a waypoint. Your boat stays put until you confirm.'
}
$('moveBoat').onclick=()=>{setMove(true);chart(true)}
$('cancelMove').onclick=()=>{setMove(false);chart(true)}
function previewMove(point,index=-1){
 const [u,v]=point,d=sound(u,v)
 const allowed=inBounds(u,v)&&!onLand(u,v)&&gap(u,v)>clearance&&clearOfObstacles(u,v)&&d!==null&&d>=vessel.draft+.1
 movePoint=allowed?point:null;moveIndex=index
 $('jump').disabled=!allowed
 const location=ll(u,v).map(n=>Math.abs(n).toFixed(5))
 $('moveInfo').textContent=allowed?location[0]+'° N · '+location[1]+'° W · '+unit.depth(d)+' '+unit.depthUnit+(index>=0?' · Advance past this waypoint':' · Keep route'):
  'Choose deeper open water, clear of shore and docks.'
 chart(true)
}
$('moveTarget').onchange=()=>{
 const key=$('moveTarget').value
 if(key==='tap'){setMove(true);chart(true);return}
 const p=waypoints[Number(key)]
 if(!p)return
 centerMap(p[0],p[1],inland?2:4)
 previewMove(p,Number(key))
}
$('jump').onclick=()=>{
 if(!movePoint)return
 mooring=null;resetWake=resetSea=true;hardContact=0
 x=movePoint[0];z=movePoint[1]
 if(moveIndex>=0)waypoints.splice(0,moveIndex+1)
 legFrom=null;overGround(x,z,simTime,true)
 voyageLog.jump()
 track=[[x,z]];depth=sound(x,z);notice='';turn=rudder=speed=0
 resetInput();setMove(false);saveLog(true);panX=panZ=zoomLevel=0;panel.close()
}

function setAim(on){
 $('aimTools').hidden=$('aim').hidden=!on
 $('plot').setAttribute('aria-pressed',String(on))
 $('plot').textContent=on?'Done':'Add waypoints'
}
$('plot').onclick=()=>setAim($('aim').hidden)
$('sailRoute').onclick=()=>panel.close()
function plotWarning(message){
 plotWarningUntil=performance.now()+2500
 $('leg').textContent=message
}
const openWater=(u,v)=>inBounds(u,v)&&!onLand(u,v)&&gap(u,v)>=(small?4:10)&&clearOfObstacles(u,v)
// Saved routes for this lake.
function storeRoutes(next){
 if(!saveRoutes(next)){
  $('routeNotice').textContent='Could not save changes. Check browser storage and try again.'
  return
 }
 saved=next
 $('routeNotice').textContent=''
 routeList()
}
function routeList(){
 const open=!$('routeBook').hidden
 $('openRoutes').setAttribute('aria-expanded',open)
 $('saveRoute').disabled=!waypoints.length
 if(!open)return
 $('routeBookName').textContent='Saved routes · '+lake.name
 $('routeList').replaceChildren(...(saved[lakeId]||[]).map((route,i)=>{
  const row=document.createElement('li'),name=document.createElement('span'),count=document.createElement('small'),buttons=document.createElement('div')
  name.textContent=route.name;count.textContent=route.points.length+(route.points.length===1?' mark':' marks');name.append(count)
  for(const [label,act] of [['Load',()=>offerRoute(route)],['Rename',()=>{
    const next=routeName(prompt('Rename this route',route.name))
    if(!next||next===route.name)return
    const book=renameRoute(saved,lakeId,i,next)
    if(book===saved){plotWarning('Another route here already has that name.');return}
    storeRoutes(book)
   }],['Delete',()=>{if(confirm('Delete the saved route "'+route.name+'"?')){storeRoutes(dropRoute(saved,lakeId,i))}}]]){
   const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',label+' '+route.name);b.onclick=act;buttons.append(b)
  }
  row.append(name,buttons)
  return row
 }))
}
function showRoutes(on){
 $('routeNotice').textContent=''
 $('routeBook').hidden=!on
 if(on){pick(-1);setAim(false)}
 routeList()
}
$('openRoutes').onclick=()=>showRoutes($('routeBook').hidden)
$('closeRoutes').onclick=()=>showRoutes(false)
$('saveRoute').onclick=()=>{
 if(!waypoints.length)return
 const name=routeName(prompt('Name this route',lake.name+' route '+((saved[lakeId]||[]).length+1)))
 if(!name)return
 if((saved[lakeId]||[]).some(r=>r.name.toLowerCase()===name.toLowerCase())&&!confirm('Replace the saved route "'+name+'"?'))return
 const next=keepRoute(saved,lakeId,name,waypoints)
 if(next===saved){
  $('routeNotice').textContent='This lake has '+routeLimit+' saved routes. Replace one by name or delete one first.'
  return
 }
 storeRoutes(next)
}
// Show a saved route on the chart and wait for a yes before it replaces the working route.
function offerRoute(route){
 offered=route
 $('routeOffer').hidden=!route
 $('routeBook').hidden=!!route||$('routeBook').hidden
 $('routeTools').hidden=!!route||moving
 if(route){
  const usable=route.points.filter(([u,v])=>openWater(u,v)).length
  $('offerName').textContent=route.name
  $('offerUse').disabled=usable!==route.points.length
  $('offerInfo').textContent=route.points.length+(route.points.length===1?' mark':' marks')+(usable!==route.points.length?' · Some marks are no longer in open water, so this route cannot be used.':
   waypoints.length?' · This replaces your '+waypoints.length+(waypoints.length===1?' waypoint.':' waypoints.'):' · Shown dashed on the chart.')
  zoomLevel=0;panX=panZ=0
 }
 routeList();chart(true)
}
$('offerCancel').onclick=()=>{offerRoute(null);showRoutes(true)}
$('offerUse').onclick=()=>{
 waypoints=offered.points.map(([u,v],i)=>[u,v,i+1])
 legFrom=null;plotWarningUntil=0
 offerRoute(null);navigation();saveLog(true);chart(true)
}
// Select a waypoint for editing, or none with -1.
function pick(i){
 picked=i>=0&&i<waypoints.length?i:-1;shifting=false;shiftTo=null
 const on=picked>=0
 $('markTools').hidden=!on
 if(!moving)$('routeTools').hidden=on
 if(on){setAim(false);plotWarningUntil=0}
 markTools()
}
function markTools(){
 if(picked<0)return
 const [u,v,n]=waypoints[picked]
 $('markName').textContent='Waypoint '+n+(picked?'':' · Next')
 for(const id of ['markMove','markDelete','markDone'])$(id).hidden=shifting
 $('markConfirm').hidden=$('markCancel').hidden=!shifting
 $('markConfirm').disabled=!shiftTo?.[2]
 const place=([u,v])=>{const [lat,lon]=ll(u,v);return lat.toFixed(5)+'° N · '+(-lon).toFixed(5)+'° W'}
 $('markInfo').textContent=!shifting?place([u,v])+' · Move it, delete it or tap elsewhere to close.':
  !shiftTo?'Tap the new position. The mark stays put until you confirm.':
  shiftTo[2]?place(shiftTo)+' · Move here to confirm.':'Choose open water clear of shore and docks.'
}
$('markMove').onclick=()=>{shifting=true;shiftTo=null;markTools();chart(true)}
$('markCancel').onclick=()=>{pick(picked);chart(true)}
$('markDone').onclick=()=>{pick(-1);chart(true)}
$('markConfirm').onclick=()=>{
 if(!shiftTo?.[2])return
 waypoints=moveMark(waypoints,picked,shiftTo)
 // The leg to a moved next mark starts again from the boat.
 if(!picked)legFrom=null
 pick(picked);navigation();saveLog(true);chart(true)
}
$('markDelete').onclick=()=>{
 if(!picked)legFrom=null
 waypoints=removeMark(waypoints,picked)
 pick(-1);navigation();saveLog(true);chart(true)
}
function placeWaypoint(u,v){
 if(!openWater(u,v)){
  plotWarning('Choose open water clear of shore and docks.');return
 }
 const last=waypoints.at(-1)
 if(last&&Math.hypot(last[0]-u,last[1]-v)<1){
  plotWarning('Already marked. Choose a different spot.');return
 }
 if(!last&&Math.hypot(x-u,z-v)<(inland?12:40)){
  plotWarning('Already at this spot. Choose a point farther from the boat.');return
 }
 plotWarningUntil=0
 if(waypoints.length>=500){plotWarning('Route full · 500 waypoints');return}
 waypoints.push([u,v,(last?.[2]||0)+1])
 navigation();chart(true)
}
$('drop').onclick=()=>placeWaypoint(chartTransform.cx,chartTransform.cz)
function plotScale(rect){
 return Math.min(rect.width/plotter.width,rect.height/plotter.height)
}
function chartPoint(clientX,clientY){
 const r=plotter.getBoundingClientRect(),px=plotScale(r)
 const dx=(clientX-r.left-r.width/2)/px,dy=(clientY-r.top-r.height/2)/px
 if(Math.abs(dx)>plotter.width/2||Math.abs(dy)>plotter.height/2)return null
 const {sc,cx,cz}=chartTransform
 return [cx+dx/sc,cz+dy/sc]
}
const resetPlotInput=bindChartInput(plotter,{
 tap(clientX,clientY){
  const point=chartPoint(clientX,clientY)
  if(!point)return
  const [u,v]=point
  if(moving){
   $('moveTarget').value='tap'
   previewMove([u,v]);return
  }
  if(offered)return
  if(shifting){shiftTo=[u,v,openWater(u,v)];markTools();chart(true);return}
  // A tap on a numbered mark selects it. With one selected, a tap elsewhere only closes its actions.
  const hit=nearestMark(waypoints,u,v,(innerWidth<700?36:24)/chartTransform.sc)
  if(hit>=0||picked>=0){pick(hit);chart(true);return}
  placeWaypoint(u,v)
 },
 pan(dx,dy){
  const {sc,cx,cz}=chartTransform
  const k=sc*plotScale(plotter.getBoundingClientRect())
  panX+=clamp(cx+dx/k,bounds[0],bounds[2])-cx
  panZ+=clamp(cz+dy/k,bounds[1],bounds[3])-cz
  plotWarningUntil=0;chart(true)
 },
 zoom(steps,clientX,clientY){
  const anchor=chartPoint(clientX,clientY)
  if(anchor){plotWarningUntil=0;zoomChart(steps,anchor)}
 }
})
const plotted=shoals.map(rings=>{
 const p=new Path2D()
 for(const ring of rings){p.moveTo(...ring[0]);for(const pt of ring)p.lineTo(...pt);p.closePath()}
 return p
})
function chart(big=false){
 const g=ctx(big?'chart':'mini'),sc=big?lake.scale*2**zoomLevel:lake.mini
 let w=g.canvas.width,h=g.canvas.height
 const phone=big&&innerWidth<700
 let cx=x,cz=z
 if(big&&zoomLevel===0){cx=inland?0:850;cz=inland?0:20550}
 if(big&&!inland&&zoomLevel===1){cx=clamp(x,-15000,17000);cz=clamp(z,8900,31800)}
 if(big){cx+=panX;cz+=panZ}
 const X=p=>(p-cx)*sc,Z=p=>(p-cz)*sc
 g.fillStyle=lakeWater?'#87a576':'#164662';g.fillRect(-w/2,-h/2,w,h)
 g.save();g.scale(sc,sc);g.translate(-cx,-cz)
 g.save()
 if(lakeWater){
  g.fillStyle='#164662';g.fill(lakeWater)
  g.clip(lakeWater)
 }
 let step=inland?100:sc>.08?1852:9260
 for(let p=inland?-2000:-37040;p<(inland?2100:54000);p+=step){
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
 if(port)plotHarbor(g,sc,big,phone)
 if(walker){
  // Where she has walked to.
  g.beginPath();g.arc(walker.x,walker.z,5/sc,0,2*PI);g.fillStyle='#ffd166';g.fill();g.lineWidth=2/sc;g.strokeStyle='#10202b';g.stroke()
 }
 g.restore()
 if(big&&zoomLevel>=2){
  let used=[]
  g.font=phone?'500 36px Inter Variable':'italic 21px Georgia';g.fillStyle='#d2efff'
  for(const [u,v,d] of points){
   const px=X(u),pz=Z(v)
   if(abs(px)>562||abs(pz)>472||Math.hypot(px-X(x),pz-Z(z))<75)continue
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
  if(Math.hypot(px-X(x),pz-Z(z))<44)pz+=36
  g.fillStyle='#fff';g.fillText(name||'Bayfield Peninsula',px,pz)
 }
 g.shadowBlur=0;g.shadowOffsetY=0
 for(const [u,v] of lights){
  g.beginPath();g.arc(X(u),Z(v),5.5,0,2*PI)
  g.fillStyle='#ffcf76';g.fill();g.lineWidth=2;g.strokeStyle='#513527';g.stroke()
 }
 plotOverlays(g,X,Z,sc,cx,cz,big)
 if(big&&moving&&movePoint){
  const [u,v]=movePoint
  g.save();g.translate(X(u),Z(v));g.strokeStyle='#fff';g.lineWidth=5
  g.fillStyle='#05b7ad';g.beginPath();g.arc(0,0,29,0,2*PI);g.fill();g.stroke()
  path(g,[[-15,0],[15,0]],'#fff',5);path(g,[[0,-15],[0,15]],'#fff',5);g.restore()
 }
 g.save();g.translate(X(x),Z(z));g.rotate(a*rad)
 g.setLineDash([11,8]);path(g,[[0,0],[0,-(big?155:203)]],'#fff8cd',3)
 g.setLineDash([]);g.shadowBlur=6
 path(g,[[0,-23],[15,17],[0,10],[-15,17]],'white',4,'#ff913e');g.restore()
 g.font='bold 28px Inter Variable';g.fillStyle='#fff';g.fillText('N',big?553:0,-h/2+35)
 if(big){
  const n=inland?[250,100,50,25,10][zoomLevel]:[5,5,1,1,.5,.25,.1,.05,.025][zoomLevel],dx=n*(inland?1:1852)*sc
  g.fillStyle='#092332d9';g.fillRect(-585,421,dx+46,65)
  path(g,[[-562,461],[-562,470],[-562+dx,470],[-562+dx,461]],'white',3)
  g.font='500 21px Inter Variable';g.fillStyle='white';g.fillText(n+(inland?' m':' NM'),-562+dx/2,445)
  $('position').textContent=(inland?lake.name:'Lake Superior')+' · '+(zoomLevel>=2?'Depths in '+(unit.depthUnit==='ft'?'feet':'metres'):'North up')
  $('minus').disabled=!zoomLevel;$('plus').disabled=zoomLevel>=maxZoom
 }
}
for(const [i,[label]] of starts.entries())$('start').add(new Option(label,i))
$('go').onclick=()=>{
 if(waypoints.length&&!confirm('Restart at the selected location and clear your route?'))return
 if(!logSail())return
 locationId=+$('start').value
 $('direction').value=starts[locationId][4];$('direction').oninput()
 clearSail(lakeId,vesselId);restart();panel.close()
}
$('start').value=locationId
function zoomChart(delta,anchor){
 const level=clamp(zoomLevel+delta,0,maxZoom)
 if(!level){zoomLevel=panX=panZ=0;chart(true)}
 else if(anchor){
  // Wheel and pinch keep the chart position under the pointer in place.
  if(level===zoomLevel)return
  const {cx,cz}=chartTransform,k=2**(zoomLevel-level)
  centerMap(clamp(anchor[0]-(anchor[0]-cx)*k,bounds[0],bounds[2]),clamp(anchor[1]-(anchor[1]-cz)*k,bounds[1],bounds[3]),level)
 }
 else if(zoomLevel||moving)centerMap(chartTransform.cx,chartTransform.cz,level)
 else{zoomLevel=level;panX=panZ=0;chart(true)}
}
$('plus').onclick=()=>zoomChart(1)
$('minus').onclick=()=>zoomChart(-1)
const gauges=sailKeys.map(([tighten,ease])=>({tighten:document.querySelector('[data-key='+tighten+']'),ease:document.querySelector('[data-key='+ease+']'),bar:document.querySelector('[data-key='+tighten+']').parentElement.querySelector('.power'),hoist:document.querySelector('[data-key='+tighten+']').parentElement.querySelector('.hoist')}))
function updateUI(){
 const b=berth()
 $('quickSecure').hidden=!b.ok||!!walker
 $('quickAshore').hidden=!(ashoreOn&&(walker||port&&mooring?.dock&&landing(port,x,z)))
 $('quickAshore').textContent=walker?'Back aboard':'Go ashore'
 $('quickSecure').textContent=b.title
 $('motor').disabled=!!mooring
 $('speed').textContent=unit.speed(abs(speed))
 $('speedLabel').textContent=speed<=-.05?'Astern':'Speed'
 $('wind').textContent=unit.speed(wind)
 for(let i=0;i<sailsCount;i++){
  const down=!raised[i]
  $(['trim','jib','stay'][i]).textContent=down?'Down':Math.round(trims[i])+'°'
  const gauge=gauges[i],level=Math.round(power[i]*25)/25
  // Too far out wants In. Sheeted too hard wants Out. Neither helps in irons.
  const want=down||wind===0||$('auto').checked||abs(relative)<34||abs(trims[i]-ideal[i])<4?0:Math.sign(trims[i]-ideal[i])
  if(gauge.level!==level){gauge.level=level;gauge.bar.style.setProperty('--power',level);gauge.bar.classList.toggle('weak',level<.6)}
  if(gauge.down!==down){gauge.down=down;gauge.bar.parentElement.classList.toggle('doused',down);gauge.hoist.setAttribute('aria-pressed',!down)}
  if(gauge.want!==want){gauge.want=want;gauge.tighten.classList.toggle('want',want>0);gauge.ease.classList.toggle('want',want<0)}
 }
 $('heel').textContent=Math.round(abs(heel))+'°'
 navigation();updateWatch()
 compass();chart();instruments();teach();showTarget();drawLens()
}
function chartRunning(){return panel.open&&!$('atlas').hidden&&underway}
function updateWatch(){
 $('depth').textContent=depth===null?'—':unit.depth(depth)
 const watch=shoal.update(performance.now()/1000,depth,alarmFeet*.3048),sounder=$('sounder')
 if(sounder.dataset.watch!==watch){
  sounder.dataset.watch=watch
  sounder.classList.toggle('shallow',watch==='alarm'||watch==='silenced')
  sounder.classList.toggle('alarm',watch==='alarm')
  sounder.classList.toggle('unknown',watch==='unknown')
  $('depthLabel').textContent=watch==='unknown'?'No sounding':watch==='clear'?'Depth':'Shallow'
  sounder.setAttribute('aria-label',watch==='alarm'?'Shallow water alarm. Press to silence.':'Depth')
 }
 if(watch==='alarm'&&enabled&&(!panel.open||chartRunning())&&performance.now()-pipped>1300){pipped=performance.now();ambience.pips()}
 // A close approach outranks trim advice but not grounding, shore, dock or mooring warnings.
 const urgent=/^(Hull flying high|Shoal|Close to shore|Dock|Chart limit|Hard contact|Anchor dragging|Swing obstructed|Aground)/.test(notice)
 const collision=traffic.threat&&!urgent
 const shallow=watch==='alarm'||watch==='silenced'
 const margin=depth===null?'Shallow water':'Shoal water · '+unit.depth(depth-vessel.draft)+' '+unit.depthUnit+' under keel'
 const shoaling=notice.startsWith('Shoal water')
 const advice=heelTime>=3?'High heel · Take reef '+(plan.level+1):''
 const text=collision?'Close approach · '+traffic.threat.text:
  shoaling?margin+(watch==='alarm'?' · Tap depth to silence':''):urgent?notice:advice||notice
 const banner=$('chartAlert')
 const warning=urgent&&!shoaling||collision?text:advice
 const sounding=shallow?margin:watch==='unknown'?'No sounding':''
 const message=[warning,sounding].filter(Boolean).join(' · ')
 banner.hidden=!chartRunning()||!message
 if(!banner.hidden){
  if($('chartWarning').textContent!==message)$('chartWarning').textContent=message
  $('chartSilence').hidden=watch!=='alarm'
 }
 if($('status').textContent!==text)$('status').textContent=text
 $('status').classList.toggle('danger',!!collision)
 $('status').classList.toggle('alert',!!(urgent||collision||advice||watch==='alarm'))
}
function shoreView(){
 view=3;document.body.classList.remove('cockpit')
 // Face the nearest group of buildings, keeping the boat in the lower frame.
 const distance=([u,v])=>Math.hypot(u-x,v-z)
 const nearest=city&&distance(shore.bandshell)<365?shore.bandshell:
  shore.buildings.filter(b=>b[3]*b[4]>100).reduce((a,b)=>distance(b)<distance(a)?b:a)
 yaw=-Math.atan2(nearest[0]-x,z-nearest[1]);zoom=city?277:219;elev=city?.81:.72;resize()
}
$('shoreView').hidden=!shore
$('shoreView').onclick=()=>{panel.close();shoreView()}
function changeCamera(){
 if(shore&&view===2){shoreView();return}
 view=view>=2?0:view+1;document.body.classList.toggle("cockpit",view===1);resize()
 yaw=[initialYaw(),0,.02][view];zoom=view===2?53*vessel.size:vessel.zoom;elev=[vesselId==='sunfish'?.32:.256,small?-.29:-.19,1.07][view]
}
let audio,volume,engine,ambience,enabled=false
function volumeUpdate(){
 if(audio){
  ambience.enable(enabled&&!panel.open,enabled&&(!panel.open||chartRunning()))
  volume.gain.setTargetAtTime(enabled&&!panel.open?.32:0,audio.currentTime,.12)
  engine.gain.setTargetAtTime(enabled&&motor&&!panel.open?.035+.05*abs(orders[order][0]):0,audio.currentTime,.12)
 }
}
$('sound').onclick=()=>{
 if(!audio){
 audio=new AudioContext()
 volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination)
 // A low two-tone hum while the motor runs.
 engine=audio.createGain();engine.gain.value=0;engine.connect(audio.destination)
 for(const [pitch,shape] of [[46,'sawtooth'],[92,'triangle']]){
  const tone=audio.createOscillator(),muffle=audio.createBiquadFilter()
  tone.type=shape;tone.frequency.value=pitch;muffle.type='lowpass';muffle.frequency.value=210
  tone.connect(muffle).connect(engine);tone.start()
 }
 let buffer=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
 let data=buffer.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 ambience=soundscape(audio,buffer,lakeId,lights)
 hush=()=>ambience.hush()
 for(let [freq,rate,gain] of [[250,.19,1.35],[1200,.27,.23],[4600,.36,.05]]){
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain(),o=audio.createOscillator(),depth=audio.createGain()
 src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=freq
 level.gain.value=gain;o.frequency.value=rate;depth.gain.value=gain*.54
 o.connect(depth).connect(level.gain);o.start()
 src.connect(filter).connect(level).connect(volume);src.start(0,Math.random()*6)
 }
 }
 audio.resume();enabled=!enabled;volumeUpdate();icon('sound',enabled?'volume-2':'volume-x')
 $('sound').title=enabled?'Mute sound':'Enable sound'
}
function show(id){
 if(panel.open){panel.close();return}
 resetInput();toggleRadar(false)
 for(let k of ['break','prefs','atlas','guide','journal','polarView','sailPlan'])$(k).hidden=k!==id
 if(id==='prefs'){
  frameNote()
  choseBoat=false;$('water').value=lakeId;$('vessel').value=vesselId;updateLaunch()
 }
 if(id==='atlas'){
  setAim(false);plotWarningUntil=0
  setMove(false)
  underway=false;$('chartAlert').hidden=true;$('underway').textContent='Sail with chart open';$('underway').setAttribute('aria-pressed','false')
  chart(true)
 }
 panel.showModal();panel.scrollTop=0;volumeUpdate()
}
panel.onclose=()=>{pick(-1);if(offered)offerRoute(null);resetPlotInput();volumeUpdate();document.activeElement.blur()}
$('pause').onclick=()=>show('break')
$('camera').onclick=changeCamera
const settingsTabs=[...$('prefs').querySelectorAll('[role=tab]')]
function selectSettingsTab(tab){
 for(const item of settingsTabs){
  const selected=item===tab
  item.setAttribute('aria-selected',selected)
  item.tabIndex=selected?0:-1
  $(item.getAttribute('aria-controls')).hidden=!selected
 }
}
for(const [i,tab] of settingsTabs.entries()){
 tab.onclick=()=>selectSettingsTab(tab)
 tab.onkeydown=e=>{
  const count=settingsTabs.length
  const index={ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1}[e.key]
  if(index===undefined)return
  e.preventDefault()
  e.stopPropagation()
  selectSettingsTab(settingsTabs[index])
  settingsTabs[index].focus()
 }
}
selectSettingsTab($('tabBoat'))
$('settings').onclick=()=>show('prefs')
$('howTo').onclick=()=>{panel.close();show('guide')}
$('guideDone').onclick=()=>panel.close()
// Target speed and polar, both from the physics model.
const hull={drive:vessel.drive,draft:vessel.draft,limit:vessel.limit,motor:vessel.motor,small,maxTrim,balance:!!plan.max,cat:vessel.cat},curveFor=polars(hull)
let aim=null,aimed=0
// The speed she should reach on this wind angle with the sails now set, or null under power or bare poles.
function targetNow(){
 if(motor||mooring||!raised.some((up,i)=>up&&i<sailsCount)||wind<.5)return null
 return targetSpeed(hull,wind,abs(relative),raised,crewPlaces[crewPlace][0],plan.level,plan.jib)
}
function showTarget(){
 // Settling the model costs a little, so refresh a few times a second rather than every frame.
 if(performance.now()-aimed>300){aimed=performance.now();aim=targetNow()}
 const text=aim===null||speed<-.05?'':' / '+unit.speed(aim)
 if($('speedTarget').textContent!==text)$('speedTarget').textContent=text
}
function drawPolar(){
 const g=$('polar').getContext('2d'),curve=curveFor(wind,raised,crewPlaces[crewPlace][0],plan.level,plan.jib),now=targetNow()
 const top=Math.max(1,Math.ceil(Math.max(curve.top,abs(speed))*+unit.speed(1,4))),scale=270/top*+unit.speed(1,4)
 const at=(angle,knots)=>[40+sin(angle*rad)*knots*scale,320-cos(angle*rad)*knots*scale]
 g.clearRect(0,0,480,640);g.lineWidth=1.5;g.font='500 20px Inter Variable';g.textBaseline='middle'
 // Rings every unit of speed, spokes every 30 degrees.
 for(let ring=1;ring<=top;ring++){
  g.beginPath();g.arc(40,320,ring*270/top,-PI/2,PI/2);g.strokeStyle=ring===top?'#ffffff66':'#ffffff26';g.stroke()
  if(ring===top||top<=6||ring%2===0){g.fillStyle='#b9cdd9';g.textAlign='left';g.fillText(ring,46+ring*270/top,332)}
 }
 for(let spoke=0;spoke<=180;spoke+=30){
  const [u,v]=at(spoke,top/+unit.speed(1,4))
  path(g,[[40,320],[u,v]],'#ffffff26',1.5)
  g.fillStyle='#b9cdd9';g.textAlign=spoke===0||spoke===180?'center':'left'
  g.fillText(spoke+'°',40+sin(spoke*rad)*292+(spoke%180?2:22),320-cos(spoke*rad)*292)
 }
 g.fillStyle='#dafaf7';g.textAlign='left';g.fillText(unit.speedUnit,46+270,356)
 // The no-go zone, then the curve.
 g.beginPath();g.moveTo(40,320);g.arc(40,320,270,-PI/2,-PI/2+31*rad);g.closePath();g.fillStyle='#ff89741f';g.fill()
 path(g,curve.points.map(p=>at(p.angle,p.speed)),'#83eeed',4)
 const mark=(p,colour,label,below)=>{
  const [u,v]=at(p.angle,p.speed)
  g.beginPath();g.arc(u,v,8,0,PI*2);g.fillStyle=colour;g.fill();g.strokeStyle='#061a29';g.lineWidth=2;g.stroke()
  // Labels sit inside the curve when the point is far out, so they stay on the canvas.
  g.fillStyle=colour;g.textAlign=u>230?'right':'left';g.fillText(label,u+(u>230?-14:14),v+(below?-18:18))
 }
 if(curve.upwind)mark(curve.upwind,'#9fe3c9','Best upwind '+curve.upwind.angle+'°')
 if(curve.downwind)mark(curve.downwind,'#9fe3c9','Best downwind '+curve.downwind.angle+'°',true)
 // Where she is now: actual speed on the present wind angle.
 const [u,v]=at(abs(relative),abs(speed))
 path(g,[[40,320],at(abs(relative),top/+unit.speed(1,4))],'#ffb15c88',2)
 g.beginPath();g.arc(u,v,9,0,PI*2);g.fillStyle='#ff8e3a';g.fill();g.strokeStyle='white';g.lineWidth=2.5;g.stroke()
 $('polarName').textContent=boatLabel(vessel)+plan.summary()+' · '+unit.speed(wind,0)+' '+unit.speedUnit+' wind'
 const made=unit.speed(abs(speed))+' '+unit.speedUnit
 $('polarNow').textContent=motor?'Under power: no sailing target. Making '+made+'.':now===null?'No sail set, so no target.':
  'Wind '+Math.round(abs(relative))+'° off the bow · Target '+unit.speed(now)+' '+unit.speedUnit+' · Making '+made+(now>.3?' ('+Math.round(100*abs(speed)/now)+'%)':'')
 $('polarBest').textContent=curve.upwind?'Best upwind '+curve.upwind.angle+'° · '+unit.speed(curve.upwind.vmg)+' '+unit.speedUnit+' made good to windward. Best downwind '+curve.downwind.angle+'° · '+unit.speed(-curve.downwind.vmg)+' '+unit.speedUnit+' made good.':'Nothing to sail with: no wind or no sail.'
}
$('log').onclick=()=>{if(panel.open)panel.close();show('polarView');drawPolar()}
$('log').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();$('log').click()}}
$('polarDone').onclick=()=>panel.close()
// Raindrops on the lens, drawn at half size on their own canvas between the scene and the controls.
let rainAt=0,rainShown=false
function drawLens(){
 const now=performance.now(),dt=Math.min(.1,(now-rainAt)/1000),canvas=$('lens')
 rainAt=now
 const drops=rain.step(dt,$('lensDrops').checked&&view!==3?wx.wet:0,$('reduced').checked||quality.few)
 if(!drops.length&&!rainShown)return
 const w=Math.ceil(innerWidth/2),h=Math.ceil(innerHeight/2)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const g=canvas.getContext('2d'),size=Math.max(w,h)
 g.clearRect(0,0,w,h)
 for(const d of drops){
  const u=d.x*w,v=d.y*h,r=d.r*size,a=strength(d)
  // A bead of water: dark rim below, bright glint above, as it bends the light.
  const body=g.createRadialGradient(u,v-r*.25,r*.1,u,v,r)
  body.addColorStop(0,'rgba(255,255,255,'+.22*a+')');body.addColorStop(.75,'rgba(200,225,240,'+.1*a+')');body.addColorStop(1,'rgba(10,30,45,'+.42*a+')')
  g.fillStyle=body;g.beginPath();g.ellipse(u,v,r*.9,r*1.1,0,0,PI*2);g.fill()
  g.fillStyle='rgba(255,255,255,'+.5*a+')';g.beginPath();g.arc(u-r*.3,v-r*.42,r*.16,0,PI*2);g.fill()
 }
 rainShown=drops.length>0
}
// Crew position, on the catamaran only.
function moveCrew(to){
 crewPlace=(to+crewPlaces.length)%crewPlaces.length
 $('crewAt').textContent=crewPlaces[crewPlace][1]
 $('crew').setAttribute('aria-label','Crew '+crewPlaces[crewPlace][1].toLowerCase()+'. Press to move them.')
 setCrew(crewPlaces[crewPlace][0]);aimed=-Infinity
}
if(vessel.cat){
 $('crewControl').hidden=false
 for(const el of document.querySelectorAll('.catOnly'))el.hidden=false
 $('crew').onclick=()=>moveCrew(crewPlace+1)
 moveCrew(1)
}
// Guided first sail.
lessonSeen=!!stored.lesson
// Offered once, on a first visit, and never over a showcase link.
$('lessonOffer').hidden=lessonSeen||showcase
document.body.classList.toggle('offering',!$('lessonOffer').hidden)
const sailingState=()=>({heading:a,wind:relative,speed:abs(speed),power:power[0],sail:raised[0],motor,moored:!!mooring,breeze:wind})
function startLesson(){
 lessonSeen=true;$('lessonOffer').hidden=true;document.body.classList.remove('offering')
 if(panel.open)panel.close()
 // The lesson is about trimming by hand.
 $('auto').checked=false
 tutor.start(sailingState());lessonAt=performance.now()
 document.body.classList.add('lessoning');$('lesson').hidden=false
 $('lessonSkip').hidden=false;$('lessonLeave').textContent='Leave lesson'
 saveLog();teach()
}
function endLesson(){
 tutor.leave();document.body.classList.remove('lessoning');$('lesson').hidden=true
}
// Called every frame while sailing. Advances the lesson and redraws its card only when something changed.
function teach(){
 if(!tutor.active)return
 const now=performance.now(),view=tutor.update(sailingState(),Math.min(.25,(now-lessonAt)/1000))
 lessonAt=now
 if(view.finished){
  $('lessonStep').textContent='LESSON COMPLETE';$('lessonTitle').textContent='Well sailed'
  $('lessonText').textContent='You have steered, found the no-go zone, trimmed for power, tacked and gybed. That is most of sailing. The How to sail guide (?) has the rest.'
  $('lessonHint').textContent='';$('lessonBar').firstElementChild.style.width='100%'
  $('lessonSkip').hidden=true;$('lessonLeave').textContent='Done'
  $('lesson').dataset.step='done'
  return
 }
 const card=$('lesson')
 if(card.dataset.step!==view.id){
  card.dataset.step=view.id
  $('lessonStep').textContent='STEP '+view.number+' OF '+view.of
  $('lessonTitle').textContent=view.title
  // Keys are only worth naming where there is a keyboard.
  $('lessonText').textContent=view.text+(view.keys&&matchMedia('(pointer: fine)').matches?' '+view.keys:'')
 }
 if($('lessonHint').textContent!==view.blocked)$('lessonHint').textContent=view.blocked
 $('lessonBar').firstElementChild.style.width=Math.round(view.progress*100)+'%'
}
$('lessonStart').onclick=$('lessonGuide').onclick=startLesson
$('lessonLater').onclick=()=>{lessonSeen=true;$('lessonOffer').hidden=true;document.body.classList.remove('offering');saveLog()}
$('lessonSkip').onclick=()=>{tutor.skip(sailingState());teach()}
$('lessonLeave').onclick=endLesson
// Captain's log.
function sailLine(e){
 return duration(e.seconds)+' · '+unit.distance(e.metres)+' · avg '+unit.speed(e.knots)+' '+unit.speedUnit+' · top '+unit.speed(e.topSpeed)+' '+unit.speedUnit+
  ' · '+e.weather+', wind '+unit.speed(e.wind,0)+' '+unit.speedUnit+', peak '+unit.speed(e.topWind,0)
}
function journal(){
 $('journalName').textContent=lake.name+' · '+vessel.name
 const now=voyageLog.totals
 $('journalSail').textContent=now.seconds?sailLine(entry(now,{weather:$('scenario').selectedOptions[0]?.textContent||''})):'Not under way yet.'
 $('journalClose').disabled=!voyageLog.worth
 $('journalList').replaceChildren(...passages.map((e,i)=>{
  const row=document.createElement('li'),text=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('span'),remove=document.createElement('button')
  // The date is the simulated one the sail began on.
  title.textContent=e.lake+' · '+e.boat+(e.started?' · '+new Date(e.started).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'')
  detail.textContent=sailLine(e)
  remove.textContent='Delete';remove.setAttribute('aria-label','Delete the entry for '+title.textContent)
  remove.onclick=()=>{if(confirm('Delete this log entry?')){if(storeJournal(passages.filter((_,j)=>j!==i)))journal()}}
  text.append(title,detail);row.append(text,remove)
  return row
 }))
}
$('openLog').onclick=()=>{panel.close();show('journal');journal()}
$('journalClose').onclick=()=>{if(logSail()){saveLog(true);journal()}}
$('journalDone').onclick=()=>panel.close()
const brand=document.querySelector('header')
brand.onclick=()=>{selectSettingsTab($('tabBoat'));show('prefs');$('prefsBoat').scrollTop=0}
brand.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();brand.click()}}
if(inland)for(const o of Array.from($('rate').options))if(+o.value>5)o.remove()
$('map').onclick=()=>show('atlas')
$('close').onclick=$('resume').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()}
for(let el of document.querySelectorAll('.reset'))el.onclick=()=>{if(!logSail())return;clearSail(lakeId,vesselId);restart();updateUI();panel.close()}
for(let el of document.querySelectorAll('#strength,#direction')){
 el.oninput=e=>{
  if(e){windEdited=true;if(el.id==='strength')winds[lakeId]=+el.value}
  el.previousElementSibling.textContent=el.value+(el.id==='strength'?' kn':'°')
  if(el.id==='strength')$('beaufort').value=beaufort(+el.value)
 }
 el.oninput()
}
function press(k,down){
 if(k.length!==1||!'adwsrftg'.includes(k))return
 if(down&&((sailsCount<3&&'tg'.includes(k))||(sailsCount<2&&'rf'.includes(k))))return
 // Ashore the helm keys walk her, and the sheets are out of reach.
 if(walker){
  if('adws'.includes(k)){feet[k]=down?1:0;document.querySelector('[data-walk="'+k+'"]')?.classList.toggle('down',down)}
  return
 }
 keys[k]=down
 if(down&&'wsrftg'.includes(k))$('auto').checked=false
 document.querySelector('[data-key="'+k+'"]')?.classList.toggle('down',down)
}
let code=e=>({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'})[e.key]||e.key.toLowerCase()
window.onkeydown=e=>{
 const k=code(e)
 if(e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(panel.open&&!(k==='m'&&!$('atlas').hidden||k===' '&&!$('break').hidden||k==='?'&&!$('guide').hidden))return
 if(k===' ')e.preventDefault()
 if(e.repeat)return
 if(k===' ')show('break')
 if(k==='b')binoculars(!sight)
 if(k==='escape'){if(sight)binoculars(false);else toggleRadar(false)}
 if(k==='v'&&!sight)toggleRadar()
 if(k==='m'){if(sight)binoculars(false);show('atlas')}
 if(k==='c'&&!walker){if(sight)binoculars(false);changeCamera()}
 if(k==='h')document.body.classList.toggle('clean')
 if(k==='k')secure()
 if(k==='o'&&!$('quickAshore').hidden)setAshore(!walker)
 if(k==='z')plan.step(e.shiftKey?-1:1)
 if(k==='t'&&vessel.cat)moveCrew(crewPlace+1)
 if(k==='e')setMotor(true,order+1)
 if(k==='q')setMotor(true,order-1)
 if(k==='x')setMotor(false)
 if(k.length===1&&'123'.includes(k))setSail(+k-1,!raised[+k-1])
 if(k==='?'){if(sight)binoculars(false);show('guide')}
 press(k,true)
}
window.onkeyup=e=>press(code(e),false)
function resetInput(){drag=null;helm=null;for(let k of 'adwsrftg')press(k,false);for(const k of 'adws')feet[k]=0}
window.onblur=resetInput
for(let el of document.querySelectorAll('[data-key]')){
 let k=el.dataset.key
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);press(k,true)
  const i=sailKeys.findIndex(pair=>pair.includes(k))
  if(i>=0)trims[i]=clamp(trims[i]+(sailKeys[i][0]===k?-1:1),4,maxTrim[i])
 }
 el.onlostpointercapture=()=>press(k,false)
 el.oncontextmenu=e=>e.preventDefault()
}
for(const el of document.querySelectorAll('[data-walk]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(el.dataset.walk,true)}
 el.onlostpointercapture=()=>press(el.dataset.walk,false)
 el.oncontextmenu=e=>e.preventDefault()
}
const canvas=$('scene')
let drag=null
const shoreZoom=value=>clamp(value,85,800)
function touchPoint(e){
 return {id:e.pointerId,x:e.clientX,y:e.clientY}
}
function span(p,q){
 return Math.max(8,Math.hypot(p.x-q.x,p.y-q.y))
}
// Quadratic travel gives the middle half of the track to gentle turns.
const steering=$('steering')
function updateSteering(){
 const value=helm?.slider?helm.value:rudder
 const degrees=Math.round(35*value)
 const position=50+50*Math.sign(value)*Math.sqrt(Math.abs(value))
 steering.style.setProperty('--position',position.toFixed(1)+'%')
 if(steering.getAttribute('aria-valuenow')!==String(degrees)){
  steering.setAttribute('aria-valuenow',degrees)
  steering.setAttribute('aria-valuetext',degrees?Math.abs(degrees)+' degrees '+(degrees<0?'port':'starboard'):'Centered')
  $('deflection').textContent=Math.abs(degrees)+'°'
 }
}
function slide(e){
 if(!helm?.slider||helm.id!==e.pointerId)return
 const track=steering.querySelector('i').getBoundingClientRect()
 const x=clamp(2*(e.clientX-track.left)/track.width-1,-1,1)
 helm.value=x*Math.abs(x)
 updateSteering()
}
steering.onpointerdown=e=>{
 if(e.button!==0||helm)return
 steering.setPointerCapture(e.pointerId)
 helm={slider:true,id:e.pointerId,value:0}
 slide(e)
}
steering.onpointermove=slide
steering.oncontextmenu=e=>e.preventDefault()
steering.onpointerup=steering.onpointercancel=steering.onlostpointercapture=e=>{
 if(helm?.slider&&helm.id===e.pointerId)helm=null
}
steering.onkeydown=e=>{
 const sign={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
 if(!sign||helm&&!helm.keyboard)return
 e.preventDefault();e.stopPropagation()
 const value=clamp((helm?.value??0)+sign/35,-1,1)
 helm={slider:true,keyboard:true,value}
}
steering.onkeyup=steering.onblur=()=>{if(helm?.keyboard)helm=null}
function helmAtScreen(pointer){
 const project=p=>{
  p.applyMatrix4(wheel.matrixWorld).project(cam)
  return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2,p.z]
 }
 if(small){
  const [x,y,z]=project(new T.Vector3(0,.041,-1.23))
  const [u,v]=project(new T.Vector3(0,.01,-.27))
  const dx=u-x,dy=v-y
  const f=clamp(((pointer.clientX-x)*dx+(pointer.clientY-y)*dy)/(dx*dx+dy*dy||1),0,1)
  return [x+f*dx,y+f*dy,z>1||z< -1?0:20]
 }
 const [x,y,z]=project(new T.Vector3()),[u,v]=project(new T.Vector3(.61,0,0))
 return [x,y,z>1||z< -1?0:Math.hypot(u-x,v-y)]
}
function startDrag(e){
 const dial=e.currentTarget===$('dial')
 // Ashore, a drag anywhere on the scene looks around.
 if(walker&&!dial){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 if(!dial&&view===3&&!sight&&e.pointerType==='touch'){
  // Reserve touches on the shore scene for the camera, even over the boat.
  if(drag?.second)return
  canvas.setPointerCapture(e.pointerId)
  if(drag?.shore){
   drag.second=touchPoint(e)
   drag.scale=zoom*span(drag,drag.second)
  }else drag={...touchPoint(e),shore:true}
  return
 }
 const bounds=$('dial').getBoundingClientRect()
 let [cx,cy,r]=dial?[bounds.x+bounds.width/2,bounds.y+bounds.height/2,bounds.width/2]:helmAtScreen(e)
 const dx=e.clientX-cx,dy=e.clientY-cy
 e.currentTarget.setPointerCapture(e.pointerId)
 if(dial||(!sight&&r>0&&Math.hypot(dx,dy)<Math.max(18,r*1.24))){
  helm={id:e.pointerId,cx,cy,r,angle:Math.atan2(dy,dx),value:rudder,initial:rudder,horizontal:small||Math.hypot(dx,dy)<r*.45,start:e.clientX}
 }else drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
function move(e){
 if(drag?.second&&(drag.id===e.pointerId||drag.second.id===e.pointerId)){
  const point=drag.id===e.pointerId?drag:drag.second
  point.x=e.clientX;point.y=e.clientY
  if(view===3&&!sight)zoom=shoreZoom(drag.scale/span(drag,drag.second))
  return
 }
 if(helm?.id===e.pointerId){
  const h=helm,angle=Math.atan2(e.clientY-h.cy,e.clientX-h.cx)
  const delta=angle-h.angle
  h.value=clamp(h.horizontal?h.initial+(small?-1:1)*(e.clientX-h.start)/Math.max(42,h.r):h.value+Math.atan2(sin(delta),cos(delta))/(1.28*PI),-1,1)
  h.angle=angle
 }else if(drag?.id===e.pointerId){
  if(sight){
   const factor=60/magnification/innerHeight
   sightYaw=degrees(sightYaw-(e.clientX-drag.x)*factor)
   sightAlt=clamp(sightAlt+(e.clientY-drag.y)*factor,-65,89)
   drag.x=e.clientX;drag.y=e.clientY;return
  }
  if(walker){
   walker.a=degrees(walker.a-(e.clientX-drag.x)*.16)
   walker.pitch=clamp(walker.pitch+(e.clientY-drag.y)*.003,-1.2,1.2)
   drag.x=e.clientX;drag.y=e.clientY;return
  }
  yaw+=(e.clientX-drag.x)*.006
  elev=clamp(elev+(e.clientY-drag.y)*.004,view===1?-.89:.075,1.48)
  drag.x=e.clientX;drag.y=e.clientY
 }
}
for(const el of [canvas,$('dial')]){
 el.onpointerdown=startDrag;el.onpointermove=move
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(helm?.id===e.pointerId)helm=null
  // Resume orbiting from the remaining finger's latest position.
  if(drag?.id===e.pointerId)drag=drag.second?{...drag.second,shore:true}:null
  else if(drag?.second?.id===e.pointerId)drag.second=null
 }
}
canvas.onwheel=e=>{if(view===3)zoom=shoreZoom(zoom+e.deltaY*.32);else if(view!==1)zoom=clamp(zoom+e.deltaY*.02*vessel.size,14*vessel.size,78*vessel.size)}
canvas.ondblclick=()=>{if(sight||walker)return;view=3;changeCamera()}
