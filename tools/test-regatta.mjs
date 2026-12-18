import assert from 'node:assert/strict'
import {opponents,sailOpponent,standings} from '../src/sim/regatta.js'
import {race} from '../src/sim/race.js'
const water=()=>true
for(const direction of [0,90,180,270,45,135]){
 const run=race([[-40,0],[40,0],[0,-120,-1],[100,-110,1]],[0,20],0)
 const fleet=opponents(run,water)
 assert.equal(fleet.length,3)
 let changes=0
 for(let i=1;i<=4000;i++)for(const b of fleet){
  const tack=b.tack
  sailOpponent(b,10,direction,.1,i/10,water)
  if(tack!==b.tack)changes++
 }
 if(!direction)assert.ok(changes>2)
 const rows=standings(run,fleet)
 assert.ok(rows.slice(0,3).every(row=>row.leg===4&&Number.isFinite(row.time)))
 assert.ok(rows[0].time<=rows[1].time&&rows[1].time<=rows[2].time)
 assert.equal(rows.at(-1).name,'You')
 run.penalties.push('Early start')
 assert.equal(standings(run,fleet).at(-1).faults,1)
 const stalled=opponents(run,water)[0]
 sailOpponent(stalled,0,direction,.1,20,water)
 assert.equal(stalled.speed,0)
}
