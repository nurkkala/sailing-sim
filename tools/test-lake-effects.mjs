import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {windField,lakeConditions,dropAnchor,swing,dockNear} from '../src/world/lake-effects.js'
import {wakeTrail} from '../src/world/wake.js'
import {sailFlow} from '../src/boats/yarn.js'

const data=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)))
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
// A taller bank casts a longer shadow. Cross its edge without a step
// change in either the speed or the bearing felt aboard.
const bank=h=>windField([{x:0,z:-50,dx:100,dz:0,h,H:h}])
const high=bank(30),low=bank(1)
assert.ok(high(5,0,0).loss>low(5,0,0).loss)
assert.ok(high(5,0,0).loss>high(5,100,0).loss)
const crossing=lakeConditions(high)
const clear=crossing(0,-30,0,20,0,true),edge=crossing(.1,5,0,20,0),lee=crossing(10,5,0,20,0)
assert.ok(clear.wind>edge.wind&&edge.wind>lee.wind)
const bend=s=>Math.min(s.direction,360-s.direction)
assert.ok(bend(clear)<bend(edge)&&bend(edge)<bend(lee))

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
// A jump without an explicit reset must also break the strip.
move(14,3,-38,0,-2)
assert.ok(strip.visible)
move(15,200,-38,0,-2)
assert.ok(!strip.visible)
move(16,200,-37,0,-2)
const opacity=()=>strip.geometry.attributes.color.getW(7)
const fresh=opacity()
move(24,200,-37,0,-.01)
assert.ok(opacity()>0&&opacity()<fresh)
move(36,200,-37,0,-.01)
assert.ok(!strip.visible)
function drops(size,speed,chop){
 const scene=new T.Scene()
 wakeTrail(scene,size)(.2,0,0,0,speed,chop,()=>0,false,false)
 const spray=scene.children[1]
 return {count:spray.geometry.drawRange.count,bow:-spray.geometry.attributes.position.getZ(0)}
}
assert.ok(drops(1,6,1).bow>drops(.36,6,1).bow)
assert.ok(drops(1,6,1).count>drops(1,3,1).count)
assert.ok(drops(1,6,1).count>drops(1,6,0).count)

