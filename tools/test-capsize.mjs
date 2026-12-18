import assert from 'node:assert/strict'
import {overload,tipped} from '../src/sim/capsize.js'

for(const side of [1,-1]){
 let n=0
 for(let i=0;i<100;i++)n=overload(n,side*20,.05,true)
 assert.equal(n,0)
 for(let i=0;i<50;i++)n=overload(n,side*24,.05,true)
 assert.ok(!tipped(n))
 assert.equal(overload(n,side*24,.05,false),0)
 assert.equal(overload(n,side*12,.05,true),0)
 assert.equal(overload(n,-side*24,.05,true),-side*.05)
 for(let i=0;i<12;i++)n=overload(n,side*24,.05,true)
 assert.ok(tipped(n))
 assert.equal(Math.sign(n),side)
}
