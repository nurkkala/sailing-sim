import assert from 'node:assert/strict'
import {liftBridge,middle,raised,gridPoint} from '../src/sim/lift.js'
import {obstructed} from '../src/sim/obstacles.js'
globalThis.location={search:'?lake=portage'}
globalThis.Path2D=class {moveTo(){} lineTo(){} closePath(){} addPath(){}}
globalThis.document={createElement:()=>({getContext:()=>({})})}
const {starts,onLand,inBounds,gap}=await import('../src/places/geography.js')
const {sound}=await import('../src/places/sounder.js')
const {lake}=await import('../src/places/voyage.js')
for(const [name,x,z] of starts){
 console.log(name,sound(x,z))
 assert.ok(inBounds(x,z)&&!onLand(x,z)&&gap(x,z)>12&&sound(x,z)>1.5)
}
for(const [x,z,a,b,angle] of lake.routes){
 const r=angle*Math.PI/180
 for(let t=0;t<6.29;t+=.02){
  const u=a*Math.cos(t),v=b*Math.sin(t)
  assert.ok(!onLand(x+u*Math.cos(r)-v*Math.sin(r),z+u*Math.sin(r)+v*Math.cos(r)),x+' '+t)
 }
}
for(const side of [-1,1]){
 const bridge=liftBridge(true),dinghy=liftBridge(false)
 const crosses=(b,v)=>obstructed(b.lines,7,...gridPoint(side*30,v),...gridPoint(-side*30,v))
 assert.ok(crosses(bridge,0)&&!crosses(dinghy,0))
 assert.equal(bridge.step(side*200,0,50),middle)
 assert.ok(bridge.step(side*140,0,5)>middle&&crosses(bridge,0))
 assert.equal(bridge.step(side*100,0,30),raised)
 assert.ok(!crosses(bridge,0)&&crosses(bridge,38)&&crosses(dinghy,-38))
 assert.equal(bridge.step(-side*205,0,90),raised)
 assert.equal(bridge.step(-side*300,0,90),middle)
 assert.equal(bridge.step(0,0,0,true),raised)
}
