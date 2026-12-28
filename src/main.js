import {lakeClock} from './sim/ship-clock.js'
import {motionLook} from './ui/device.js'
import {feedback} from './sim/device.js'
import {offlineLakes} from './ui/offline.js'
import {gaugePanel} from './ui/gauges.js'
import {pilot} from './sim/pilot.js'
import {overload,tipped} from './sim/capsize.js'
import {drop,recover} from './sim/recovery.js'
import {approach,docking} from './sim/docking.js'
import {adventures,adventureFor,reached,dockHint} from './sim/adventures.js'
import {racing} from './ui/racing.js'
import {passage,gates,sailLeg} from './sim/circuit.js'
import {kite} from './sim/spinnaker.js'
import {spinnaker} from './boats/spinnaker.js'
import {saloon,stations} from './boats/saloon.js'
import {compass,path,buttonText} from './ui/instruments.js'
import {drawChart} from './ui/plotter.js'
import {audioMixer} from './audio/audio-mixer.js'
import {bindHelm} from './ui/helm-input.js'
import {liftBridge} from './sim/lift.js'
import {buildPortage} from './places/portage.js'
import {sailPlan} from './ui/sail-plan.js'
import {lakeConditions,windField,dropAnchor,dockNear,swing,hullResponse} from './world/lake-effects.js'
import {depthAlarm} from './sim/depth-alarm.js'
import {lookout,describe} from './sim/collision.js'
import {display as unit,setUnits,choices,clean as cleanUnits} from './sim/units.js'
import {showWaypoint} from './sim/waypoint.js'
import {shore} from './world/shoreline.js'
import {harborFrame,walkable,town} from './places/harbor.js'
import * as bayfield from './places/bayfield.js'
import * as island from './places/raspberry.js'
import {alongside,oldBerth} from './places/berth.js'
import {rigLines} from './world/dock-lines.js'
import {downtown} from './world/skyline.js'
import {params,waters,fleet,lakeId,lake,inland,vesselId,vessel,small,feetWarning} from './places/voyage.js'
import {bindChartInput} from './ui/chart-input.js'
import {loadSettings,saveSettings,loadSail,saveSail,clearSail,loadPassages,savePassages,loadRoutes,saveRoutes} from './ui/logbook.js'
import {tally,entry,entries,duration} from './sim/passages.js'
import {lesson} from './sim/lesson.js'
import {polars,targetSpeed} from './sim/polar.js'
import {droplets,strength} from './world/lens.js'
import {starts,segments,lights,gap,inBounds,bounds,onLand} from './places/geography.js'
import {sound} from './places/sounder.js'
import {obstructed} from './sim/obstacles.js'
import {steer,sail,sailLimits,apparentWind} from './sim/sailing.js'
import {readings,windHistory} from './sim/compass.js'
import {showWind,toggleWind} from './ui/wind.js'
import {legProgress,groundTrack,nearestMark,removeMark,moveMark,routeLimit,routeBook,routeName,keepRoute,renameRoute,dropRoute} from './sim/route.js'
import {landing,stride,visit,flyback,whereabouts,eye as eyeHeight} from './places/ashore.js'
import '@fontsource-variable/inter'
import * as T from 'three'
import {scene,cam,sun as sunlight,water,seaMotion,environment,soar,updateLand,reflectEvery,shadowSize,sceneDetail,reflectSky,PI,rad,sin,cos,abs} from './world/world.js'
import {levels,lower,frameWatch} from './sim/quality.js'
import {refinish} from './world/materials.js'
import {boat,rig,wheel} from './boats/yacht.js'
import {setCrew} from './boats/hobie.js'
import {side as hullOffset} from './boats/hobie-plan.js'
import {createIcons,VolumeX,Volume2,Camera,Settings,Pause,Maximize2,Sailboat,Gauge,Wind,Waves,X,Radar,ChevronDown,Binoculars,Thermometer,Droplets,Clock,Fan,LockKeyhole,Compass,Anchor,Footprints} from 'lucide'
const $=id=>document.getElementById(id)
// Promotion copies the preview bytes unchanged. Only the URL tells us the destination.
const pages=location.hostname==='nurkkala.github.io'
const site=window.sailingAssets||location.protocol==='file:'?'Offline':
 pages?(location.pathname.startsWith('/sailing-sim/preview/')?'Preview':'Production'):'Local'
const revision=__BUILD_REVISION__,buildLink=$('buildRevision')
$('buildSite').textContent=site+' build'
buildLink.textContent=revision?revision.slice(0,7)+(revision.endsWith('+')?'+':''):'unknown'
if(revision){
 buildLink.title=revision
 if(pages&&!revision.endsWith('+'))buildLink.href='https://github.com/nurkkala/sailing-sim/commit/'+revision
}
if(!$("scene").getContext("webgl2",{antialias:true,powerPreference:"high-performance"})){$("loading").textContent="To sail, open in a browser with WebGL 2 and hardware acceleration enabled."}
const renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'high-performance'})
// Highlights roll off as they do on film, leaving ordinary colours as they are.
renderer.toneMapping=T.NeutralToneMapping
renderer.shadowMap.enabled=true
// The most device pixels drawn for each CSS pixel. The graphics quality setting moves it.
let pixelCap=1.6
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=sight?60/magnification:walker?(cam.aspect<.7?78:66):view===4?(cam.aspect<.7?86:68):view===1?(cam.aspect<.7?75:68):cam.aspect<.9?61:49
 // Preserve depth precision on distant streets. Only the cockpit, walking
 // and interior cameras need to see objects within arm's reach.
 cam.near=sight||walker||view===1?.15:view===4?.035:Math.min(2,3*vessel.size)
 cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(pixelCap,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),wrap=a=>((a%360)+360)%360
let x,z,a,speed,heel,t,view,yaw,elev,zoom,turn,wind,relative,notice,depth
const city=lakeId==='harriet',skylineStart=city&&params.get('view')==='skyline'
let pilotMode='off',pilotAdvice=''
const dinghy=vesselId==='sunfish'||vesselId==='sloop'
let overloadTime=0,capsized=0
const practice=lakeId==='apostles'&&vesselId==='cutter'&&['upwind','downwind'].includes(params.get('dock'))?params.get('dock'):null
const adventure=practice?null:adventureFor(params.get('adventure'),lakeId,vesselId)
const temporary=!!(practice||adventure)
let completed=false
let dockResult=''
let cabin
const cabinView=$('cabinView')
for(const [name] of stations)cabinView.add(new Option(name))
cabinView.add(new Option('Back on deck'))
function visitCabin(i){
 cabinView.selectedIndex=(i+stations.length)%stations.length
 yaw=elev=0
}
cabinView.onchange=()=>{
 if(cabinView.selectedIndex===stations.length)changeCamera()
 else visitCabin(cabinView.selectedIndex)
 cabinView.blur()
}
$('prevCabin').onclick=()=>visitCabin(cabinView.selectedIndex-1)
$('nextCabin').onclick=()=>visitCabin(cabinView.selectedIndex+1)
$('below').hidden=vesselId!=='cutter'
$('below').onclick=()=>{
 panel.close()
 if(view===4){changeCamera();return}
 cabin??=saloon(scene)
 view=4;visitCabin(0)
 document.body.classList.remove('cockpit')
 resize()
}
let keys={},panel=$('panel'),rudder=0,helm=null,locationId=skylineStart?1:0
const trims=[38,27,22],angles=[0,0,0],loose=[0,0,0],sailKeys=['ws','rf','tg']
const fly=['cutter','sloop'].includes(vesselId)?spinnaker(boat,small):null
let chute=kite(),flying
$('kiteRig').hidden=!fly
function setKite(saved){
 chute=kite(saved)
 flying=null
 $('kiteUp').checked=chute.up
 $('kiteTrim').value=chute.trim
 $('kiteAngle').textContent=chute.trim+'°'
}
$('kiteUp').onchange=()=>{chute.up=$('kiteUp').checked;saveLog(true)}
$('kiteTrim').oninput=()=>{
 chute.trim=+$('kiteTrim').value
 $('kiteAngle').textContent=chute.trim+'°'
 saveLog(true)
}
const power=[0,0,0]
const ideal=[38,27,22]
// Each sail is raised or doused on its own. hoist follows as the sail goes up or comes down.
const raised=[true,true,true],hoist=[1,1,1]
let reef=0,jibArea=1,heelTime=0
const plan=sailPlan(vesselId,vessel.name,raised,()=>show('sailPlan'),()=>panel.close(),()=>{
 aimed=-Infinity
 saveLog(true)
})
const mixer=audioMixer({vessel,small,lakeId,lights})
const shoal=depthAlarm()
let feel
// Totals for the sail in progress and the kept entries for finished ones.
let voyageLog=tally(),passages=entries(loadPassages())
// The guided first sail, and whether it has been offered on this device.
const tutor=lesson()
// Only the outer face of the island pier takes visitors.
const port=inland?null:bayfield,piers=shore?.docks||port?.docks||null
function dockHere(x,z,a){
 if(port&&island.nearby(x,z))return island.dockSide(x,z)>island.halfWidth?dockNear(island.docks,x,z,a,small):null
 return dockNear(piers,x,z,a,small)
}
function stepOff(){
 if(!port||!mooring?.dock)return null
 return tied?.island?island.landing(x,z):landing(port,x,z)
}
function shoreName(p){
 return tied?.island?island.location(p):whereabouts(port,town,p)||'Bayfield'
}
// Someone walking ashore: where they stand and face, or null while everyone is aboard. feet: the walking keys held.
const lines=port?rigLines(scene,boat,vesselId):null
let tied=null,walker=null,destination=null,returning=null
const feet={a:0,d:0,w:0,s:0,fast:false}
const lift=lakeId==='portage'?liftBridge(!small):null
const moveSpan=lift?buildPortage(scene,inland):null
const hazards=lift?lift.banks:port?[...port.hazards,...island.hazards]:piers,clearance=small?5:12
const clearOfObstacles=(u,v)=>!obstructed(hazards,clearance,u,v)
// The catamaran's crew: 0 sitting in on the trampoline, .5 hiked on the windward hull, 1 out on the trapeze.
const crewPlaces=[[0,'In'],[.5,'Hiked'],[1,'Trapeze']]
let crewPlace=1
// A hook for the tests: ?warp=8 runs the simulation clock eight times faster, so a test need not wait in real time
// for a boat to stop or a vessel to pass. Rendering, input and on-screen timers are unaffected.
const warp=clamp(+params.get('warp')||1,1,20)
const ashoreOn=adventure?.ashore||params.get('ashore')==='1'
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

