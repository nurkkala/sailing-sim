// Closest approach and the close-quarters lookout.
import assert from 'node:assert/strict'
import {velocity,approach,lookout,describe} from '../src/sim/collision.js'
const near=(a,b,tol=.01)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b)
// North is -z. Five knots north covers 2.57 m each second.
near(velocity(0,5)[1],-2.572);near(velocity(90,5)[0],2.572);near(velocity(90,5)[1],0)
const me={x:0,z:0,velocity:velocity(0,5)}
const ship=(x,z,course,speed,id='A',name='Sailboat 1')=>({id,name,x,z,course,speed})
const meet=(v)=>approach(me,{x:v.x,z:v.z,velocity:velocity(v.course,v.speed)})

// Crossing: she comes from the east to the point we both reach in 100 s. A collision course.
let crossing=ship(257.2,-257.2,270,5)
near(meet(crossing).cpa,0,.5);near(meet(crossing).tcpa,100,.5)
// Crossing well ahead: she passes the meeting point 40 s before us, so the closest approach is a real distance.
let ahead=ship(154.3,-257.2,270,5)
assert.ok(meet(ahead).cpa>60&&meet(ahead).tcpa>0)
// Parallel, same speed, 30 m abeam: range never changes, so there is no approach to warn of.
let parallel=ship(30,0,0,5)
assert.equal(meet(parallel).steady,true);near(meet(parallel).cpa,30)
// Head on, slightly offset.
let headOn=ship(20,-1000,180,5)
near(meet(headOn).cpa,20,.1);near(meet(headOn).tcpa,1000/(10*.514444),.5)
// Receding: astern of us and slower, the closest point is behind.
let receding=ship(0,200,180,3)
assert.ok(meet(receding).tcpa<0)
// Overtaking from astern on a course to hit.
let overtaking=ship(0,300,0,8)
near(meet(overtaking).cpa,0,.1);assert.ok(meet(overtaking).tcpa>0)

// The lookout warns only of converging vessels that will pass inside the limit, soonest first.
const watch=lookout(40,300)
assert.equal(watch(me,[parallel,receding,ahead],'sim'),null)
let threat=watch(me,[parallel,crossing,ship(20,-1000,180,5,'B','Motorboat 2')],'sim')
assert.equal(threat.id,'A');near(threat.tcpa,100,.5)
assert.equal(describe(threat),'Sailboat 1 · CPA 0 m in 1:40')
assert.equal(describe({name:'Tug',cpa:463,tcpa:605},m=>(m/1852).toFixed(2)+' NM'),'Tug · CPA 0.25 NM in 10:05')
// Beyond the horizon nothing is said yet.
assert.equal(lookout(40,60)(me,[crossing],'sim'),null)
// Unknown course or speed, as some AIS reports have, cannot be judged.
assert.equal(watch(me,[{id:'C',name:'x',x:10,z:-50,course:null,speed:null}],'sim'),null)

// Sail the crossing through: warned on the way in, clear once she has passed.
const sail=lookout(40,300)
let sawWarning=false,clearedAt=null
for(let t=0;t<=160;t+=1){
 const own={x:0,z:-2.572*t,velocity:velocity(0,5)}
 const other=ship(257.2-2.572*t,-257.2,270,5)
 const now=sail(own,[other],'sim')
 if(now)sawWarning=true
 else if(sawWarning&&clearedAt===null)clearedAt=t
}
assert.ok(sawWarning&&clearedAt>=100&&clearedAt<=102,String(clearedAt))
// A target that stops being reported clears at once.
const feed=lookout(40,300)
assert.ok(feed(me,[crossing],'hub'))
assert.equal(feed(me,[],'hub'),null)
// A warning does not flicker when the passing distance hovers at the limit.
const edge=lookout(40,300)
// Started this far east of the collision course, a crossing vessel passes at 0.71 of the offset.
const off=cpa=>cpa*Math.SQRT2+257.2
assert.equal(edge(me,[ship(off(45),-257.2,270,5)],'sim'),null)
assert.ok(edge(me,[ship(off(38),-257.2,270,5)],'sim'))
assert.ok(edge(me,[ship(off(45),-257.2,270,5)],'sim'))
assert.equal(edge(me,[ship(off(60),-257.2,270,5)],'sim'),null)
// Changing between simulated and live vessels starts afresh: the held warning does not carry over.
assert.ok(edge(me,[ship(off(38),-257.2,270,5)],'sim'))
assert.equal(edge(me,[ship(off(45),-257.2,270,5)],'hub'),null)
console.log('Closest approach passed')
