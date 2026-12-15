// Raindrops on the lens scale with the rain and clear after it.
import assert from 'node:assert/strict'
import {droplets,strength} from '../src/world/lens.js'
let seed=7
const random=()=>(seed=(seed*16807)%2147483647)/2147483647
const run=(lens,seconds,wet,few)=>{for(let i=0;i<seconds*30;i++)lens.step(1/30,wet,few);return lens.drops.length}
// Dry air leaves the lens clean.
const lens=droplets(random)
assert.equal(run(lens,20,0),0)
// Drizzle puts a few drops on it, a downpour many, and never more than the cap.
const drizzle=run(lens,20,.15),heavy=run(lens,20,.9)
assert.ok(drizzle>2&&drizzle<30,String(drizzle))
assert.ok(heavy>1.8*drizzle&&heavy<=70,String(heavy))
for(const d of lens.drops)assert.ok(d.x>=0&&d.x<=1&&d.y>=0&&d.y<1.05&&d.r>0&&d.r<.04&&strength(d)>=0&&strength(d)<=1)
// When the rain stops they dry off within a few seconds and no more arrive.
assert.ok(run(lens,1.5,0)<heavy)
assert.equal(run(lens,4,0),0)
assert.equal(run(lens,10,0),0)
// Reduced effects halve the count.
const fewer=droplets(random),full=droplets(random)
assert.ok(run(fewer,20,.9,true)<=35&&run(full,20,.9)>40)
// A drop fades in and out rather than popping.
assert.equal(strength({age:0,life:5}),0);assert.equal(strength({age:1,life:5}),1);assert.ok(strength({age:4.7,life:5})<.3)
full.clear();assert.equal(full.drops.length,0)
console.log('Lens droplets passed')
