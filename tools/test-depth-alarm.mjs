// Shallow-water alarm states.
import assert from 'node:assert/strict'
import {depthAlarm,clearance} from '../src/sim/depth-alarm.js'
const ft=.3048
let a=depthAlarm(),t=0
const feed=(depth,seconds=1,limit=10*ft)=>{let s;for(let i=0;i<seconds*20;i++){t+=.05;s=a.update(t,depth,limit)}return s}
// Deep water is quiet. Crossing the set depth sounds the alarm.
assert.equal(feed(20*ft),'clear')
assert.equal(feed(9.9*ft,.05),'alarm')
// It keeps sounding until acknowledged, then stays quiet while still shallow.
assert.equal(feed(8*ft,5),'alarm')
assert.equal(a.acknowledge(),true)
assert.equal(feed(6*ft,10),'silenced')
assert.equal(a.acknowledge(),false)
// Hovering just over the limit does not re-arm it.
assert.equal(feed(10.3*ft,5),'silenced')
for(let i=0;i<40;i++)assert.equal(feed(i%2?9.9*ft:10.4*ft,.1),'silenced')
// Clearly deeper for a couple of seconds re-arms, and the next shoal sounds again.
assert.equal(feed(12*ft,1),'silenced')
assert.equal(feed(12*ft,2),'clear')
assert.equal(feed(9*ft,.05),'alarm')
// Unacknowledged, a wobble around the limit sounds once rather than restarting.
let changes=0,before=a.state
for(let i=0;i<60;i++){const s=feed(i%2?9.8*ft:10.2*ft,.1);if(s!==before){changes++;before=s}}
assert.equal(changes,0)
// Missing soundings are their own state, not a shoal, and a short gap is ignored.
a=depthAlarm();t=0
feed(30*ft)
assert.equal(feed(null,1),'clear')
assert.equal(feed(null,1),'unknown')
assert.equal(a.acknowledge(),false)
assert.equal(feed(30*ft,.05),'clear')
feed(5*ft,.05);assert.equal(a.state,'alarm')
assert.equal(feed(null,.5),'alarm')
// Switched off by a zero limit.
assert.equal(feed(1*ft,1,0),'clear')
// Clearance under the keel.
assert.equal(clearance(10*ft,.86),7.2)
assert.equal(clearance(.5,.86),-1.2)
console.log('Depth alarm passed')
