import assert from 'node:assert/strict'
import {setImmediate} from 'node:timers/promises'
import {runTests,workerCount} from './workers.mjs'

const mac=env=>workerCount(env,'darwin')
assert.equal(mac({}),8)
assert.equal(mac({GPU:'1',KIND:'browser'}),8)
for(const env of [{CI:'true'},{SHARD:'1/8'},{GPU:'0'},{KIND:'unit'},{JOBS:'1'},{JOBS:'invalid'}]){
 assert.equal(mac(env),1)
}
assert.equal(mac({JOBS:'3'}),3)
assert.equal(workerCount({},'linux'),1)

const lights=['test-nav-lights.py']
const other=[['test-lights.mjs'],['test-persistence.py','harriet'],['test-persistence.py','apostles']]
const all=[other[0],lights,...other.slice(1)]
async function check(tests,jobs,expected,peak){
 let active=0,max=0
 const seen=[]
 await runTests(tests,jobs,async test=>{
  seen.push(test)
  max=Math.max(max,++active)
  await setImmediate()
  if(test===lights)assert.equal(active,1)
  active--
 })
 assert.equal(active,0)
 assert.equal(max,peak)
 assert.deepEqual(seen,expected)
}
await check(all,2,[lights,...other],2)
await check(all,1,all,1)
await check(other,8,other,3)
await check([lights],8,[lights],1)
await check([],8,[],0)
