// The guided first sail advances only on what the sailor does.
import assert from 'node:assert/strict'
import {lesson,steps,obstacle} from '../src/sim/lesson.js'
const base={heading:0,wind:90,speed:3,power:1,sail:true,motor:false,moored:false,breeze:10}
const L=lesson()
assert.equal(L.active,false);assert.equal(L.update(base,.1),null)
L.start(base)
const run=(state,seconds)=>{let view;for(let i=0;i<seconds*10;i++)view=L.update({...base,...state},.1);return view}
// Steer: nothing happens until she has turned well off her course.
assert.equal(run({heading:10},3).id,'steer')
assert.equal(run({heading:340},.1).id,'steer')
assert.equal(run({heading:30},.2).id,'nogo')
// No-go: brushing through head to wind is not enough. Holding there is.
assert.equal(run({wind:20},1).id,'nogo')
assert.equal(run({wind:60},1).id,'nogo')
let view=run({wind:-15,speed:.4},1.5)
assert.equal(view.id,'nogo');assert.ok(view.progress>.6&&view.progress<1)
assert.equal(run({wind:-15,speed:.4},.7).id,'reach')
// Reach: needs the wind abeam and way on.
assert.equal(run({wind:-90,speed:.5},5).id,'reach')
assert.equal(run({wind:-170,speed:4},5).id,'reach')
assert.equal(run({wind:-95,speed:3},3.2).id,'ease')
// Ease, then trim: a full bar at the start does not skip the easing.
assert.equal(run({wind:-95,power:1},3).id,'ease')
assert.equal(run({wind:-95,power:.3},.7).id,'trim')
assert.equal(run({wind:-95,power:.7},4).id,'trim')
assert.equal(run({wind:-95,power:.95},2.2).id,'tack')
// Tack: falling off and coming back on the same side is not a tack, nor is getting stuck in irons.
assert.equal(run({wind:-60},1).id,'tack')
assert.equal(run({wind:-120},3).id,'tack')
assert.equal(run({wind:-10,speed:.5},4).id,'tack')
assert.match(run({wind:-10,speed:.1},.2).blocked,/Stalled head to wind/)
assert.equal(run({wind:-10,speed:2},.2).blocked,'')
assert.equal(run({wind:20,speed:.5},3).id,'tack')
assert.equal(run({wind:55,speed:2.5},1.7).id,'gybe')
// Gybe: a tack back does not count. The stern has to pass through the wind.
assert.equal(run({wind:10,speed:1},1).id,'gybe')
assert.equal(run({wind:-60,speed:3},3).id,'gybe')
assert.equal(run({wind:-175,speed:4},1).id,'gybe')
assert.equal(run({wind:170,speed:4},1).id,'gybe')
view=run({wind:110,speed:4},2)
assert.equal(view.id,'gybe')            // same side as at the start of the step (starboard, after the tack)
// She began this step with the wind to starboard, so port is the new side.
assert.equal(run({wind:-175,speed:4},.5).id,'gybe')
assert.equal(run({wind:-110,speed:4},1.4).id,'gybe')
assert.deepEqual(L.update({...base,wind:-110,speed:4},.2),{finished:true})
assert.equal(L.active,false);assert.equal(L.finished,true)

// Skipping moves on one step, and leaving stops at any point.
const M=lesson();M.start(base)
M.skip(base);assert.equal(M.update(base,.1).id,'nogo')
M.skip(base);M.skip(base)
assert.equal(M.update({...base,power:1},.1).id,'ease')
M.leave();assert.equal(M.active,false);assert.equal(M.update(base,.1),null)
const N=lesson();N.start(base);for(const s of steps)N.skip(base)
assert.equal(N.finished,true)
// Things that stop any step from finishing are named, most pressing first.
assert.match(obstacle({...base,moored:true}),/anchor/)
assert.match(obstacle({...base,sail:false}),/Raise the mainsail/)
assert.match(obstacle({...base,motor:true}),/motor/)
assert.match(obstacle({...base,breeze:2}),/too little wind/)
assert.equal(obstacle(base),'')
const O=lesson();O.start(base)
for(let i=0;i<50;i++)view=O.update({...base,heading:90,motor:true},.1)
assert.equal(view.id,'steer');assert.match(view.blocked,/motor/)
assert.equal(steps.length,7)
console.log('Lesson steps passed')