// The motor is off, or running at one of these orders. It starts in neutral.
const orders=[[-1,'Full astern'],[-.5,'Slow astern'],[0,'Neutral'],[1/3,'Slow ahead'],[2/3,'Half ahead'],[1,'Full ahead']],neutral=2
let motor=false,order=neutral,motorTimer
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
$('bayfieldCredit').hidden=!port
if(inland){
 $('chartNote').textContent=lake.note
 $('sounder').title=lake.note
 if(shore||lift){
  const link=document.createElement('a')
  link.textContent='Map sources'
  link.href='https://github.com/nurkkala/sailing-sim/blob/main/CHARTS.md#'+(lift?'portage-lake':city?'lake-harriet-shore':'dowling-lake-shore')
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
// Switching trips keeps the original return destination.
const back={lake:temporary&&params.get('backLake')||lakeId,boat:temporary&&params.get('backBoat')||vesselId}
for(const item of adventures){
 if(item===adventure)continue
 const button=document.createElement('button')
 button.dataset.adventure=item.id
 button.dataset.lake=item.lake
 button.innerHTML='<i data-lucide="'+item.icon+'"></i><b></b><span></span>'
 button.querySelector('b').textContent=item.title
 button.querySelector('span').textContent=item.brief
 button.onclick=()=>{
  if(!temporary){
   saveLog(true)
   if(storageWarning&&!confirm('Could not save this sail. Start the adventure anyway?'))return
  }
  const url=new URL(location.href)
  url.search=new URLSearchParams({lake:item.lake,boat:item.boat,adventure:item.id,backLake:back.lake,backBoat:back.boat})
  location.assign(url)
 }
 $('adventureList').append(button)
}
offlineLakes(waters,updateLaunch)
let choseBoat=false
function updateLaunch(){
 $('launch').disabled=!!$('water').selectedOptions[0]?.disabled
 let missing=false
 for(const button of $('adventureList').children){
  button.disabled=$('water').querySelector('[value="'+button.dataset.lake+'"]').disabled
  if(button.disabled)missing=true
 }
 $('adventureOffline').hidden=!missing
 $('boatInfo').textContent=fleet[$('vessel').value].description
}
$('water').onchange=()=>{
 if(!choseBoat)$('vessel').value=waters[$('water').value].defaultBoat
 updateLaunch()
}
$('vessel').onchange=()=>{choseBoat=true;updateLaunch()}
for(const el of document.querySelectorAll('[data-approach]'))el.onclick=()=>{
 const url=new URL(location.href)
 url.search=new URLSearchParams({lake:'apostles',boat:'cutter',weather:'clear',dock:el.dataset.approach,backLake:lakeId,backBoat:vesselId})
 location.assign(url)
}
$('dockRetry').onclick=$('replayAdventure').onclick=()=>location.reload()
$('dockExit').onclick=$('exitAdventure').onclick=()=>{
 const url=new URL(location.href)
 url.search=new URLSearchParams(back)
 location.assign(url)
}
if(temporary){
 document.body.classList.add(practice?'docking':'adventuring')
 if(adventure?.goal==='station')document.body.classList.add('stationTrip')
 $('dockScore').hidden=!practice
 $('launch').textContent=practice?'Leave practice and sail':'Leave adventure and sail'
 $('launch').setAttribute('aria-describedby','launchNote')
 $('launchNote').hidden=false
 $('moveBoat').disabled=$('go').disabled=true
}
if(adventure){
 document.title=adventure.title+' · Sailing Sim'
 $('lakeTitle').textContent=adventure.area
 $('vesselTitle').textContent='Adventure · Menu'
 const header=document.querySelector('header')
 header.title=adventure.title+' · Replay or return to your sail'
 header.setAttribute('aria-label',header.title)
 $('outing').hidden=false
 $('outingTitle').textContent=adventure.title
 $('outingBrief').textContent=adventure.brief
 $('pauseName').textContent=adventure.title
 $('break').querySelector('.reset').textContent='Replay adventure'
}
$('launch').onclick=()=>{
 const url=new URL(location.href)
 const water=$('water').value,boatId=$('vessel').value
 url.search=new URLSearchParams({lake:water,boat:boatId})
 // Leaving a temporary trip opens the regular sail without replacing its route or weather.
 if(temporary)return location.assign(url)
 if($('scenario').value!=='showers')url.searchParams.set('weather',$('scenario').value)
 if(traffic.mode!=='sim')url.searchParams.set('traffic',traffic.mode)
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

const field=windField(segments,shore?.trees,shore?.terrain.verts)
const conditions=lakeConditions(field)
let resetWake=true,resetSea=true,mooring=null,hardContact=0
$('reduced').checked=matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches
let wx,sky,epoch,simTime=0,passageRate=1,liveStatus='',lastRequest=0,fetching=false,abort,weatherFailed=false
let drill=null
let buoy=null
const float=new T.Group()
const orange=new T.MeshBasicMaterial({color:0xff5614})
const ball=new T.Mesh(new T.SphereGeometry(.42,18,12),orange)
const pole=new T.Mesh(new T.CylinderGeometry(.035,.035,1.6),new T.MeshBasicMaterial({color:0xffffff}))
pole.position.y=.8
const pennant=new T.Mesh(new T.BoxGeometry(.56,.32,.06),orange)
pennant.position.set(.26,1.45,0)
float.add(ball,pole,pennant)
float.name='Recovery buoy'
float.visible=false
scene.add(float)
function practiceBuoy(target){
 buoy=target
 float.visible=!!buoy&&!buoy.done
 $('buoyReport').hidden=$('endBuoy').hidden=!buoy
 $('dropBuoy').textContent=buoy?'Retry pickup · Drop another buoy':'Drop recovery buoy'
}
$('dropBuoy').onclick=()=>{
 const target=drop(x,z,a)
 if(!openWater(target.x,target.z)){
  $('dropBuoy').textContent='Need 14 m of open water astern · Retry'
  return
 }
 practiceBuoy(target)
 lookToward(target.x,target.z,1)
}
$('endBuoy').onclick=()=>practiceBuoy(null)
function pickupReport(){
 const time=Math.floor(buoy.elapsed/60)+':'+String(Math.floor(buoy.elapsed%60)).padStart(2,'0')
 const result=buoy.done?'Recovered':buoy.range<=5?'Slow down':'Buoy '+unit.distance(buoy.range)
 return result+' · '+time+' · Closest '+buoy.closest.toFixed(1)+' m'
}
let sight=false,magnification=7,sightYaw=0,sightAlt=0,fix=null
let zoomLevel=0,panX=0,panZ=0,helmPlot=null
const chartView=()=>({zoomLevel,panX,panZ})
const maxZoom=lift?6:inland?4:8
let moving=false,movePoint=null,moveIndex=-1
// The waypoint selected on the chart, whether it is being moved, and where to: [u,v,allowed].
let picked=-1,shifting=false,shiftTo=null
// Routes kept by lake, and one of them being looked at before it replaces the working route.
let saved=routeBook(loadRoutes()),offered=null
const racingUI=racing(scene,(u,v)=>openWater(u,v)&&sound(u,v)>vessel.draft,()=>({x,z,time:simTime}),()=>chart(true),()=>panel.close(),()=>lakeConditions(field))
let circuit=null
let waypoints=[],track=[],chartTransform,underway=false,plotWarningUntil=0
// legFrom is where the leg to the next waypoint began: the last mark passed, or the boat when the leg was set.
let legFrom=null,progress=null
const overGround=groundTrack()
const windLog=windHistory(),limits=sailLimits(vessel)
let savedClock
const {epoch:toEpoch,read:clockAt,localTime}=lakeClock(lakeId)
function lakeEpoch(){return toEpoch($('dateTime').value)}
let clockSecond,clockReading,clockRate=1
function updateClock(now){
 const real=$('clockMode').value==='now',rate=real?0:passageRate*warp
 const second=Math.floor(now/1000)
 if(second===clockSecond&&clockRate===rate)return
 clockSecond=second;clockRate=rate
 clockReading=clockAt(now)
 const {time,date,zone}=clockReading,mode=real?'Real':'Sim '+rate+'×'
 const button=$('shipClock')
 button.classList.toggle('real',real)
 button.title=date+' · '+zone+' · '+(real?'Real time':'Simulated time')+' · Set clock'
 buttonText('clock',time)
 buttonText('clockRate',mode)
 buttonText('clockZone',zone)
 buttonText('plotClock',date+' · '+time+' '+zone+' · '+mode)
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
  liveStatus=localTime(wx.observed)+(lift?' ET':' CT')
 }catch{
  if(token.signal.aborted)return
  weatherFailed=true
  liveStatus=wx.observed?'Last data · '+localTime(wx.observed)+(lift?' ET':' CT'):'Weather unavailable · holding previous conditions'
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
 racingUI.mode(mode)
 traffic.set(mode,$('feed').value)
 traffic.update(simTime,racingUI.fleet)
}
$('traffic').onchange=()=>{
 setTraffic($('traffic').value)
 const url=new URL(location.href)
 url.searchParams.set('traffic',traffic.mode)
 if(location.protocol!=='file:')history.replaceState(null,'',url)
 saveLog()
 $('traffic').blur()
}
$('connect').onclick=()=>setTraffic('hub')
$('dateTime').onchange=()=>{epoch=lakeEpoch()-simTime*1000;updateSky()}
$('clockMode').onchange=()=>{savedClock=null;$('dateTime').disabled=$('clockMode').value==='now';$('dateTime').onchange()}
function updateSky(){
 const now=dateNow()
 updateClock(now)
 sky=skyAt(now,x,z)
 nightMode()
 const angle=obj=>bearing(obj.bearing)+' · '+Math.round(obj.alt)+'° alt'
 $('ephemeris').textContent='Sun '+angle(sky.sun)+'  /  Moon '+angle(sky.moon)+' · '+Math.round(100*sky.phase)+'% lit'
}
function binoculars(on){
 sight=on
 document.body.classList.toggle('sighting',on)
 $('optics').hidden=!on;boat.visible=!on
 if(on){sightYaw=walker?walker.a:a;sightAlt=0;toggleRadar(false);toggleWind(false)}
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
 $('condition').textContent=(live?(weatherFailed?'Offline · ':wx.observed?'Current · ':'Loading · '):'')+wx.condition+(traffic.mode!=='sim'?' · '+traffic.message:'')
 if(sight){
  $('bearing').textContent=bearing(sightYaw+sky.gridAngle)+' T'
  for(const body of ['sun','moon']){
   const obj=sky[body]
   $(body+'Sight').textContent=(body==='sun'?'Sun ':'Moon ')+bearing(obj.bearing)+' / '+Math.round(obj.alt)+'°'
   $(body+'Sight').disabled=obj.alt<0
  }
  $('skyTime').textContent=localTime(now)+(lift?' ET':' CT')+' · Moon '+Math.round(100*sky.phase)+'% lit · Drag to scan'
 }
 if(!drill)radar(wx,traffic,x,z,a,t,liveStatus)
}

function initialYaw(){
 if(adventure?.yaw!==undefined)return adventure.yaw
 // Show the Sunfish from the windward side with the full hull in view.
 if(lift)return -.11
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
function tieUp(){
 mooring={dock:true}
 if(!port)return
 tied=alongside(vesselId,x,z,a)
 ;({x,z,a}=tied)
 depth=sound(x,z)
 heel=0
}
function restart(){
 windLog.reset();toggleWind(false)
 feel=feedback()
 setPilot('off')
 overloadTime=capsized=0
 $('rightBoat').hidden=true
 $('moveBoat').disabled=temporary
 if(drill)fixDrill(false)
 practiceBuoy(null)
 racingUI.reset()
 circuit=null
 setKite()
 hail='';hailUntil=0
 rain.clear()
 if(tutor.active||tutor.finished)endLesson()
 mooring=null;hardContact=0;resetWake=resetSea=true
 if(walker){walker=returning=helmPlot=null;document.body.classList.remove('returning');document.body.classList.remove('ashore')}
 windEdited=false
 mixer.reset()
 shoal.reset()
 const [,east,south,heading]=starts[locationId]
 x=east;z=south;a=heading
 if(temporary){
  const preset=adventure||approach(practice)
  ;[x,z]=preset.start||[preset.x,preset.z]
  a=preset.heading
  if(adventure?.mode==='moored')tieUp()
  $('direction').value=preset.direction
  $('strength').value=preset.wind??9
  $('scenario').value='clear'
  $('clockMode').value='sim'
  $('dateTime').disabled=false
  $('auto').checked=true
  $('rate').value='1'
 }
 lift?.step(x,z,0,true)
 panX=panZ=zoomLevel=0
 epoch=lakeEpoch();simTime=0;track=[[x,z]];waypoints=[];fix=null;$('marked').textContent=''
 legFrom=progress=null;overGround(x,z,0,true)
 setWeather($('scenario').value);updateSky();traffic.update(simTime,racingUI.fleet)
 t=turn=rudder=0;helm=null;speed=small?3.2:6.3;heel=10;wind=+$('strength').value
 relative=wrap(+$('direction').value-a+180)-180
 view=0;yaw=initialYaw();elev=adventure?.elev??(vesselId==='sunfish'?.32:.256);zoom=vessel.zoom;notice='';depth=sound(x,z)
 document.body.classList.remove('cockpit');resize()
 trims.splice(0,3,38,27,22)
 for(let i=0;i<sailsCount;i++)angles[i]=-Math.sign(relative)*trims[i]
 raised.fill(true);hoist.fill(1);setMotor(false)
 if(adventure){
  if(adventure.mark)waypoints.push([...adventure.mark,1])
  if(adventure.mode!=='sail'){
   raised.fill(false);hoist.fill(0);angles.fill(0)
   speed=heel=0
   if(adventure.mode==='motor'){setMotor(true,neutral+1);speed=vessel.motor*orders[order][0]}
  }
 }
 reef=heelTime=0;jibArea=1;plan.restore()
}
function motorLock(){
 if(practice)return 'Exit docking practice to use the motor'
 if(capsized)return 'Right the boat to start the motor'
 if(walker)return 'Back aboard first, then cast off'
 if(mooring&&view===4)return mooring.dock?'Back on deck, then cast off':'Back on deck, then weigh anchor'
 if(mooring)return mooring.dock?'Cast off to start the motor':'Weigh anchor to start the motor'
 return ''
}
function motorButton(){
 const button=$('motor'),reason=motorLock(),title=reason||(motor?'Stop':'Start')+' the motor'
 if(button.title===title)return
 // Keep the button focusable and tappable so it can explain the lock.
 button.title=title
 button.setAttribute('aria-disabled',!!reason)
 $('motorHint').textContent=''
}
function setMotor(on,to=neutral){
 const reason=on&&motorLock()
 if(reason){
  $('motorHint').textContent=reason
  clearTimeout(motorTimer)
  motorTimer=setTimeout(()=>$('motorHint').textContent='',4000)
  return
 }
 motor=on;order=on?clamp(to,0,orders.length-1):neutral
 $('motor').setAttribute('aria-pressed',on)
 motorButton()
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
 if(capsized||i>=sailsCount)return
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
const gaugeLayout=gaugePanel(stored.gauges,()=>saveLog())
$('capsizeRow').hidden=!dinghy
$('capsize').checked=!!stored.capsize
$('capsize').onchange=()=>saveLog()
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
 shadowSize(quality.shadow);sceneDetail(name==='low'?0:name==='high'?2:1)
 scene.traverse(o=>{const f=o.userData.forest;if(f)o.geometry.setDrawRange(0,quality.trees<1?f.half:f.all)})
 slowFrames.reset()
}
const chosenQuality=()=>$('graphics').value==='auto'?(neededLow?'low':'balanced'):$('graphics').value
function frameNote(){
 const auto=$('graphics').value==='auto'
 $('frameNote').textContent=(auto?'Now '+levels[qualityName].label+(neededLow?', lowered to keep sailing smooth':'')+'. ':'')+(frameMs?'About '+Math.round(frameMs)+' ms a frame, '+Math.round(1000/frameMs)+' a second.':'')
}
$('graphics').onchange=()=>{if($('graphics').value!=='auto')neededLow=false;setQuality(chosenQuality());frameNote();saveLog()}
const vibration=$('haptics')
vibration.parentElement.hidden=typeof navigator.vibrate!=='function'
vibration.checked=!!stored.haptics
vibration.onchange=()=>{feel=feedback();saveLog()}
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
 if(temporary)return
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
 const layout=gaugeLayout.choice()
 if(layout)settings.gauges=layout
 if($('capsize').checked)settings.capsize=true
 if(lessonSeen)settings.lesson=true
 if(traffic.mode!=='sim')settings.traffic=traffic.mode
 if($('cues').checked)settings.cues=true
 if(vibration.checked)settings.haptics=true
 if(neededLow)settings.slow=true
 if(Object.keys(winds).length)settings.wind=winds
 if($('heelAlert').checked)settings.heelAlert=true
 if($('lensDrops').checked)settings.lens=true
 if($('textSize').value!=='1')settings.text=+$('textSize').value
 const preferencesSaved=saveSettings(settings)
 // Preserve deliberate wind changes even before the first five seconds.
 if(showcase||leaving||(force!==true&&simTime<5&&!waypoints.length&&!fix&&!windEdited&&!mooring))return
 const storedTrip=saveSail(lakeId,vesselId,{capsized,circuit,kite:fly?chute:undefined,weather:weatherLabel(),reef:plan.level,jibArea:plan.jib,x,z,a,speed,simTime,epoch,locationId,trims,waypoints,track,totals:voyageLog.totals,fix,leg:legFrom,raised,motor,mooring,strength:+$('strength').value,direction:+$('direction').value,throttle:orders[order][0]})
 if((!preferencesSaved||!storedTrip)&&!storageWarning)say('Could not save progress · Check browser storage')
 storageWarning=!preferencesSaved||!storedTrip
}
function resume(log){
 if(!log)return
 if(!starts[log.locationId]||!inBounds(log.x,log.z)||onLand(log.x,log.z)||sound(log.x,log.z)===null){clearSail(lakeId,vesselId);return}
 if(fly)setKite(log.kite)
 locationId=log.locationId
 if(!inland)circuit=log.circuit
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
  if(m.dock){
   if(dockHere(x,z,a)?.alongside)tieUp()
   else if(port){
    const prior=oldBerth(x,z,a)
    if(prior){[x,z,a]=prior;tieUp()}
   }
  }else if(inBounds(m.x,m.z)&&!onLand(m.x,m.z)&&Math.hypot(m.x-x,m.z-z)<=m.radius+.01)mooring=m
 }
 // The saved throttle is matched to the nearest order.
 setMotor(log.motor,orders.reduce((best,[value],i)=>abs(value-log.throttle)<abs(orders[best][0]-log.throttle)?i:best,neutral))
 relative=wrap(+$('direction').value-a+180)-180
 for(let i=0;i<sailsCount;i++)angles[i]=-Math.sign(relative)*trims[i]*hoist[i]
 depth=sound(x,z);yaw=initialYaw();lift?.step(x,z,0,true)
 if(fix)$('marked').textContent='Marked '+bearing(fix.brg)+' T on chart'
 // Weather is rebuilt around the boat's restored position.
 setWeather($('scenario').value);updateSky();traffic.update(simTime,racingUI.fleet)
 if(dinghy&&log.capsized&&!mooring){
  tip(log.capsized)
  heel=85*capsized
 }else hail='Resumed your last sail'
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
const trafficMode=adventure?'sim':params.get('traffic')??stored.traffic
if(['hub','public'].includes(trafficMode)){
 $('traffic').value=trafficMode
 setTraffic($('traffic').value)
}
fitLamps(boat,11.6*vessel.size,15.6*vessel.size)
restart()
setQuality(chosenQuality())
if(!temporary&&!showcase)resume(loadSail(lakeId,vesselId))
if((shore||lift)&&params.get('view')==='shore')shoreView()
if(skylineStart)skylineView()
function skylineView(){
 if(panel.open)panel.close()
 if(!sight)binoculars(true)
 sightYaw=degrees(Math.atan2(downtown[0]-x,z-downtown[1])/rad)
 sightAlt=1.3
}
$('skylineView').hidden=$('skylineSight').hidden=!city
$('skylineView').onclick=$('skylineSight').onclick=skylineView
if(adventure?.sight){
 const target=adventure.sight
 $('landmarkSight').hidden=false
 $('landmarkSight').textContent=target.name
 $('landmarkSight').onclick=()=>{
  const dx=target.x-(walker?.x??x),dz=(walker?.z??z)-target.z
  sightYaw=degrees(Math.atan2(dx,dz)/rad)
  sightAlt=Math.atan2(target.height-(walker?walker.y+eyeHeight:3.35),Math.hypot(dx,dz))/rad
 }
}
const input=k=>keys[k]?1:0
function dockReport(){
 const p=docking(x,z,a,speed)
 return Math.round(p.angle)+'° off · '+p.knots.toFixed(1)+' kn'
}
function berth(){
 if(practice){
  const p=docking(x,z,a,speed)
  return {title:'Tie up',dock:true,ok:!dockResult&&p.ready,hint:dockResult||dockReport()}
 }
 const pier=dockHere(x,z,a)
 const slow=abs(speed)<=1
 if(mooring)return {title:mooring.dock?'Cast off':'Weigh anchor',hint:mooring.dock?'Secured alongside':(notice==='Anchor dragging'?'Dragging · ':'')+mooring.rode+' m of rode',ok:true}
 if(pier)return {title:'Tie up',dock:true,ok:slow&&pier.alongside&&t>=hardContact,
  hint:t<hardContact?'Hard contact · Wait for boat to settle':!slow?'Slow to '+slowest():!pier.alongside?'Align alongside the pier':'Ready alongside'}
 const ok=slow&&depth!==null&&depth>vessel.draft&&clearOfObstacles(x,z)
 return {title:'Drop anchor',ok,hint:!slow?'Slow to '+slowest()+' to anchor':!ok?'Find deeper water clear of docks':dropAnchor(x,z,depth,small).rode+' m of rode'}
}
// Step onto the dock she is tied to, or come back aboard from wherever the walk has led.
function setAshore(on,instant=false){
 if(!on&&!instant&&!returning&&walker&&mooring?.dock&&!drill&&!calm.matches&&Math.hypot(walker.x-x,walker.z-z)>25){
  if(sight)binoculars(false)
  document.body.classList.add('returning')
  returning={start:performance.now(),from:{...walker},marker:walker}
  return
 }
 returning=null
 document.body.classList.remove('returning')
 if(on){
  if(!ashoreOn)return
  toggleWind(false)
  const spot=stepOff()
  if(!spot)return
  walker=spot
  shorePlaces()
 }else{
  walker=null
  // Walking can take the plotter several blocks away from the helm's last view.
  if(helmPlot&&mooring?.dock){
   if(drill)Object.assign(drill,helmPlot)
   else ({zoomLevel,panX,panZ}=helmPlot)
  }
  helmPlot=null
 }
 feet.fast=false
 for(const k of 'adws')feet[k]=0
 document.body.classList.toggle('ashore',!!walker)
 if(sight)binoculars(false)
 else resize()
}
function secure(){
 const b=berth()
 // The lines are cast off from on board.
 if(!b.ok||walker||capsized)return
 if(practice)dockResult='Secured · '+docking(x,z,a,speed).score+'/100 · '+dockReport()
 if(mooring)mooring=null
 else{
  setPilot('off')
  if(b.dock)tieUp()
  else mooring=dropAnchor(x,z,depth,small)
  setMotor(false);speed=turn=rudder=0;helm=null
 }
 notice='';hail='';saveLog(true)
 if(panel.open)chart(true)
}
$('secure').onclick=$('quickSecure').onclick=secure
$('quickAshore').onclick=()=>setAshore(!walker)
const paces=[['Walk',1],['Run',3],['Sprint',9]]
function walkPace(){
 return paces[Math.min((walker.pace||0)+Number(feet.fast),paces.length-1)]
}
$('quickRun').onclick=()=>{if(walker)walker.pace=((walker.pace||0)+1)%paces.length}
function applyMooring(dt){
 speed=turn=rudder=0
 if(mooring.dock){notice='Secured alongside';return}
 const p=swing(mooring,{x,z,a},dt,wind,wx.local.direction,small)
 const d=sound(p.x,p.z)
 const blocked=!inBounds(p.x,p.z)||d===null||d<vessel.draft||gap(p.x,p.z)<(small?4:10)||obstructed(lift?.lines||hazards,clearance,x,z,p.x,p.z)
 if(!blocked){x=p.x;z=p.z;a=p.a;depth=d;mooring=p.anchor}
 notice=blocked?'Swing obstructed · Weigh anchor':p.dragging?'Anchor dragging':'At anchor · '+mooring.rode+' m rode'
}
function signal(drive,haptics){
 const event=feel(a,relative,!mooring&&!motor&&raised[0]&&wind>0,speed,drive,notice.startsWith('Aground'))
 if(event==='tack')say('Tack complete')
 if(event&&haptics){
  try{navigator.vibrate(event==='tack'?45:150)}catch{}
 }
}
function tip(side){
 setPilot('off')
 capsized=side
 speed=turn=rudder=overloadTime=0
 setMotor(false)
 $('rightBoat').hidden=false
 $('moveBoat').disabled=true
 notice='Capsized'
 hail=''
}
$('rightBoat').onclick=()=>{
 capsized=heel=heelTime=0
 notice=''
 $('rightBoat').hidden=true
 $('moveBoat').disabled=false
 $('auto').checked=false
 for(let i=0;i<sailsCount;i++){
  trims[i]=maxTrim[i]
  angles[i]=-Math.sign(relative)*trims[i]*hoist[i]
 }
 resetInput()
 saveLog(true)
 say('Upright · Sheets eased · Trim in to sail')
}
function frameSettings(){
 return {capsize:dinghy&&$('capsize').checked,auto:$('auto').checked,rate:+$('rate').value,live:$('scenario').value==='live',direction:+$('direction').value,strength:+$('strength').value,heelAlert:$('heelAlert').checked,
  haptics:vibration.checked&&!vibration.parentElement.hidden&&!document.hidden}
}
function setPilot(mode){
 pilotMode=$('pilot').value=mode
 $('pilotRow').hidden=mode!=='heading'
 pilotAdvice=''
 $('course').classList.toggle('piloting',mode!=='off')
}
$('pilot').onchange=()=>{
 if($('pilot').value==='heading')$('pilotHeading').value=wrap(Math.round(a))
 setPilot($('pilot').value)
}
$('pilotHeading').onchange=()=>{
 $('pilotHeading').value=wrap(Math.round($('pilotHeading').valueAsNumber||0))
}
function simulate(dt,settings){
 // Walk in bounded steps even on slow displays. Passage speed only affects the boat.
 if(walker&&!returning)walker=stride(walker,{ahead:feet.w-feet.s,turn:feet.d-feet.a,speed:walkPace()[1]},dt,tied?.island?island.walkable:walkable)
 t+=dt
 if(capsized){
  heel+=(85*capsized-heel)*dt*3
  passageRate=1
  simTime+=dt
  if(!settings.live||wx.observed)wx.advance(dt,x,z,settings.direction,settings.strength)
  wx.local=conditions(dt,x,z,wx.wind,wx.direction,resetSea)
  resetSea=false
  wind=wx.local.wind
  relative=wrap(wx.local.direction-a+180)-180
  return
 }
 const controls={kite:fly?chute:null,rudder:helm?helm.value:input('d')-input('a'),manual:sailKeys.map(([haul,ease])=>input(ease)-input(haul)),auto:settings.auto,rate:settings.rate,reef:plan.level,jibArea:plan.jib,raised,engine:motor,throttle:orders[order][0],crew:crewPlaces[crewPlace][0]}
 const env={boat:{drive:vessel.drive,draft:vessel.draft,limit:vessel.limit,motor:vessel.motor,small,maxTrim,balance:!!plan.max,cat:vessel.cat},wind,direction:wx.direction,inland,feetWarning:alarmFeet||feetWarning,gap,sound,inBounds,docks:hazards,open:!!port}
 if(pilotMode!=='off'){
  const command=pilot(pilotMode,{x,z,a,turn,speed,heading:+$('pilotHeading').value,mark:waypoints[0],
   manual:helm||keys.a||keys.d,blocked:mooring||walker||notice.startsWith('Aground'),
   wind,direction:wx.local?.direction??wx.direction,motor,close:vessel.cat?.close})
  if(command.mode==='off')setPilot('off')
  else{
   controls.rudder=command.rudder
   const leg=pilotMode==='route'?'WP '+waypoints[0][2]+' · ':''
   pilotAdvice='Pilot · '+(command.warning||leg+wrap(Math.round(command.target))+'° T')
  }
 }
 let s=steer({kite:flying,x,z,a,speed,heel,turn,rudder,depth,trims,angles,loose,power,ideal,hoist,reef,jibArea,notice,relative},controls,env,dt)
 // The weather moves at the passage rate, which depends on the helm just applied.
 passageRate=s.rate
 simTime+=dt*s.rate
 if(!settings.live||wx.observed)wx.advance(dt*s.rate,x,z,settings.direction,settings.strength)
 wx.local=conditions(dt*s.rate,x,z,wx.wind,wx.direction,resetSea)
 resetSea=false
 wind=env.wind=wx.local.wind;env.direction=wx.local.direction
 if(lift){lift.step(x,z,dt*s.rate);env.bridge=lift.lines}
 const approachSpeed=abs(speed)
 s=sail(s,controls,env,dt)
 flying=s.kite
 if(controls.auto&&!s.auto)settings.auto=false
 if(mooring){applyMooring(dt*s.rate);voyageLog.jump()}
 else{
  if(practice&&!dockResult&&/^(Dock|Aground)/.test(s.notice)){
   dockResult='Contact · 0/100 · '+dockReport()
  }
  if(s.notice.startsWith('Dock')&&approachSpeed>1)hardContact=t+4
  const crossed=circuit&&sailLeg(circuit,x,z,s.x,s.z,dt*s.rate)
  x=s.x;z=s.z;a=s.a;speed=s.speed;turn=s.turn;rudder=s.rudder;depth=s.depth;notice=s.notice
  if(pilotMode!=='off'&&/^(Aground|Dock|Hard contact|Bridge|Chart limit)/.test(notice))setPilot('off')
  if(!alarmFeet&&notice.startsWith('Shoal water'))notice=''
  if(t<hardContact)notice='Hard contact · Dock'
  voyageLog.step(dt*s.rate,x,z,speed,wind,dateNow())
  if(crossed)saveLog(true)
 }
 if(buoy&&!buoy.done)recover(buoy,{x,z,speed,wind,direction:env.direction},dt*s.rate,openWater)
 racingUI.step(x,z,simTime,dt*s.rate,wx)
 reef=s.reef;jibArea=s.jibArea;heel=port&&mooring?.dock?0:s.heel;relative=s.relative
 signal(s.power[0],settings.haptics)
 overloadTime=overload(overloadTime,heel,dt,settings.capsize&&!mooring&&!motor&&!tutor.active&&speed>0)
 if(tipped(overloadTime)){
  tip(Math.sign(overloadTime))
  saveLog(true)
 }
 if(!plan.max||!settings.heelAlert||mooring||motor||!raised[0]||plan.level>=plan.max||abs(heel)<17)heelTime=0
 else if(abs(heel)>20)heelTime+=dt
 else if(heelTime<3)heelTime=0
 // Save code and the HUD hold these arrays, so they are filled in place.
 for(let i=0;i<3;i++){trims[i]=s.trims[i];angles[i]=s.angles[i];loose[i]=s.loose[i];power[i]=s.power[i];ideal[i]=s.ideal[i];hoist[i]=s.hoist[i]}
}
const aerial=new T.PerspectiveCamera()
function draw(){
 if(returning){
  const p=flyback(returning.from,x,z,(performance.now()-returning.start)/1000)
  if(p.settle>=1||calm.matches)setAshore(false,true)
  else returning.marker=p
 }
 if(buoy){
  float.visible=!buoy.done
  float.position.set(buoy.x,.16+.12*sin(t*2.4),buoy.z)
  float.rotation.z=.12*sin(t*1.7)
 }
 updateSky()
 if(lift)moveSpan(lift.height,small)
 // Waves lengthen as the sea builds, and a hull much longer than they are barely answers them.
 const wave=seaMotion(t,x,z,a*rad,wx.local.waveFrom,wx.local.waves,wx.local.waveLength,hullResponse(wx.local.waveLength,11.6*vessel.size))
 const apparent=apparentWind(relative,wind,speed)
 const air=vessel.drive.map((_,i)=>[apparent.angle,trims[i]-ideal[i],power[i],apparent.speed])
 const below=view===4&&!walker&&!sight
 const brightness=environment(wx,sky,t,x,z,dateNow(),below,walker)
 for(const sail of sails)sail.color.setScalar(brightness)
 // The eye opens up as the light goes at dusk.
 renderer.toneMappingExposure=(1+4.4*sky.day*(1-sky.day))*(1+.4*wx.dark)*(1+1.8*(1-sky.day)**4)
 reflectSky(renderer)
 const night=lampsLit(sky.day,wx.visibility)
 if(port)harborFrame(t,x,z,night)
 drawTraffic(traffic.update(simTime,racingUI.fleet),x,z,t,night,cam.position)
 fly?.(t,flying,apparent)
 mixer.frame({wx,t,speed,loose:flying?[...loose,flying.loose]:loose,x,z,a,wind,heel,wave,hoist,trims,motor,throttle:orders[order][0],paused:panel.open})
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
   notice=returning?'Returning to '+vessel.name:shoreName(walker)
  }
 }
 boat.visible=!below&&!sight
 lines?.(boat.visible&&mooring?.dock?tied:null)
 if(cabin){
  cabin.room.visible=false
  if($('cabinNav').hidden===below)$('cabinNav').hidden=!below
 }
 if(below){
  cabin.view(boat,cam,yaw,elev,cabinView.selectedIndex)
  cabin.setClock(clockReading.seconds)
  cabin.paint(performance.now(),drill?null:$('mini'),[['HEADING',bearing(a)],['SPEED',unit.speed(abs(speed))+' '+unit.speedUnit],['DEPTH',depth===null?'—':unit.depth(depth)+' '+unit.depthUnit]])
 }else if(walker&&!returning){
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
 cam.lookAt(x-offset*cos(b),view>=2?vessel.size:port&&mooring?.dock?3.45*vessel.size:vessel.focus,z-offset*sin(b))
 if(view===3)cam.rotateX(Math.min(.138,elev*.55))
 }
 if(returning){
  const {from,marker:p}=returning
  aerial.position.set(p.x,p.y,p.z)
  aerial.lookAt(x,vessel.focus,z)
  const look=aerial.quaternion.clone()
  aerial.rotation.set(-from.pitch,-from.a*rad,0,'YXZ')
  aerial.quaternion.slerp(look,p.lift)
  cam.position.lerp(aerial.position,1-p.settle)
  cam.quaternion.slerp(aerial.quaternion,1-p.settle)
 }
 // Her own lights for the state she is in, and the cabin ports lit from inside after dark.
 boat.userData.lit=showLamps(boat,night,mooring?.dock?'alongside':mooring?'anchor':motor&&orders[order][0]?'power':'sail',a,cam.position)
 if(boat.userData.ports&&boat.userData.glow!==night){boat.userData.glow=night;for(const glass of boat.userData.ports)glass.emissive.setHex(night?0xffb766:0)}
 water(t,x,z,h,speed,$('reduced').checked||quality.few,resetWake);resetWake=false;soar(t)
 // The sails change shape every frame and the light on them follows.
 for(const o of cloths)if(o.visible)o.geometry.computeVertexNormals()
 renderer.render(scene,cam)
 if(below)cabin.render(renderer,cam,brightness,sunlight)
 updateUI(apparent)
 showWaypoint(drill||below?null:racingUI.course?racingUI.flag():waypoints[0],cam,!!racingUI.course,progress?.range)
}
refinish(boat)
const sails=new Set(),cloths=[]
boat.traverse(o=>{if(o.material?.userData.sail)cloths.push(o)})
boat.traverse(o=>{if(o.material?.isMeshBasicMaterial&&o.material.map)sails.add(o.material)})
let previous=0
function loop(now){
 const frame=(now-previous)/1000
 let dt=Math.min(.32,frame)*warp;previous=now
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
 const settings=frameSettings()
 if(dt<=0&&!wx.local)simulate(0,settings)
 while(dt>0){
  const s=Math.min(dt,.032)
  simulate(s,settings);dt-=s
  windLog.record(simTime,wind,wx.local.direction+sky.gridAngle)
 }
 if(!settings.auto)$('auto').checked=false
 if(movingChart){
  updateSky();traffic.update(simTime,racingUI.fleet);navigation();updateWatch();instruments();chart(true)
 }else draw()
 }else if($('clockMode').value==='now')updateClock(Date.now())
 logbook(now)
 requestAnimationFrame(loop)
}
function icon(el,name){$(el).innerHTML='<i data-lucide="'+name+'"></i>';createIcons({icons:{VolumeX,Volume2,Camera,Settings,Pause,Maximize2,Sailboat,Gauge,Wind,Waves,X,Radar,ChevronDown,Binoculars,Thermometer,Droplets,Clock,Fan,LockKeyhole,Compass,Anchor,Footprints}})}
for(let [k,v] of Object.entries({sound:'volume-x',camera:'camera',settings:'settings',pause:'pause',expand:'maximize-2'}))icon(k,v)
T.DefaultLoadingManager.onLoad=()=>{$("loading")?.remove();previous=performance.now();requestAnimationFrame(loop)}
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
 if(!capsized&&!racingUI.course&&waypoints.length&&Math.hypot(waypoints[0][0]-x,waypoints[0][1]-z)<(inland?12:40)){legFrom=waypoints.shift().slice(0,2);if(picked>=0)pick(picked-1)}
 const velocity=overGround(x,z,simTime)
 // Judged on actual motion over the ground, so it holds under motor, astern and at anchor.
 const threat=mooring?.dock?null:watchOut({x,z,velocity},traffic.items,traffic.mode)
 traffic.threat=threat&&{...threat,text:describe(threat,inland?unit.distance:unit.range)}
 if(!waypoints.length&&pilotMode==='route')setPilot('off')
 if(!waypoints.length)legFrom=progress=null
 else{
  legFrom||=[x,z]
  progress=legProgress(legFrom,waypoints[0],[x,z],velocity)
 }
 $('navLeg').hidden=!!drill||(!racingUI.course&&!circuit&&!waypoints.length)
 $('navLeg').textContent=racingUI.course?racingUI.label:circuit?circuitText():legSummary()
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
function locate(){
 if(walker&&!drill){
  helmPlot??=chartView()
  centerMap(walker.x,walker.z,Math.max(tied?.island?8:5,zoomLevel))
 }else{
  zoomLevel=Math.max(2,zoomLevel);panX=panZ=0;chart(true)
 }
}
$('center').onclick=locate
$('centerBoat').onclick=()=>{
 if(!walker||drill)return
 // At the dock only a few metres separate the two symbols.
 const gap=Math.hypot(walker.x-x,walker.z-z)*lake.scale
 let level=Math.max(5,zoomLevel)
 while(level<maxZoom&&gap*2**level<64)level++
 centerMap(x,z,level)
}
const plotter=$('chart')
const places=$('shorePlace')
const shoreLandmarks=()=>tied?.island?island.landmarks:town.landmarks
function shorePlaces(){
 const station=tied?.island
 places.setAttribute('aria-label',station?'Visit a Raspberry Island landmark':'Visit a Bayfield landmark')
 places.length=1
 places.add(new Option(station?'Raspberry Island pier':'City Dock','dock'))
 if(station)places.add(new Option('Tramway steps','stairs'))
 for(const b of [...shoreLandmarks()].sort((a,b)=>a.name.localeCompare(b.name))){
  const option=new Option(b.name,b.kind)
  if(b.kind==='mansion'||b.kind==='light')places.add(option,1)
  else places.add(option)
 }
}
function pickSpot(point,b){
 const station=tied?.island
 destination=point&&(station?island.visit(...point,walker.a,b):visit(port,town,walkable,...point,walker.a,b))
 $('goHere').disabled=!destination
 const label=destination&&(b?.name||shoreName(destination))
 $('shoreHint').textContent=destination?'Go to '+label+' · '+unit.distance(Math.hypot(destination.x-walker.x,destination.z-walker.z))+' away':
  point?'Choose open ground '+(station?'on the island':'in Bayfield')+' or a spot on the dock.':'Tap the map or choose a place. Your boat stays tied up.'
}
places.onchange=()=>{
 if(!walker||drill)return
 const b=shoreLandmarks().find(b=>b.kind===places.value)
 const dock=tied?.island?island.quay(12):port.at(145,0)
 pickSpot(b?[b.x,b.z]:places.value==='dock'?dock:places.value==='stairs'?island.climb(.1):null,b)
 if(destination){
  if(!b){
   if(tied?.island){
    const stairs=places.value==='stairs'
    destination.a=stairs?island.up:island.heading-180
    destination.pitch=stairs?-.34:-.16
    destination.guide=stairs?2:0
   }else destination.a=270
  }
  centerMap(destination.x,destination.z,Math.max(tied?.island?8:6,zoomLevel))
 }else chart(true)
}
$('goHere').onclick=()=>{
 if(!walker||!destination||drill)return
 walker={...destination,pace:walker.pace}
 destination=null
 panel.close()
}
function centerMap(u,v,level){
 zoomLevel=level
 const wide=!inland&&level===1
 panX=u-(drill?(inland?0:850):wide?clamp(x,-15000,17000):x)
 panZ=v-(drill?(inland?0:20550):wide?clamp(z,8900,31800):z)
 chart(true)
}
$('nextMark').onclick=()=>{
 const point=racingUI.course?racingUI.flag():waypoints[0]
 if(point)lookToward(point[0],point[1],0)
}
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
 if(capsized&&on)return
 if(on){pick(-1);if(offered)offerRoute(null);$('routeBook').hidden=true}
 moving=on;movePoint=null;moveIndex=-1
 $('moveControls').hidden=!on
 $('restartTools').hidden=$('underway').parentElement.hidden=on
 $('shoreView').hidden=on||(!shore&&!lift)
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
 if(capsized||!movePoint)return
 feel=feedback()
 setPilot('off')
 practiceBuoy(null)
 mooring=null;resetWake=resetSea=true;hardContact=0
 if(circuit)sailLeg(circuit,x,z,movePoint[0],movePoint[1],-1)
 x=movePoint[0];z=movePoint[1];lift?.step(x,z,0,true)
 if(moveIndex>=0)waypoints.splice(0,moveIndex+1)
 windLog.reset()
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
  if(drill){
   drill.pin=point
   $('submitFix').disabled=false
   $('fixResult').textContent='Tap again to adjust your estimate.'
   chart(true)
   return
  }
  if(walker){
   const hit=chartTransform.places.find(p=>Math.abs(p.x-u)<=p.w&&Math.abs(p.z-v)<=p.h)
   const b=hit?.building||shoreLandmarks().find(b=>(tied?.island?island:port).nearBuilding(b,u,v,1))
   places.value=b?.kind||''
   pickSpot(point,b)
   chart(true)
   return
  }
  if(racingUI.course){racingUI.tap(u,v);return}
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
function fixDrill(on){
 if(on){
  setPilot('off')
  drill={...chartView(),pin:null}
  zoomLevel=panX=panZ=0
  toggleRadar(false)
  $('submitFix').disabled=true
  $('fixResult').textContent='Tap the chart where you think you are.'
  panel.close()
 }else{
  ;({zoomLevel,panX,panZ}=drill)
  drill=null
 }
 document.body.classList.toggle('visualFix',on)
 $('visualTools').hidden=!on
 $('fixPractice').textContent=on?'End visual fix practice':'Practice a visual fix'
 plotter.setAttribute('aria-label',on?'Tap to estimate your position':'Tap open water to add waypoints')
 $('navLeg').hidden=on||!waypoints.length
 $('nextMark').hidden=true
 if(!on){chart();chart(true)}
}
$('fixPractice').onclick=()=>fixDrill(!drill)
$('exitFix').onclick=()=>fixDrill(false)
$('submitFix').onclick=()=>{
 const [u,v]=drill.pin
 $('fixResult').textContent='Position error · '+unit.distance(Math.hypot(x-u,z-v))+' · Tap to try again.'
}
$('circuit').hidden=!!inland||temporary
for(const gate of gates){
 const item=document.createElement('li')
 item.textContent=gate.name
 $('gateList').append(item)
}
$('circuit').ontoggle=()=>{if($('circuit').open)chart(true)}
$('circuitToggle').onclick=()=>{
 circuit=circuit?null:passage()
 saveLog(true)
 chart(true)
}
function circuitText(){
 const {next,metres,seconds,jumps}=circuit,g=gates[next]
 const flag=jumps?' · '+jumps+' jump'+(jumps===1?'':'s'):''
 if(!g)return 'Finished · '+next+'/'+gates.length+' gates · '+duration(seconds)+' · '+unit.range(metres)+flag
 return (next+1)+' · '+g.name+' · '+bearing(Math.atan2(g.x-x,z-g.z)/rad+sky.gridAngle)+' T · '+unit.range(Math.hypot(g.x-x,g.z-z))+flag
}
function chart(big=false){
 if(drill&&!big)return
 if(big&&buoy)$('buoyReport').textContent=pickupReport()+' · Orange track'
 if(big){
  const walking=walker&&!drill
  buttonText('center',walking?'Locate me':'Locate')
  $('centerBoat').hidden=!walking
  $('shoreTravel').hidden=!walking
  if(!drill)$('chart').setAttribute('aria-label',walking?'Tap a place to visit '+(tied?.island?'on Raspberry Island':'in Bayfield'):'Tap open water to add waypoints')
  $('courseMode').disabled=temporary||!!buoy||!!drill||!!circuit
  $('circuitToggle').disabled=!!drill||!!racingUI.course
  racingUI.report()
 }
 if(big&&!inland){
  $('circuitToggle').textContent=circuit?'End circuit and clear progress':'Show circuit'
  $('circuitProgress').textContent=circuit?circuitText():''
  if($('circuit').open)for(const [i,el] of [...$('gateList').children].entries())el.classList.toggle('passed',!!circuit&&i<circuit.next)
 }
 const transform=drawChart(big,{legRange:progress?.range,shoreName,drill,buoy,circuit,course:racingUI.course,x,z,a,walker:returning?.marker||walker,returning,destination,lift,zoomLevel,panX,panZ,maxZoom,moving,movePoint,port,waypoints,plotWarningUntil,legSummary,speed,sky,traffic,fix,berth,mooring,track,offered,shifting,shiftTo,picked})
 if(big)chartTransform=transform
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
function adventureHint(){
 if(!adventure||walker||view===4||adventure.goal==='visit')return ''
 if(adventure.goal==='station'){
  if(!mooring?.dock)return completed?'':'Come alongside the island pier or replay'
  return completed?'Raspberry Island Light · Visit complete':'Raspberry Island pier · Go ashore to visit the light'
 }
 if(mooring?.dock)return completed?'Welcome to Bayfield':'City Dock · Go ashore to explore Bayfield'
 if(!mooring&&!completed)return dockHint(x,z,berth(),motor,order>neutral,unit,slowest())
 return ''
}
function updateUI(air){
 if(adventure&&!completed&&reached(adventure,{x,z,mooring,walker})){
  completed=true
  $('outingState').textContent='Adventure complete'
  $('vesselTitle').textContent='Complete · Menu'
  if(adventure.goal==='visit')say(adventure.sight.name+' · Try binoculars')
 }
 const b=berth()
 $('quickSecure').hidden=!!capsized||!b.ok||!!walker
 $('quickAshore').hidden=!(ashoreOn&&(walker||stepOff()))
 buttonText('quickAshore',returning?'Skip':walker?'Back aboard':'Go ashore')
 if(walker){
  const [name,multiplier]=walkPace()
  $('quickRun').classList.toggle('fast',multiplier>1)
  buttonText('quickRun','↻ '+multiplier+'×')
  buttonText('forward',name)
 }
 buttonText('quickSecure',b.title)
 motorButton()
 if(practice)$('dockText').textContent=dockResult||'City Dock · '+Math.round(docking(x,z,a,speed).distance)+' m · '+dockReport()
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
 const mark=drill||racingUI.course?null:waypoints[0]
 const dial=readings({a,relative,wind,speed,air,grid:sky.gridAngle,x,z,mark,limits})
 compass({a,dial,noGo:limits.noGo,angles,small,rudder,walker:returning?.marker||walker})
 showWind(dial,mark,progress?.range,windLog.samples)
 updateSteering();chart();instruments();teach();showTarget();drawLens()
}
function chartRunning(){return panel.open&&!$('atlas').hidden&&underway}
function updateWatch(){
 $('depth').textContent=depth===null?'—':unit.depth(depth)
 const watch=shoal.update(performance.now()/1000,depth,alarmFeet*.3048),sounder=$('sounder')
 if(sounder.dataset.watch!==watch){
  sounder.dataset.watch=watch
  sounder.classList.toggle('shallow',watch==='alarm'||watch==='silenced')
  gaugeLayout.display()
  sounder.classList.toggle('alarm',watch==='alarm')
  sounder.classList.toggle('unknown',watch==='unknown')
  $('depthLabel').textContent=watch==='unknown'?'No sounding':watch==='clear'?'Depth':'Shallow'
  sounder.setAttribute('aria-label',watch==='alarm'?'Shallow water alarm. Press to silence.':'Depth')
 }
 if(watch==='alarm'&&!walker&&mixer.enabled&&(!panel.open||chartRunning())&&performance.now()-pipped>1300){pipped=performance.now();mixer.pips()}
 // A close approach outranks trim advice but not grounding, shore, dock or mooring warnings.
 const urgent=/^(Bridge|Hull flying high|Shoal|Close to shore|Dock|Chart limit|Hard contact|Anchor dragging|Swing obstructed|Aground)/.test(notice)
 const collision=traffic.threat&&!urgent
 const shallow=watch==='alarm'||watch==='silenced'
 const margin=depth===null?'Shallow water':'Shoal water · '+unit.depth(depth-vessel.draft)+' '+unit.depthUnit+' under keel'
 const shoaling=notice.startsWith('Shoal water')
 const advice=abs(overloadTime)>1?'Ease sheets · Capsize risk':heelTime>=3?'High heel · Take reef '+(plan.level+1):''
 const hint=adventureHint()
 const text=collision?'Close approach · '+traffic.threat.text:
  shoaling?margin+(watch==='alarm'?' · Tap depth to silence':''):urgent?notice:advice||lift?.status(x,z)||pilotAdvice||(buoy?pickupReport():hint||notice)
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
 $('status').classList.toggle('place',!!(tied?.island&&mooring?.dock&&!collision&&(walker||hint&&text===hint)))
 $('status').classList.toggle('danger',!!collision)
 $('status').classList.toggle('alert',!!(urgent||collision||advice||watch==='alarm'))
}
function shoreView(){
 view=3;document.body.classList.remove('cockpit')
 // Face the nearest group of buildings, keeping the boat in the lower frame.
 const distance=([u,v])=>Math.hypot(u-x,v-z)
 const nearest=lift?[0,0]:city&&distance(shore.bandshell)<365?shore.bandshell:
  shore.buildings.filter(b=>b[3]*b[4]>100).reduce((a,b)=>distance(b)<distance(a)?b:a)
 yaw=-Math.atan2(nearest[0]-x,z-nearest[1]);zoom=city?277:219;elev=city?.81:.72;resize()
}
$('shoreView').hidden=!shore&&!lift
if(lift)$('shoreView').textContent='Bridge view'
$('shoreView').onclick=()=>{panel.close();shoreView()}
function changeCamera(){
 if((shore||lift)&&view===2){shoreView();return}
 view=view>=2?0:view+1;document.body.classList.toggle("cockpit",view===1);resize()
 yaw=[initialYaw(),0,.02][view];zoom=view===2?53*vessel.size:vessel.zoom;elev=[vesselId==='sunfish'?.32:.256,small?-.29:-.19,1.07][view]
}
function volumeUpdate(){
 mixer.volumeUpdate(panel.open,chartRunning(),motor,orders[order][0])
}
$('sound').onclick=()=>{
 mixer.toggle()
 volumeUpdate()
 icon('sound',mixer.enabled?'volume-2':'volume-x')
 $('sound').title=mixer.enabled?'Mute sound':'Enable sound'
}
function show(id){
 if(returning)setAshore(false,true)
 if(panel.open){panel.close();return}
 resetInput();toggleRadar(false)
 if(id!=='break')toggleWind(false)
 for(let k of ['break','prefs','atlas','guide','journal','polarView','sailPlan'])$(k).hidden=k!==id
 if(id==='prefs'){
  $('pilot').disabled=!!mooring||!!walker||!!capsized||!!drill||notice.startsWith('Aground')
  $('pilot').querySelector('[value=route]').disabled=!waypoints.length
  $('fixPractice').disabled=!!racingUI.course||temporary||!!buoy||!!circuit
  $('dropBuoy').disabled=!!drill||temporary||!!racingUI.course||!!capsized
  $('below').textContent=view===4?'Back on deck':'Go below · Saloon'
  frameNote()
  choseBoat=false;$('water').value=lakeId;$('vessel').value=vesselId;updateLaunch()
 }
 if(id==='atlas'){
  if(destination||picked>=0||offered)clearPlot()
  setAim(false);plotWarningUntil=0
  setMove(false)
  underway=false;$('chartAlert').hidden=true;$('underway').textContent='Sail with chart open';$('underway').setAttribute('aria-pressed','false')
  if(walker&&!drill){places.value='';pickSpot(null);locate()}
  else chart(true)
 }
 panel.showModal();panel.scrollTop=0;volumeUpdate()
}
// A dialog can reopen before its previous close event reaches us.
function clearPlot(){
 destination=null;pick(-1)
 if(offered)offerRoute(null)
 resetPlotInput()
}
panel.onclose=()=>{
 if(panel.open)return
 clearPlot();volumeUpdate();document.activeElement.blur()
}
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
$('shipClock').onclick=()=>{
 selectSettingsTab($('tabWeather'))
 show('prefs')
 $('clockMode').focus({preventScroll:true})
 $('clockMode').scrollIntoView({block:'center'})
}
$('howTo').onclick=()=>{panel.close();show('guide')}
$('guideDone').onclick=()=>panel.close()
// Target speed and polar, both from the physics model.
const hull={drive:vessel.drive,draft:vessel.draft,limit:vessel.limit,motor:vessel.motor,small,maxTrim,balance:!!plan.max,cat:vessel.cat},curveFor=polars(hull)
let aim=null,aimed=0
// The speed she should reach on this wind angle with the sails now set, or null under power or bare poles.
function targetNow(){
 if(motor||mooring||(!chute.up&&!raised.some((up,i)=>up&&i<sailsCount))||wind<.5)return null
 return targetSpeed(hull,wind,abs(relative),raised,crewPlaces[crewPlace][0],plan.level,plan.jib,chute.up?chute:null)
}
function showTarget(){
 // Settling the model costs a little, so refresh a few times a second rather than every frame.
 if(performance.now()-aimed>300){aimed=performance.now();aim=targetNow()}
 const text=aim===null||speed<-.05?'':' / '+unit.speed(aim)
 if($('speedTarget').textContent!==text)$('speedTarget').textContent=text
}
function drawPolar(){
 const g=$('polar').getContext('2d'),curve=curveFor(wind,raised,crewPlaces[crewPlace][0],plan.level,plan.jib,chute.up?chute:null),now=targetNow()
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
 $('polarName').textContent=boatLabel(vessel)+plan.summary()+(chute.up?' · Spinnaker':'')+' · '+unit.speed(wind,0)+' '+unit.speedUnit+' wind'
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
 const drops=rain.step(dt,$('lensDrops').checked&&view!==3&&view!==4?wx.wet:0,$('reduced').checked||quality.few)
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
$('lessonOffer').hidden=lessonSeen||showcase||temporary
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
 $('journalClose').disabled=temporary||!voyageLog.worth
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
brand.onclick=()=>{
 const name=adventure?'Adventures':'Boat'
 selectSettingsTab($('tab'+name));show('prefs');$('prefs'+name).scrollTop=0
}
brand.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();brand.click()}}
if(inland)for(const o of Array.from($('rate').options))if(+o.value>5)o.remove()
$('map').onclick=()=>show('atlas')
$('close').onclick=$('resume').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()}
for(let el of document.querySelectorAll('.reset'))el.onclick=()=>{if(temporary){location.reload();return}if(!logSail())return;clearSail(lakeId,vesselId);restart();updateUI();panel.close()}
for(let el of document.querySelectorAll('#strength,#direction')){
 el.oninput=e=>{
  if(e){windEdited=true;if(el.id==='strength')winds[lakeId]=+el.value}
  el.previousElementSibling.textContent=el.value+(el.id==='strength'?' kn':'°')
  if(el.id==='strength')$('beaufort').value=beaufort(+el.value)
 }
 el.oninput()
}
// Only change the same view angles used by a drag. A marked bearing
// therefore follows the binoculars, and the helm never sees sensor input.
const recenter=motionLook(()=>!panel.open&&!document.hidden&&(sight?'sight':view===1&&!walker?'cockpit':null),({pan,tilt})=>{
 if(sight){
  sightYaw=degrees(sightYaw+pan)
  sightAlt=clamp(sightAlt+tilt,-65,89)
 }else{
  yaw-=pan*rad
  elev=clamp(elev+tilt*rad,-.89,1.48)
 }
},()=>{
 if(sight){sightYaw=walker?walker.a:a;sightAlt=0}
 else{yaw=0;elev=small?-.29:-.19}
})
const {resetInput,updateSteering,dragging}=bindHelm({
 get view(){return view},set view(v){view=v},
 get zoom(){return zoom},set zoom(v){zoom=v},
 get elev(){return elev},set elev(v){elev=v},
 get yaw(){return yaw},set yaw(v){yaw=v},
 get rudder(){return rudder},
 get sightYaw(){return sightYaw},set sightYaw(v){sightYaw=v},
 get sightAlt(){return sightAlt},set sightAlt(v){sightAlt=v},
 get sight(){return sight},
 get magnification(){return magnification},
 get crewPlace(){return crewPlace},
 get order(){return order},
 manualHelm(){if(pilotMode!=='off')setPilot('off')},
 get helm(){return helm},set helm(v){if(v)this.manualHelm();helm=v},
 get walker(){return walker}
},{keys,panel,sailKeys,sailsCount,trims,maxTrim,vessel,small,raised,cam,wheel,show,binoculars,toggleRadar,changeCamera,recenter,secure,plan,moveCrew,setMotor,setSail,feet,setAshore})
