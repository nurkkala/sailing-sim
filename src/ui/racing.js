import * as T from 'three'
import {race,advance,raceText,target,validPoint} from '../sim/race.js'

const $=id=>document.getElementById(id)
export function racing(scene,water,position,refresh,close){
 const course=[],floats=new T.Group(),shape=new T.ConeGeometry(1.1,2.6,12)
 const paints=[0xffd548,0xff5324,0x20e7ac].map(color=>new T.MeshBasicMaterial({color}))
 scene.add(floats)
 let run=null,active=false
 function update(){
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
  if(!on){run=null;course.length=0;floats.clear()}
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
  run=trial
  update()
  close()
 }
 return {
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
  step(x,z,time){
   if(!run)return
   advance(run,[x,z],time)
   if(!$('atlas').hidden)$('raceInfo').textContent=this.label
  },
  flag(){
   if(!run||run.finished)return null
   const [x,z]=target(run)
   return [x,z,run.next===0?'Start':run.next===course.length?'Finish':'M '+(run.next-1)]
  }
 }
}
