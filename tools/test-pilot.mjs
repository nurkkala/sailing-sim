import assert from 'node:assert/strict'
import {pilot} from '../src/sim/pilot.js'
import {steer} from '../src/sim/sailing.js'

const boat={small:true},env={boat,gap:()=>100}
const base={x:0,z:0,a:359,speed:4,turn:0,rudder:0,wind:12,direction:270,heading:1,trims:[],angles:[],loose:[]}
const hold=changes=>pilot('heading',{...base,...changes})
assert.ok(hold({}).rudder>0)
assert.ok(hold({a:1,heading:359}).rudder<0)
assert.equal(hold({heading:120}).rudder,.75)
assert.equal(hold({speed:-2,heading:120}).rudder,-.75)
assert.equal(hold({direction:355}).warning,'Target into wind')
assert.equal(hold({direction:355,motor:true}).warning,'')
assert.equal(hold({direction:70}).warning,'')
assert.equal(hold({wind:0}).warning,'No wind')
assert.equal(hold({direction:37,close:6}).warning,'Target into wind')
assert.equal(hold({manual:true}).mode,'off')
assert.equal(hold({blocked:true}).mode,'off')
assert.equal(pilot('route',base).mode,'off')
let s=base
for(const mark of [[4,-100],[100,0],[-100,0],[0,-100]]){
 for(let i=0;i<500;i++){
  const controls=pilot('route',{...s,mark})
  assert.ok(Math.abs(controls.rudder)<=.75)
  s=steer(s,{...controls,rate:1},env,.03)
 }
 const {target}=pilot('route',{...s,mark})
 assert.ok(Math.abs((s.a-target+540)%360-180)<.1)
}
