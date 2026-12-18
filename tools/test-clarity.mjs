import assert from 'node:assert/strict'
import {visibility,bottomGrid} from '../src/world/clarity.js'

for(const lake of ['apostles','portage','harriet','dowling']){
 assert.equal(visibility(0,lake),1)
 assert.ok(visibility(1,lake)>visibility(8,lake))
 for(const missing of [null,undefined,NaN,-1,Infinity])assert.equal(visibility(missing,lake),0)
}
assert.ok(visibility(3,'apostles')>visibility(3,'harriet'))
assert.ok(visibility(3,'harriet')>visibility(3,'portage'))
let calls=0
const sample=(x,z)=>x<0?null:Math.abs(x+z)/30
const grid=bottomGrid('harriet',(x,z)=>{calls++;return sample(x,z)})
const n=grid.size
assert.deepEqual(grid.update(0,0),[0,0,5*n])
assert.equal(grid.data[(n*n-1)/2],255)
assert.equal(grid.data[0],0)
assert.equal(grid.update(1,2),undefined)
assert.equal(calls,n*n)
grid.update(5,0)
assert.equal(calls,n*n+n)
for(const [x,z] of [[5,0],[-5,10],[2500,100],[0,0]]){
 grid.update(x,z)
 const fresh=bottomGrid('harriet',sample)
 fresh.update(x,z)
 assert.deepEqual(grid.data,fresh.data)
}
