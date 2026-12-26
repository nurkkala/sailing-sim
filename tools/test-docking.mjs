import assert from 'node:assert/strict'
import {at,place} from '../src/places/bayfield.js'
import {approach,docking} from '../src/sim/docking.js'
for(const side of ['upwind','downwind']){
 const start=approach(side)
 assert.deepEqual(start,approach(side))
 const [s]=place(start.x,start.z)
 assert.ok(s>200)
 assert.equal(start.direction,side==='upwind'?90:270)
}
const point=at(160.5,0)
assert.equal(docking(...point,0,0).score,100)
assert.equal(docking(...point,180,0).score,100)
assert.equal(docking(...point,15,.5).score,60)
for(const args of [[0,0,true],[0,-2],[40,0],[0,1.1]])assert.equal(docking(...point,...args).score,0)
assert.equal(docking(...at(200,0),0,0).ready,false)
