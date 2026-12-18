// Polars come from the physics model itself.
import assert from 'node:assert/strict'
import {step} from '../src/sim/sailing.js'
import {targetSpeed,polar,polars,lookup} from '../src/sim/polar.js'
const boats={cutter:{drive:[.51,.32,.17],draft:1.37,limit:8.3,motor:6.4,small:false,maxTrim:[87,76,67]},
 sloop:{drive:[.69,.31],draft:.86,limit:5.6,motor:4.4,small:true,maxTrim:[87,76,67]},
 sunfish:{drive:[1],draft:.83,limit:6.4,motor:4,small:true,maxTrim:[87,76,67]}}
const up=n=>[true,true,true].map((_,i)=>i<n)
for(const [name,boat] of Object.entries(boats)){
 const sails=up(boat.drive.length),curve=polar(boat,12,sails)
 // No way on head to wind, fastest somewhere off the wind, never past hull speed.
 assert.equal(curve.points[0].speed,0,name)
 assert.equal(lookup(curve,20),0)
 const fastest=curve.points.reduce((a,b)=>b.speed>a.speed?b:a)
 assert.ok(fastest.angle>=80&&fastest.angle<=140&&fastest.speed>3&&fastest.speed<=boat.limit+1e-6,name+' fastest at '+fastest.angle)
 // Best progress to windward is close-hauled, and downwind somewhere broad or dead astern.
 assert.ok(curve.upwind.angle>=38&&curve.upwind.angle<=62&&curve.upwind.vmg>1.5,name+' upwind '+curve.upwind.angle)
 assert.ok(curve.downwind.angle>=140&&curve.downwind.vmg<-2,name+' downwind '+curve.downwind.angle)
 // It is the model's own answer: sailing the full simulation on that heading settles at the same speed.
 for(const angle of [50,90,135]){
  const env={boat,wind:12,direction:angle,inland:false,feetWarning:1,gap:()=>1e5,sound:()=>100,inBounds:()=>true,docks:null}
  let s={x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:100,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],power:[0,0,0],notice:'',relative:0}
  for(let i=0;i<9000;i++)s=step(s,{rudder:0,manual:[0,0,0],auto:true,rate:1,raised:sails},env,.02)
  assert.ok(Math.abs(s.speed-lookup(curve,angle))<.03,name+' at '+angle+': '+s.speed+' vs '+lookup(curve,angle))
  assert.ok(Math.abs(lookup(curve,-angle)-lookup(curve,angle))<1e-9)
 }
 // More wind, more speed, until the hull limit.
 assert.ok(targetSpeed(boat,6,90,sails)<targetSpeed(boat,12,90,sails))
 assert.ok(targetSpeed(boat,40,90,sails)<=boat.limit+1e-6)
 assert.equal(polar(boat,0,sails).upwind,null)
}
// Dousing sails lowers the target, and bare poles have none.
const cutter=boats.cutter
const full=targetSpeed(cutter,12,90),mainOnly=targetSpeed(cutter,12,90,[true,false,false]),bare=targetSpeed(cutter,12,90,[false,false,false])
assert.ok(mainOnly<full&&mainOnly>1&&bare===0,[full,mainOnly,bare].join())
assert.equal(polar(cutter,12,[false,false,false]).top,0)
// The cache recomputes only when the wind or the sails change.
const of=polars(cutter),first=of(12.1,up(3))
assert.equal(of(12.2,up(3)),first)
assert.notEqual(of(14,up(3)),first)
assert.notEqual(of(12.1,[true,false,true]),first)

// The crew must move in the polar model and on the boat at the same time.
const hobie={...boats.sloop,drive:[.73,.27],limit:17,cat:{pace:.8,close:7,stiff:128,crew:1.38}}
const curveFor=polars(hobie)
for(const [crew,expected] of [[0,7.53],[.5,11.79],[1,16.74]]){
 const target=targetSpeed(hobie,20,90,up(2),crew)
 assert.ok(Math.abs(target-expected)<.02,'crew '+crew+' produced '+target)
 assert.equal(lookup(curveFor(20,up(2),crew),90),target)
}
console.log('Polars passed')
