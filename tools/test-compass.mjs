import assert from 'node:assert/strict'
import {apparentWind,sailLimits} from '../src/sim/sailing.js'
import {readings,offBow,windHistory,windowSeconds} from '../src/sim/compass.js'
import {units,defaults} from '../src/sim/units.js'

const limits=sailLimits({})
const read=state=>readings({a:350,wind:12,relative:20,speed:0,x:10,z:12,limits,...state})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)
// A northerly shift across the bow changes tack without flipping the bearings.
let d=read()
assert.equal(d.from,10)
assert.equal(d.port,62)
assert.equal(d.starboard,318)
assert.equal(d.next,'port')
near(d.awa,d.twa)
near(d.aws,12)
assert.equal(offBow(d.awa),'20° stbd')
assert.equal(read({relative:-20}).next,'starboard')
assert.equal(offBow(-32),'32° port')
assert.equal(offBow(-.2),'0° ahead')
assert.equal(offBow(-179.8),'180° aft')
assert.equal(read({relative:0}).next,null)
assert.equal(read({relative:180}).next,null)
assert.deepEqual([limits.noGo,limits.full],[34,52])
const cat=sailLimits({cat:{close:7}})
assert.equal(cat.noGo,41)
assert.equal(read({limits:cat}).port,69)
assert.equal(read({limits:cat}).starboard,311)
for(const speed of [-4,0,6]){
 for(const relative of [-120,0,45,90,180]){
  const model=apparentWind(relative,12,speed)
  const r=read({relative,speed})
  near(r.aws,model.speed)
  near(Math.abs(r.awa),Math.abs(model.angle))
 }
}
assert.equal(read({relative:0,speed:6}).aws,18)
assert.equal(read({relative:0,speed:-4}).aws,8)
assert.ok(read({relative:90,speed:6}).awa<90)
assert.ok(read({relative:90,speed:-4}).awa>90)
d=read({wind:0})
for(const k of ['from','twa','awa','port','starboard','next'])assert.equal(d[k],null,k)
assert.equal(offBow(null),'—')
assert.equal(read({wind:0,speed:5}).awa,0)
assert.equal(read({wind:0,speed:-5}).awa,-180)
assert.equal(read({relative:180,speed:12}).awa,null)
for(const [distance,label] of [['nautical','12.0 kn'],['metric','22.2 km/h'],['statute','13.8 mph']]){
 const u=units({...defaults,distance})
 assert.equal(u.speed(read().aws)+' '+u.speedUnit,label)
}
// The mark's bearing stays fixed as the boat turns. Only its angle on the rose changes.
const mark=[30,12,1]
for(const a of [0,90,357]){
 const r=read({a,mark,grid:.25})
 assert.equal(r.target,90.25)
 assert.equal(r.target-r.heading,90-a)
}
assert.equal(read({mark:[10,-1,2]}).target,0)
assert.equal(read({mark:[10,12,2]}).target,null)
assert.equal(read().target,null)
const {samples,record}=windHistory()
record(0,8,359)
record(0,9,11)
record(1,8,123)
record(2,11,1)
record(4,5,358)
assert.deepEqual(samples.map(p=>p.direction),[359,361,358])
assert.deepEqual(samples.map(p=>p.speed),[8,11,5])
record(6,0,72)
assert.equal(samples.at(-1).direction,null)
record(8,8,2)
assert.equal(samples.at(-1).direction,362)
for(let i=10;i<=600;i+=2)record(i,9,i%360)
assert.equal(samples.length,windowSeconds/2+1)
assert.equal(samples[0].time,600-windowSeconds)
record(1200,5,115)
assert.deepEqual(samples,[{time:1200,speed:5,direction:115}])
record(0,6,70)
assert.deepEqual(samples,[{time:0,speed:6,direction:70}])
const log=windHistory()
log.record(0,10,112);log.reset()
assert.equal(log.samples.length,0)
console.log('True and apparent wind, tacks, bearing and simulated wind history passed')
