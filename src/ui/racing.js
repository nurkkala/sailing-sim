import {opponents,sailOpponent,standings} from '../sim/regatta.js'
import * as T from 'three'
import {race,advance,raceText,target,validPoint} from '../sim/race.js'

const $=id=>document.getElementById(id)
export function racing(scene,water,position,refresh,close,localWind){
 const course=[],floats=new T.Group(),shape=new T.ConeGeometry(1.1,2.6,12)
 const paints=[0xffd548,0xff5324,0x20e7ac].map(color=>new T.MeshBasicMaterial({color}))
 scene.add(floats)
 let run=null,active=false,fleet=[],simulated=true
 function board(){
  $('standings').hidden=!fleet.length
  if(!fleet.length)return
  $('standings').replaceChildren(...standings(run,fleet).map(row=>{
   const item=document.createElement('li')
   const progress=Number.isFinite(row.time)?row.time.toFixed(1)+' s':!row.leg?'Start':row.leg===course.length?'Finish line':'Mark '+(row.leg-1)
   item.textContent=row.name+' · '+progress+' · '+row.faults+' faults'
   return item
  }))
 }
 function update(){
  board()
  $('fleetRow').hidden=!!run
  $('raceStart').disabled=course.length<3
  $('raceStart').textContent=run?'Restart race':'Start race'
  $('raceUndo').disabled=!course.length||!!run
  $('roundSide').hidden=course.length<2||!!run
  $('raceInfo').textContent=run?raceText(run,position().time):course.length<2?'Tap two points in open water for the start and finish line.':'Tap to add mark '+(course.length-1)+'. Pass within 25 m and sweep at least 72° around each mark on its chosen side.'
  refresh()
 }
 function toggle(on){
  active=on
  document.body.classList.toggle('racing',on)
  $('raceTools').hidden=!on
  $('courseMode').textContent=on?'End course':'Buoy race'
  if(!on){fleet=[];run=null;course.length=0;floats.clear()}
  update()
 }
 $('courseMode').onclick=()=>toggle(!active)
 $('raceUndo').onclick=()=>{
  course.pop()
  floats.remove(floats.children.at(-1))
  update()
 }
 $('raceStart').onclick=()=>{
  const {x,z,time}=position()
  const trial=race(course,[x,z],time)
  if(!trial.side){$('raceInfo').textContent='Move clear of the line before starting.';return}
  fleet=simulated&&$('regatta').checked?opponents(trial,water):[]
  if(simulated&&$('regatta').checked&&fleet.length<2){
   fleet=[]
   $('raceInfo').textContent='Leave more open water behind the start line.'
   return
  }
  for(const boat of fleet)boat.wind=localWind()
  run=trial
  update()
  close()
 }
 return {
  get fleet(){return fleet},
  mode(mode){
   simulated=mode==='sim'
   $('regatta').disabled=!simulated
   if(!simulated){
    $('regatta').checked=false
    if(fleet.length){fleet=[];run=null;update()}
   }
  },
  get course(){return active?course:null},
  get run(){return run},
  get label(){return run?raceText(run,position().time):'Set course on chart'},
  reset(){if(active)toggle(false)},
  tap(x,z){
   if(run)return
   if(!validPoint(course,[x,z],water)){
    $('raceInfo').textContent='Keep the line and buoys in open water, at least 35 m apart.'
    return
   }
   const side=course.length<2?0:+$('roundSide').value
   course.push([x,z,side])
   const buoy=new T.Mesh(shape,paints[side===0?0:side<0?1:2])
   buoy.position.set(x,.8,z)
   floats.add(buoy)
   update()
  },
  step(x,z,time,dt,wx){
   if(!run)return
   advance(run,[x,z],time)
   for(const boat of fleet){
    const local=boat.wind(dt,boat.x,boat.z,wx.wind,wx.direction)
    // Passage mode can move several metres in one step.
    const count=Math.max(1,Math.ceil(dt/.2))
    for(let i=1;i<=count;i++)sailOpponent(boat,local.wind,local.direction,dt/count,time-dt+i*dt/count,water)
   }
  },
  report(){
   if(!run)return
   $('raceInfo').textContent=this.label
   board()
  },
  flag(){
   if(!run||run.finished)return null
   const [x,z]=target(run)
   return [x,z,run.next===0?'Start':run.next===course.length?'Finish':'M '+(run.next-1)]
  }
 }
}
