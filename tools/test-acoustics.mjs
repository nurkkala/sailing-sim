// Thunder delay and halyard timing.
import assert from 'node:assert/strict'
import {strikeDistance,rumble,thunderQueue,halyards} from '../src/audio/acoustics.js'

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
// Sheets and winches.
{
 const {sheets}=await import('../src/audio/acoustics.js')
 const run=(watch,frames,step)=>{let trims=[40,30,20],total=[0,0,0],ran=[0,0,0];watch(trims,1/60)
  for(let f=0;f<frames;f++){trims=trims.map((t,i)=>Math.max(4,Math.min(87,t+step[i])));const now=watch(trims,1/60);now.forEach((s,i)=>{total[i]+=s.clicks;if(s.run>0)ran[i]++})}
  return {total,ran,trims}}
 // A cutter: every sheet is on a winch. Hauling the jib alone clicks the jib winch alone, and its line alone runs.
 let got=run(sheets([true,true,true]),50,[0,-28/60,0])
 assert.deepEqual(got.ran,[0,50,0]);assert.ok(got.total[1]>=8&&got.total[1]<=10,String(got.total[1]));assert.equal(got.total[0]+got.total[2],0)
 // Easing runs the line with no clicks.
 got=run(sheets([true,true,true]),60,[28/60,0,0])
 assert.deepEqual(got.ran,[60,0,0]);assert.deepEqual(got.total,[0,0,0])
 // At the end of its travel the sheet stops and so does the sound, though the hand is still on it.
 got=run(sheets([true,true,true]),240,[0,0,-28/60])
 assert.equal(got.trims[2],4);assert.ok(got.ran[2]>30&&got.ran[2]<36,String(got.ran[2]));assert.ok(got.total[2]>=6&&got.total[2]<=7)
 // A dinghy has no winch: the line runs, nothing clicks.
 got=run(sheets([false]),60,[-28/60,0,0])
 assert.equal(got.ran[0],60);assert.equal(got.total[0],0)
 // Two sheets at once are heard separately, and a sail settling by a hair is not a sheet being worked.
 got=run(sheets([true,true,true]),60,[-28/60,28/60,.005])
 assert.ok(got.total[0]>8&&got.total[1]===0&&got.ran[1]===60&&got.ran[2]===0)
 // Faster hauling is louder and clicks faster. A long pause between frames is ignored.
 const quick=sheets([true]),slow=sheets([true]);quick([40],1/60);slow([40],1/60)
 assert.ok(quick([39.5],1/60)[0].run>slow([39.9],1/60)[0].run)
 const idle=sheets([true]);idle([40],1/60);assert.equal(idle([20],5)[0].run,0)
}
console.log('Thunder delay and halyard timing passed')
