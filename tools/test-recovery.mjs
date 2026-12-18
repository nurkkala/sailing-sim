import assert from 'node:assert/strict'
import {drop,recover} from '../src/sim/recovery.js'
const b=drop(0,0,0),boat={x:0,z:14,speed:4,wind:10,direction:90}
recover(b,boat,10,()=>true)
assert.equal(b.elapsed,10)
assert.ok(Math.abs(b.x+1.02888)<.001)
assert.equal(b.done,false)
recover(b,{...boat,speed:-4},1,()=>false)
assert.equal(b.closest,b.range)
assert.equal(b.done,false)
recover(b,{...boat,speed:0,z:0},1,()=>false)
assert.equal(b.done,false)
recover(b,{...boat,speed:1.5,z:12},1,()=>false)
assert.ok(b.done&&b.track.length===4)
assert.ok(b.closest<b.range)
recover(b,boat,20,()=>true)
assert.equal(b.elapsed,13)
assert.equal(drop(0,1,90).elapsed,0)
