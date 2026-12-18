import assert from 'node:assert/strict'
import {passage,gates,sailLeg} from '../src/sim/circuit.js'

let p=passage({next:9})
assert.equal(p.next,0)
for(const [i,{x,z,dx,dz}] of gates.entries()){
 assert.equal(p.next,i)
 assert.ok(!sailLeg(p,x+dx,z+dz,x-dx,z-dz,1))
 assert.ok(!sailLeg(p,x-dx+170*dz,z-dz-170*dx,x+dx+170*dz,z+dz-170*dx,1))
 assert.ok(sailLeg(p,x-dx,z-dz,x+dx,z+dz,1))
 p=passage(JSON.parse(JSON.stringify(p)))
}
assert.equal(p.next,gates.length)
assert.equal(p.seconds,(gates.length-1)*3)
assert.ok(Math.abs(p.metres-p.seconds*2)<.01)
assert.ok(!sailLeg(p,1,2,3,4,5))
assert.equal(p.jumps,0)
const jumped=passage({...p,next:2})
assert.ok(!sailLeg(jumped,0,0,1000,1000,1))
assert.equal(jumped.next,2)
assert.equal(jumped.jumps,1)
assert.equal(jumped.metres,p.metres)
