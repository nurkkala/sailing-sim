import assert from 'node:assert/strict'
import {pointing,cameraStep,feedback} from '../src/sim/device.js'

const pose=(alpha,beta=90,gamma=0)=>pointing({alpha,beta,gamma})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
assert.equal(pose(null),null)
assert.equal(pose(0,0),null)
assert.equal(cameraStep(null,pose(20)),null)
near(cameraStep(pose(359),pose(1)).pan,-2)
near(cameraStep(pose(1),pose(359)).pan,2)
near(cameraStep(pose(0),pose(0,110)).tilt,20)
// The same view after a quarter turn about the screen normal.
near(cameraStep(pose(0),pose(270,0,90)).pan,0)
near(cameraStep(pose(270,0,90),pose(280,0,90)).pan,-10)
near(cameraStep({az:-535,alt:0},{az:175,alt:0}).pan,-10)

const feel=feedback()
const sail=(relative,heading=(360-relative)%360,speed=3,power=1)=>feel(heading,relative,true,speed,power,false)
for(const side of [1,-1]){
 for(const angle of [65,40,10,-5,6,-30])assert.equal(sail(angle*side),'')
 assert.equal(sail(-55*side,undefined,.2),'')
 assert.equal(sail(-55*side,undefined,3,.1),'')
 assert.equal(sail(-55*side),'tack')
 assert.equal(sail(-65*side),'')
}
for(const angle of [60,20,-10,20,65,140,170,-175,-120])assert.equal(sail(angle),'')
for(const angle of [-60,-15,12,65])assert.equal(sail(angle,60),'')
feel(0,0,false,3,0,false)
assert.equal(sail(-60),'')
const ground=()=>feel(0,30,true,0,0,true)
assert.equal(ground(),'ground')
assert.equal(ground(),'')
sail(30,0,0)
assert.equal(ground(),'')
sail(30,0,-1)
assert.equal(ground(),'ground')
console.log('Device orientation, tack confirmation and grounding passed')
