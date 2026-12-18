import assert from 'node:assert/strict'
import {kite,fillKite} from '../src/sim/spinnaker.js'
import {sail} from '../src/sim/sailing.js'
assert.deepEqual(kite({up:1,trim:300}),{up:false,trim:58})
for(const side of [-1,1]){
 const fill=(angle,trim,up=true,wind=15)=>fillKite(null,{up,trim},2,Math.abs(angle),{angle:angle*side,speed:wind},wind)
 const best=fill(100,54)
 assert.equal(best.loose,0)
 assert.equal(Math.sign(best.turn),-side)
 assert.ok(best.drive>fill(100,88).drive)
 assert.ok(fill(100,88).loose>.5)
 assert.ok(fill(45,54).collapsed&&fill(45,54).loose===1)
 assert.equal(fill(45,54).drive,0)
 assert.equal(fill(45,54,false).loose,0)
 assert.equal(fill(45,54,true,0).loose,0)
}
const speed=(up,direction)=>{
 const env={wind:12,direction,gap:()=>100,sound:()=>50,inBounds:()=>true,boat:{drive:[.69,.31],maxTrim:[87,76],limit:5.6,small:true}}
 const hands={auto:true,manual:[0,0],raised:[true,true],kite:{up,trim:60}}
 let state={a:0,x:0,z:0,speed:0,rate:1,heel:0,turn:0,rudder:0,trims:[30,22],angles:[0,0],loose:[0,0]}
 for(let i=0;i<400;i++)state=sail(state,hands,env,.05)
 return state.speed
}
assert.equal(speed(true,55),speed(false,55))
for(const angle of [110,150,175])assert.ok(speed(true,angle)>speed(false,angle))
