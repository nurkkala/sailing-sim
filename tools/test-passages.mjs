// Logbook totals and entries.
import assert from 'node:assert/strict'
import {tally,entry,entries,duration} from '../src/sim/passages.js'
const t0=Date.UTC(2026,6,18,20)
// Ten minutes north at 2.5 m/s in a steady 12 kn.
const log=tally()
assert.equal(log.worth,false)
for(let i=0;i<=600;i++)log.step(i?1:0,0,-2.5*i,4.86,12,t0+i*1000)
let s=log.totals
assert.equal(s.seconds,600);assert.ok(Math.abs(s.metres-1500)<1e-6);assert.equal(s.started,t0+1000)
assert.equal(log.worth,true)
// A pause adds nothing: no steps arrive. A relocation adds time only after it, and no distance for the jump.
log.jump()
log.step(1,5000,5000,4.86,20,t0+700000)
s=log.totals
assert.equal(s.seconds,601);assert.ok(Math.abs(s.metres-1500)<1e-6)
log.step(1,5000,4997.5,6,20,t0+701000)
assert.ok(Math.abs(log.totals.metres-1502.5)<1e-6)
// Accelerated passages count simulated time.
log.step(20,5000,4947.5,6,20,t0+721000)
assert.equal(log.totals.seconds,622)
// The entry: average speed is distance over time under way, wind is time-weighted.
const made=entry(log.totals,{lake:'Dowling Lake',boat:'Sunfish',weather:'Fair weather',logged:t0+9e6})
assert.equal(made.seconds,622);assert.equal(made.metres,1553)
assert.equal(made.knots,Math.round(1552.5/622/.514444*10)/10)
assert.equal(made.wind,Math.round((600*12+22*20)/622));assert.equal(made.topWind,20);assert.equal(made.topSpeed,6)
assert.equal(made.lake,"Dowling Lake");assert.equal(made.started,t0+1000)
// Totals survive a reload and carry on.
const again=tally(JSON.parse(JSON.stringify(log.totals)))
assert.deepEqual(again.totals,log.totals)
again.step(1,0,0,3,10,t0);again.step(1,0,3,3,10,t0)
assert.equal(again.totals.seconds,624);assert.ok(Math.abs(again.totals.metres-1555.5)<1e-6)
// Damaged totals start from zero.
assert.equal(tally({seconds:'x'}).totals.seconds,0)
assert.equal(tally({seconds:5,metres:-1,windSum:0,topSpeed:0,topWind:0}).totals.seconds,0)
log.reset();assert.equal(log.totals.metres,0);assert.equal(log.worth,false)
// Too short or too still is not worth an entry.
const brief=tally();for(let i=0;i<30;i++)brief.step(1,0,-3*i,5,10,t0);assert.equal(brief.worth,false)
const still=tally();for(let i=0;i<300;i++)still.step(1,0,0,0,10,t0);assert.equal(still.worth,false)
// Stored entries are checked one by one.
const kept=entries([made,{...made,metres:'far'},null,{lake:'x'},{...made,boat:'Cutter'}])
assert.equal(kept.length,2);assert.deepEqual(kept[0],made);assert.equal(kept[1].boat,'Cutter')
assert.deepEqual(entries('nonsense'),[]);assert.deepEqual(entries(null),[])
assert.equal(entries(Array(300).fill(made)).length,200)
assert.equal(duration(622),'10 min');assert.equal(duration(3900),'1 h 05 min');assert.equal(duration(20),'0 min')
console.log('Logbook totals passed')
