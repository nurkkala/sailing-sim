import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as island from '../src/places/raspberry.js'
import {stride} from '../src/places/ashore.js'
import {alongside,fenderGap,halfBeam} from '../src/places/berth.js'
import {adventureFor,reached} from '../src/sim/adventures.js'
import {obstructed} from '../src/sim/obstacles.js'
import {dockNear} from '../src/world/lake-effects.js'

const {at,climb,quay,top,landing,walkable,location,heading,run,deck,halfWidth}=island
const trip=adventureFor('raspberry-light','apostles','cutter'),mooring={dock:true}
assert.equal(trip.mode,'moored')
assert.equal(trip.mark,undefined)
assert.ok(trip.ashore)
assert.ok(!reached(trip,{mooring}))
const point=landing(...trip.start)
assert.equal(location(point),'Raspberry Island pier')
assert.ok(!reached(trip,{mooring,walker:point}))
assert.equal(landing(...at(0,0)),null)
for(const [id,beam] of Object.entries(halfBeam))for(const a of [heading,heading-180]){
 const b=alongside(id,...trip.start,a)
 assert.ok(b.island&&b.a===a)
 assert.ok(Math.abs(island.dockSide(b.x,b.z)-halfWidth-beam-fenderGap)<1e-6)
 assert.ok(dockNear(island.docks,b.x,b.z,b.a,id!=='cutter').alongside)
 assert.ok(!obstructed(island.hazards,7,b.x,b.z,...quay(65,halfWidth+beam+fenderGap)))
 assert.ok(obstructed(island.hazards,3,b.x,b.z,...quay(12,-5)))
 assert.equal(b.lines.length,2)
 for(const {to} of b.lines)assert.ok(island.cleats.some(c=>c.at.every((v,i)=>v===to[i])))
}

// Holding Walk takes the bend, climbs all 76 steps, clears the fog house
// and stops with the tower in view. A turn releases the guide at once.
for(const speed of [1,3,9])for(const dt of [.0083,.0167,.032]){
 let p=point,stairs=false
 for(let i=0;i<19/(dt*speed);i++){
  p=stride(p,{ahead:1,speed},dt,walkable)
  assert.ok(!walkable.blocked(p.x,p.z)&&walkable.ground(p.x,p.z)!==null)
  if(location(p)==='Tramway steps')stairs=true
 }
 assert.ok(stairs&&p.arrived,[speed,dt])
 assert.ok(reached(trip,{mooring,walker:p})&&p.a>30&&p.a<45)
 assert.equal(location(p),'Raspberry Island Light')
 p=stride(p,{turn:1},dt,walkable)
 assert.ok(!p.arrived&&p.guide===null)
}
assert.equal(stride(point,{turn:1},.1,walkable).guide,null)
assert.equal(walkable.ground(...quay(11,3.8)),null)
assert.equal(walkable.ground(...climb(12,island.tramSide)),null)
assert.ok(Math.abs(walkable.ground(...climb(run/2))-(top+deck)/2)<1e-6)
for(const b of island.landmarks){
 const p=island.visit(b.x,b.z,0,b)
 assert.ok(p&&!walkable.blocked(p.x,p.z),b.name)
 assert.equal(location(p),b.name)
 assert.equal(island.visit(b.x,b.z,0),null)
}
const low=island.haul(0),high=island.haul(23),empty=island.haul(37)
assert.ok(low.u<high.u&&high.u>empty.u&&high.loaded&&!empty.loaded)
assert.deepEqual(low,island.haul(50))
const coast=JSON.parse(readFileSync(new URL('../data/coast.json',import.meta.url)))
const {verts,faces}=coast.land.find(i=>i.name==='Raspberry')
const mesh=island.grade(verts,faces)
assert.ok(mesh.faces.every(v=>v>=0&&v<mesh.verts.length))
assert.ok(mesh.verts.every(p=>p.every(Number.isFinite)))
assert.equal(island.bluff(...at(0,0)),top)
console.log('Raspberry Island pier, casting off, guided walk, landmark views, terrain and tram passed')