const sail=new T.Mesh(new T.PlaneGeometry(1,1,20,20))
const group=new T.Group()
group.add(sail)
const flow=sailFlow(sail,2),[,port,,starboard]=group.children
const tip=y=>y.geometry.attributes.position.getY(10)
for(const sign of [-1,1]){
 flow(1,0,0,90*sign,0,1,10)
 const streaming=[tip(port),tip(starboard)]
 flow(1,0,1,15*sign,0,0,10)
 assert.ok(tip(port)>streaming[0]+.1&&tip(starboard)>streaming[1]+.1)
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
import {soundscape} from '../src/audio/soundscape.js'
function audioTest(lake){
 const levels=[],notes=[],pans=[]
 const param=()=>({setTargetAtTime(v,t,tau){this.target=v;this.fade=tau},setValueAtTime(){},linearRampToValueAtTime(){}})
 const node=()=>({start(){},stop(){},connect(other){return other}})
 const sound=soundscape({
  currentTime:0,createBufferSource:node,createBiquadFilter:()=>({...node(),frequency:{}}),
  createGain:()=>{const gain=param();levels.push(gain);return {...node(),gain}},
  createStereoPanner:()=>{const pan={};pans.push(pan);return {...node(),pan}},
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
 sound.mix(11,0,0,0,5000,0,0,.5)
 assert.ok(!notes.includes(146),'horn far from lights')
 const first=notes.slice()
 sound.mix(44,0,0,0,0,0,0,.5)
 if(lake==='apostles'){
  assert.equal(notes.at(-1),146)
  assert.equal(pans.at(-1).value,1)
  sound.mix(77,0,0,0,0,0,Math.PI,.5)
  assert.equal(notes.at(-1),146)
  assert.equal(pans.at(-1).value,-1)
 }
 sound.enable(false)
 assert.equal(master.target,0)
 assert.ok(master.fade>0)
 sound.enable(true)
 assert.ok(master.target===1&&master.fade>0)
 assert.equal(notes.filter(n=>n===146).length,lake==='apostles'?2:0)
 return first
}
assert.deepEqual(audioTest('dowling'),[510])
assert.deepEqual(audioTest('apostles'),[940])
assert.deepEqual(audioTest('harriet'),[])
console.log('Hull audio, sail flutter, mute, calls and foghorn passed')

// Wavelength grows with the sea, and a hull answers only waves long enough to carry her.
{
 const {waveLength,hullResponse,lakeConditions}=await import('../src/world/lake-effects.js')
 const settle=(wind,fetch)=>{const sea=lakeConditions(()=>({loss:0,bend:0,fetch}));let out;for(let i=0;i<600;i++)out=sea(1,0,0,wind,270,i===0);return out}
 const light=settle(5,45000),moderate=settle(13,45000),fresh=settle(25,45000),pond=settle(8,300),calm=settle(0,45000)
 assert.ok(light.waveLength>3&&light.waveLength<7,'light '+light.waveLength)
 assert.ok(moderate.waveLength>11&&moderate.waveLength<22,'moderate '+moderate.waveLength)
 assert.ok(fresh.waveLength>28&&fresh.waveLength<=70,'fresh '+fresh.waveLength)
 assert.ok(pond.waveLength<4&&calm.waveLength===3)
 // Steeper than about one in twelve is a breaking sea, which open water in these winds is not.
 for(const sea of [light,moderate,fresh,pond])assert.ok(sea.waves/sea.waveLength<1/12,sea.waves+' over '+sea.waveLength)
 assert.equal(waveLength(100),70);assert.equal(waveLength(0),3)
 // The 38 ft cutter ignores a light-air chop and rides a fresh sea. The Sunfish feels both sooner.
 const cutter=11.6,sunfish=11.6*.36
 assert.equal(hullResponse(light.waveLength,cutter),0)
 assert.ok(hullResponse(moderate.waveLength,cutter)>.2&&hullResponse(moderate.waveLength,cutter)<.7)
 assert.equal(hullResponse(fresh.waveLength,cutter),1)
 assert.ok(hullResponse(light.waveLength,sunfish)>0&&hullResponse(light.waveLength,sunfish)<.5)
 assert.equal(hullResponse(moderate.waveLength,sunfish),1)
 // On the small lakes the chop is too short to rock even a dinghy much.
 assert.ok(hullResponse(pond.waveLength,sunfish)<.15)
 // Greatest roll from the main wave train, in degrees: amplitude times wavenumber times response. Gentle in light air, lively when it blows.
 const roll=(sea,hull,small)=>Math.min(small?.29:1.2,sea.waves)*.55*.62*2*Math.PI/sea.waveLength*hullResponse(sea.waveLength,hull)*180/Math.PI
 assert.ok(roll(light,cutter)===0&&roll(moderate,cutter)<4&&roll(fresh,cutter)>3&&roll(fresh,cutter)<9,[roll(moderate,cutter),roll(fresh,cutter)].join())
 assert.ok(roll(light,sunfish,true)<2&&roll(moderate,sunfish,true)<5,[roll(light,sunfish,true),roll(moderate,sunfish,true)].join())
 // The sea lengthens and shortens gradually, like its height.
 const sea=lakeConditions(()=>({loss:0,bend:0,fetch:45000}));let out=sea(1,0,0,25,270,true)
 const long=out.waveLength;out=sea(5,0,0,5,270)
 assert.ok(out.waveLength<long&&out.waveLength>long*.8)
 console.log('Wavelength and hull response passed: cutter rolls %s° at 13 kn and %s° at 25 kn, Sunfish %s° at 13 kn',roll(moderate,cutter).toFixed(1),roll(fresh,cutter).toFixed(1),roll(moderate,sunfish,true).toFixed(1))
}

// Luffing displaces the free cloth, then stops when trim recovers.
sail.visible=true
const cloth=sail.geometry.attributes.position
const tipX=()=>cloth.getX(10*21+20)
flow(1,0,1,60,30,0,14)
const looseX=tipX()
flow(1.1,0,1,60,30,0,14)
assert.notEqual(tipX(),looseX)
flow(2,0,0,60,0,1,14)
assert.equal(tipX(),.5)
flow(3,0,0,0,0,0,0)
assert.equal(tipX(),.5)
