import assert from 'node:assert/strict'
import {at,place} from '../src/places/bayfield.js'
import {approach,docking} from '../src/sim/docking.js'
for(const side of ['upwind','downwind']){
 const start=approach(side)
 assert.deepEqual(start,approach(side))
 const [s]=place(start.x,start.z)
 assert.ok(s>200)
 assert.equal(start.direction,side==='upwind'?124:304)
}
const point=at(160.5,0)
assert.equal(docking(...point,34,0).score,100)
assert.equal(docking(...point,214,0).score,100)
assert.equal(docking(...point,49,.5).score,60)
for(const args of [[34,0,true],[34,-2],[74,0],[34,1.1]])assert.equal(docking(...point,...args).score,0)
assert.equal(docking(...at(200,0),34,0).ready,false)
