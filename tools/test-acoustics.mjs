// Thunder delay and halyard timing.
import assert from 'node:assert/strict'
import {strikeDistance,rumble,thunderQueue,halyards} from '../acoustics.js'

// Sound takes about three seconds a kilometre.
assert.ok(Math.abs(rumble(1000).delay-2.92)<.05)
assert.ok(Math.abs(rumble(6860).delay-20)<.01)
// Farther thunder is quieter, duller and longer. Very distant strikes are silent.
let last=rumble(200)
for(const d of [800,2000,5000,12000]){
 const r=rumble(d)
 assert.ok(r.level<last.level&&r.cutoff<=last.cutoff&&r.seconds>=last.seconds,'at '+d)
 last=r
}
assert.equal(rumble(30000).level,0)
assert.ok(rumble(300).crack>.5&&rumble(3000).crack===0)
// Strikes close in as the core arrives, and stay within a believable range.
for(let i=0;i<200;i++){
 const far=strikeDistance(i,33),near=strikeDistance(i,56)
 assert.ok(near<far&&near>300&&near<1300&&far<13500,i+' '+near+' '+far)
}
// One strike queues one sound, heard only once its delay has passed.
const queue=thunderQueue()
assert.equal(queue.strike(100,7,3430),true)
assert.equal(queue.strike(100.5,7,3430),false)
assert.deepEqual(queue.due(109.9),[])
const heard=queue.due(110.01)
assert.equal(heard.length,1)
assert.equal(heard[0].distance,3430)
assert.deepEqual(queue.due(200),[])
// A nearer second strike can overtake the first.
queue.strike(300,8,6860);queue.strike(305,9,343)
assert.equal(queue.due(306.1)[0].distance,343)
assert.equal(queue.pending,1)
// Restarting drops what was waiting and lets the same strike number count again.
queue.clear()
assert.equal(queue.pending,0)
assert.deepEqual(queue.due(1e6),[])
assert.equal(queue.strike(1,9,343),true)

// Halyards. A fixed random sequence keeps the test repeatable.
function run(wind,roll=()=>0,seconds=120){
 let seed=1
 const random=()=>(seed=(seed*16807)%2147483647)/2147483647
 const tap=halyards(random),times=[],levels=[]
 for(let t=0;t<seconds;t+=1/60){
  const w=typeof wind==='function'?wind(t):wind
  const hit=tap(t,w,roll(t))
  if(hit){times.push(t);levels.push(hit.level);assert.ok(hit.level>0&&hit.level<=1&&hit.pitch>.8&&hit.pitch<1.25)}
 }
 return {times,levels}
}
// Silent in calm air.
assert.equal(run(0).times.length,0)
assert.equal(run(3).times.length,0)
// More wind means more and louder taps.
const light=run(7),fresh=run(16),strong=run(28)
assert.ok(light.times.length>20&&light.times.length<fresh.times.length&&fresh.times.length<strong.times.length,[light.times.length,fresh.times.length,strong.times.length].join())
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
assert.ok(mean(light.levels)<mean(fresh.levels)&&mean(fresh.levels)<mean(strong.levels))
// Rolling shakes them faster.
const rolling=run(12,t=>.12*Math.sin(t*2.1)),still=run(12)
assert.ok(rolling.times.length>1.2*still.times.length,rolling.times.length+' '+still.times.length)
// No steady beat: gaps between taps vary widely.
const gaps=fresh.times.slice(1).map((t,i)=>t-fresh.times[i])
const spread=Math.sqrt(mean(gaps.map(g=>(g-mean(gaps))**2)))/mean(gaps)
assert.ok(spread>.45,'gap spread '+spread)
assert.ok(new Set(gaps.map(g=>g.toFixed(2))).size>gaps.length*.3)
// A gust in the middle of a quiet spell brings them on and they fade again after it.
const gust=run(t=>t>40&&t<80?18:3)
assert.ok(gust.times.length>20&&gust.times.every(t=>t>40&&t<80.2))
console.log('Thunder delay and halyard timing passed')
