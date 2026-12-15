// Graphics quality steps down only after frames stay slow.
import assert from 'node:assert/strict'
import {levels,lower,frameWatch} from '../src/sim/quality.js'
const feed=(watch,dt,seconds)=>{let fired=0;for(let t=0;t<seconds;t+=dt)if(watch.add(dt))fired++;return fired}
// Smooth frames never trip it.
assert.equal(feed(frameWatch(),1/60,60),0)
assert.equal(feed(frameWatch(),1/30,60),0)
// Twelve frames a second does, after the warm-up and four slow seconds, and then not again for another four.
let watch=frameWatch()
assert.equal(feed(watch,1/12,6.5),0)
assert.equal(feed(watch,1/12,1),1)
assert.equal(feed(watch,1/12,3),0)
assert.equal(feed(watch,1/12,1),1)
// A hitch in an otherwise smooth run is ignored, and so is the slow start while shaders compile.
watch=frameWatch()
for(let i=0;i<40;i++){assert.equal(feed(watch,1/60,3),0);assert.equal(watch.add(.4),false)}
watch=frameWatch()
assert.equal(feed(watch,.2,2.8),0);assert.equal(feed(watch,1/60,30),0)
// A gap as long as a hidden tab neither counts nor trips it.
watch=frameWatch();feed(watch,1/60,5)
for(let i=0;i<20;i++)assert.equal(watch.add(5),false)
// A slow spell that recovers before four seconds does nothing.
watch=frameWatch();feed(watch,1/60,5)
assert.equal(feed(watch,1/12,2.5),0);assert.equal(feed(watch,1/60,3),0);assert.equal(feed(watch,1/12,2.5),0)
// After a reset it warms up again.
watch=frameWatch();feed(watch,1/12,8);watch.reset()
assert.equal(feed(watch,1/12,5),0)
// Levels only go down by themselves, one at a time, and low draws less of everything.
assert.deepEqual(lower,{high:'balanced',balanced:'low'})
assert.ok(levels.high.ratio>levels.balanced.ratio&&levels.balanced.ratio>levels.low.ratio)
assert.ok(levels.low.trees<1&&levels.low.mirror>1&&levels.low.few&&!levels.balanced.few)
console.log('Quality watch passed')
