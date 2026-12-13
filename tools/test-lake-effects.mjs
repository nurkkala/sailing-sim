import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {windField,lakeConditions,dropAnchor,swing,dockNear} from '../lake-effects.js'
import {wakeTrail} from '../wake.js'
import {sailFlow} from '../yarn.js'

const data=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url)))
const lakes=data('lakes')
// Walk north or south from a known launch to 15 m off the first bank.
for(const [id,x,z,sign] of [['dowling',212,-115,-1],['harriet',-204,-490,-1],['apostles',240,-178,1],['apostles',240,3200,-1]]){
 const {land}=lakes[id]||data('coast')
 const shore=lakes[id]?data(id):{}
 const segments=land.flatMap(({edge})=>edge.map(([x,z,h],i)=>{
  const [X,Z,H]=edge[(i+1)%edge.length]
  return {x,z,h,H,dx:X-x,dz:Z-z}
 }))
 const field=windField(segments,shore.trees,shore.terrain?.verts)
 const distance=Math.min(...segments.filter(s=>s.dx&&(x-s.x)/s.dx>=0&&(x-s.x)/s.dx<=1)
  .map(s=>sign*(s.z-z+s.dz*(x-s.x)/s.dx)).filter(d=>d>0))
 const near=z+sign*(distance-15),from=sign>0?180:0
 const sheltered=field(x,near,from),exposed=field(x,z,from),reversed=field(x,near,180-from)
 console.log(id,'sheltered, launch and reversed wind loss',...[sheltered,exposed,reversed].map(s=>s.loss.toFixed(3)))
 assert.ok(sheltered.loss>exposed.loss+.1&&sheltered.loss>reversed.loss+.1)
 assert.ok(sheltered.fetch<exposed.fetch&&Math.abs(sheltered.bend)>0)
}
const conditions=fetch=>lakeConditions(()=>({loss:0,bend:0,fetch}))
const sea=conditions(30000),pond=conditions(500)
assert.equal(sea(0,0,0,0,0,true).waves,0)
const initial=sea(1,0,0,26,0),storm=sea(240,0,0,26,0)
assert.ok(initial.waves>0&&initial.waves<storm.waves&&pond(240,0,0,26,0).waves<storm.waves)
const shift=sea(1,0,0,26,90)
assert.ok(shift.waveFrom>0&&shift.waveFrom<30)
const lull=sea(10,0,0,0,90)
assert.ok(lull.waves>0&&lull.waves<shift.waves&&sea(600,0,0,0,90).waves<.001)
const anchor=dropAnchor(0,0,3.5,true)
assert.equal(anchor.rode,20)
let boat={x:0,z:0,a:0}
for(let i=0;i<500;i++){
 boat=swing(anchor,boat,1,18,i<250?0:90,true)
 assert.ok(Math.hypot(boat.x,boat.z)<=anchor.radius+.001&&!boat.dragging)
}
assert.ok(boat.x< -18)
const dragging=swing(anchor,boat,1,32,90,true)
assert.ok(dragging.dragging&&dragging.anchor.x<0)
const docks=data('harriet').docks
assert.ok(dockNear(docks,-168,-663,159,true).alongside)
assert.ok(!dockNear(docks,-168,-663,69,true).alongside)
assert.equal(dockNear(docks,0,0,0,true),null)
const scene=new T.Scene(),wake=wakeTrail(scene,1),[strip,spray]=scene.children
const move=(t,x,z,h,speed,reduced=false,reset=false)=>wake(t,x,z,h,speed,1,()=>0,reduced,reset)
for(let i=0;i<40;i++)move(i/4,0,-i,0,6)
assert.ok(strip.visible&&spray.visible)
move(10,1,-40,Math.PI/2,6,true)
assert.ok(strip.geometry.drawRange.count===27*24&&!spray.visible)
const path=strip.geometry.attributes.position
assert.ok(path.getX(1)<-3&&path.getZ(61)>-30)
move(11,2,-40,0,-2)
assert.ok(!strip.visible)
move(12,2,-39,0,-2)
assert.ok(strip.visible&&path.getZ(1)<-39)
move(13,3,-39,0,-2,false,true)
assert.ok(!strip.visible)
const sail=new T.Mesh(new T.PlaneGeometry(1,1,20,20))
const group=new T.Group()
group.add(sail)
const flow=sailFlow(sail,2),[,port,,starboard]=group.children
const tip=y=>y.geometry.attributes.position.getY(10)
for(const sign of [-1,1]){
 flow(1,0,0,90*sign,20,.95,10)
 assert.ok((tip(starboard)-tip(port))*sign>0)
 flow(1,0,0,90*sign,-20,.95,10)
 assert.ok((tip(starboard)-tip(port))*sign<0)
}
sail.visible=false
flow(2,0,0,0,0,0,0)
assert.ok(group.children.every(c=>!c.visible))
console.log('Wind, wave growth, mooring, wake and telltales passed')

// Inspect the Web Audio automation without requiring audio hardware.
import {soundscape} from '../soundscape.js'
function audioTest(lake){
 const levels=[],notes=[]
 const param=()=>({setTargetAtTime(v){this.target=v},setValueAtTime(){},linearRampToValueAtTime(){}})
 const node=()=>({start(){},stop(){},connect(other){return other}})
 const sound=soundscape({
  currentTime:0,createBufferSource:node,createBiquadFilter:()=>({...node(),frequency:{}}),
  createGain:()=>{const gain=param();levels.push(gain);return {...node(),gain}},
  createStereoPanner:()=>({...node(),pan:{}}),
  createOscillator:()=>({...node(),frequency:{setValueAtTime(hz){notes.push(hz)},exponentialRampToValueAtTime(){}}})
 },{duration:1},lake,[[20,0]])
 sound.enable(true)
 const [master,lap,wash,impact,flap]=levels
 assert.equal(master.target,1)
 sound.mix(.5,0,.8,0,0,0,0,10)
 const stationary=lap.target
 assert.ok(stationary>0&&wash.target===0&&impact.target>0&&flap.target===0)
 sound.mix(6,5,.8,.8,0,0,0,10)
 assert.ok(lap.target<stationary&&wash.target>0&&flap.target>0)
 sound.mix(10,0,0,0,0,0,0,10)
 assert.ok(!notes.includes(146)&&impact.target===0)
 sound.mix(11,0,0,0,0,0,0,.5)
 sound.enable(false)
 assert.equal(master.target,0)
 return notes
}
assert.deepEqual(audioTest('dowling'),[510])
assert.deepEqual(audioTest('apostles'),[940,146])
assert.deepEqual(audioTest('harriet'),[])
console.log('Hull audio, sail flutter, mute, calls and foghorn passed')
