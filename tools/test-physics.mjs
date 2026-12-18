import assert from 'node:assert/strict'
import {step,steer,sail,apparentWind} from '../src/sim/sailing.js'
const cutter={drive:[.51,.32,.17],draft:1.37,limit:8.3,small:false,maxTrim:[87,76,67]}
const sloop={drive:[.69,.31],draft:.86,limit:5.6,small:true,maxTrim:[87,76,67]}
const sunfish={drive:[1],draft:.83,limit:6.4,small:true,maxTrim:[87,76,67]}
// Open deep water with a west wind unless a test says otherwise.
const sea=(boat,more={})=>({boat,wind:13,direction:270,inland:false,feetWarning:10,gap:()=>1e4,sound:()=>30,inBounds:()=>true,docks:null,...more})
const start=(more={})=>({x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:30,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],power:[0,0,0],notice:'',relative:0,...more})
const hands={rudder:0,manual:[0,0,0],auto:true,rate:1}
const run=(s,controls,env,seconds,dt=.02)=>{for(let i=0;i<seconds/dt;i++)s=step(s,controls,env,dt);return s}
const near=(x,y,e=1e-6)=>assert.ok(Math.abs(x-y)<e,x+' is not near '+y)

// The step leaves its arguments alone.
{
 const s=start(),before=JSON.stringify(s),next=step(s,{...hands,rudder:1},sea(cutter),.02)
 assert.equal(JSON.stringify(s),before)
 assert.notEqual(next.trims,s.trims)
 const env=sea(cutter),split=sail(steer(s,hands,env,.02),hands,env,.02)
 assert.deepEqual(split,step(s,hands,env,.02))
}
// A beam reach settles at a steady speed under the hull limit, for every boat.
for(const boat of [cutter,sloop,sunfish]){
 const s=run(start(),hands,sea(boat),120),later=run(s,hands,sea(boat),20)
 assert.ok(s.speed>2&&s.speed<boat.limit,'steady speed '+s.speed)
 near(later.speed,s.speed,1e-3)
 assert.equal(s.notice,'')
 assert.equal(s.power.length,3)
 for(let i=0;i<3;i++)assert.ok(i<boat.drive.length?s.power[i]>.99:s.power[i]===0)
 // North on a beam reach, a west wind sets us slightly east.
 assert.ok(s.z<-50&&s.x>0&&s.x<-.12*s.z)
 const mirror=run(start(),hands,sea(boat,{direction:90}),120)
 near(mirror.x,-s.x);near(mirror.z,s.z)
 // A gale cannot push the boat past its limit.
 assert.ok(run(start(),hands,sea(boat,{wind:60}),120).speed<=boat.limit)
}
// Head to wind the sails stall, the boat slows and the helmsman is told.
{
 const s=run(start({a:250,speed:6}),hands,sea(cutter),60)
 assert.equal(s.notice,'In irons · Turn away from the wind')
 assert.ok(s.speed<.01)
 assert.deepEqual(s.power,[0,0,0])
 assert.deepEqual(s.loose,[1,1,1])
 assert.equal(run(start({a:237,speed:6}),hands,sea(cutter),1).notice,'In irons · Turn away from the wind')
 assert.equal(run(start({a:235,speed:6}),hands,sea(cutter),1).notice,'')
}
// Trim: the right sheet angle draws best and the notice says which way to go.
{
 const manual={...hands,auto:false},env=sea(cutter)
 const good=step(start({trims:[34.465,24.8148,19.9897]}),manual,env,.02)
 const eased=step(start({trims:[87,24.8148,19.9897]}),manual,env,.02)
 // Broad reaching wants the sails well out, so a sheeted-in main is the fault.
 const pinched=step(start({a:120,trims:[4,27,22]}),manual,env,.02)
 assert.ok(good.power[0]>.999&&eased.power[0]<.2)
 assert.ok(eased.loose[0]>good.loose[0])
 assert.equal(good.notice,'')
 assert.equal(eased.notice,'Main · Trim in')
 assert.equal(pinched.notice,'Main · Ease out')
 assert.ok(run(start({trims:[87,76,67]}),manual,env,120).speed<run(start(),manual,env,120).speed)
 // Manual input moves the sheet at 28° a second and stops at the limits.
 near(step(start(),{...manual,manual:[1,0,-1]},env,.5).trims[0],52)
 near(step(start(),{...manual,manual:[1,0,-1]},env,.5).trims[2],8)
 assert.equal(run(start(),{...manual,manual:[1,-1,0]},env,10).trims[0],87)
 assert.equal(run(start(),{...manual,manual:[1,-1,0]},env,10).trims[1],4)
 // Hauling a sheet takes over from auto trim; leaving them alone does not.
 assert.equal(step(start(),{...hands,manual:[0,1,0]},env,.02).auto,false)
 assert.equal(step(start(),hands,env,.02).auto,true)
 assert.equal(step(start(),manual,env,.02).auto,false)
}
// Auto trim finds the best angle for each sail from a bad start.
{
 const s=run(start({trims:[87,4,67]}),hands,sea(cutter),20)
 const trim=(Math.atan2(13,s.speed)*180/Math.PI-29)*.565
 near(s.trims[0],trim,.05);near(s.trims[1],trim*.72,.05);near(s.trims[2],trim*.58,.05)
 for(const p of s.power)assert.ok(p>.999999)
 // Booms swing to leeward: wind from port puts them to starboard and back.
 assert.ok(s.angles[0]>15)
 assert.ok(run(start({a:180}),hands,sea(cutter),20).angles[0]<-15)
}
near(apparentWind(90,4,3).speed,5)
near(apparentWind(90,4,3).angle,53.13010235)
near(apparentWind(180,9,3).speed,6)
for(const boat of [cutter,sloop,sunfish]){
 const calm=sea(boat,{wind:0})
 const held={...hands,rudder:1}
 const stopped=run(start(),held,calm,10)
 near(stopped.a,0);near(stopped.speed,0);near(stopped.x,0);near(stopped.z,0)
 assert.deepEqual(stopped.power,[0,0,0])
 const bare=run(start({hoist:[0,0,0]}),{...held,raised:[false,false,false]},sea(boat),10)
 near(bare.a,0);near(bare.speed,0)
 const reverse=run(start({speed:-.1}),held,calm,.5)
 assert.ok(reverse.turn<0)
 // Sail close-hauled into a tack, coast across the no-go zone, then
 // release the helm and regain speed on the opposite tack.
 const breeze=sea(boat,{wind:8})
 const approach=run(start({a:315}),hands,breeze,60)
 let tack=approach
 for(let i=0;i<1500&&tack.a>230;i++)tack=step(tack,{...hands,rudder:-1},breeze,.02)
 assert.ok(tack.a<=230&&tack.speed>0&&tack.speed<approach.speed)
 const exit=run(tack,hands,breeze,15)
 assert.ok(exit.relative>0&&exit.speed>tack.speed)
}
// Rudder turns the bow toward the helm and bites harder with way on.
for(const boat of [cutter,sunfish]){
 const env=sea(boat),calm=sea(boat,{wind:0})
 const right=run(start({speed:4}),{...hands,rudder:1},env,1),left=run(start({speed:4}),{...hands,rudder:-1},env,1)
 assert.ok(right.a>0&&right.a<90&&right.turn>0)
 assert.ok(left.a>270&&left.turn<0)
 // With no wind to favour a side the two turns mirror each other.
 near(run(start({speed:4}),{...hands,rudder:1},calm,1).a,360-run(start({speed:4}),{...hands,rudder:-1},calm,1).a)
 const slow=run(start({speed:1}),{...hands,rudder:1},calm,.5),fast=run(start({speed:5}),{...hands,rudder:1},calm,.5)
 assert.ok(fast.turn>slow.turn&&slow.turn>0)
 // Centred, the rudder returns and the turn dies away.
 const settled=run(right,hands,env,10)
 near(settled.rudder,0);near(settled.turn,0,1e-4)
}
// A dinghy answers the tiller faster than the cutter answers the wheel.
assert.ok(run(start({speed:4}),{...hands,rudder:1},sea(sunfish),1).a>run(start({speed:4}),{...hands,rudder:1},sea(cutter),1).a)
// Heel follows the wind side and has a ceiling.
{
 const port=run(start({a:0}),hands,sea(cutter),30),starboard=run(start({a:180}),hands,sea(cutter),30)
 assert.ok(port.relative<0&&port.heel<-5)
 assert.ok(starboard.relative>0&&starboard.heel>5)
 near(port.heel,-starboard.heel)
 assert.ok(Math.abs(run(start(),hands,sea(cutter,{wind:60}),30).heel)<=29)
 assert.ok(Math.abs(run(start(),hands,sea(sunfish,{wind:60}),30).heel)<=25)
}
const aground='Aground · Hold the helm over to turn her, or motor astern'
// Shore: a warning on the way in, then aground without moving.
{
 const env=sea(cutter,{gap:(x,z)=>z+100})
 let s=start({speed:6}),warned=false
 for(let i=0;i<3000&&s.notice!==aground;i++){
  s=step(s,hands,env,.02)
  if(s.notice==='Close to shore · Turn away')warned=true
 }
 assert.ok(warned)
 assert.equal(s.notice,aground)
 assert.equal(s.speed,0)
 assert.ok(s.z>=-90&&s.z<-89)
 const stuck=step({...s,speed:3},hands,env,.5)
 assert.equal(stuck.z,s.z);assert.equal(stuck.speed,0)
 // Pointing back out to deeper water frees the boat.
 const off=step({...s,a:180,speed:3},hands,env,.02)
 assert.ok(off.z>s.z&&off.speed>0)
 // A dinghy gets much closer in.
 assert.ok(run(start({speed:3}),hands,sea(sunfish,{gap:(x,z)=>z+100}),120).z<-96)
}
// Shoaling bottom: a warning under the set depth, aground under the draft.
{
 const env=sea(cutter,{sound:(x,z)=>Math.max(.1,5+z*.05)})
 let s=start({speed:6,depth:5}),warned=false
 for(let i=0;i<3000&&s.notice!==aground;i++){
  s=step(s,hands,env,.02)
  if(s.notice==='Shoal water · Under 10 ft'){warned=true;assert.ok(s.depth<3.048)}
 }
 assert.ok(warned)
 assert.equal(s.speed,0)
 assert.ok(s.depth>=cutter.draft&&s.depth<cutter.draft+.02)
 assert.equal(step({...s,speed:3},hands,env,.5).z,s.z)
 assert.equal(step(start({speed:3,depth:1}),hands,sea(sunfish,{feetWarning:4,sound:()=>1}),.02).notice,'Shoal water · Under 4 ft')
 // Unsurveyed water has no depth and never grounds the boat.
 const blind=run(start({speed:6,depth:null}),hands,sea(cutter,{sound:()=>null}),5)
 assert.equal(blind.depth,null);assert.ok(blind.z<-5);assert.equal(blind.notice,'')
}
// The edge of the chart stops the boat where it is.
{
 const env=sea(cutter,{inBounds:(x,z)=>z>-20})
 const s=run(start({speed:6}),hands,env,30)
 assert.equal(s.notice,'Chart limit · Turn back')
 assert.equal(s.speed,0)
 assert.ok(s.z>-20&&s.z<-19.9)
}
// A dock ahead stops the boat; sailing away from it is allowed.
{
 const env=sea(sloop,{gap:()=>30,docks:[[-10,-20,10,-20]]})
 const s=run(start({speed:3}),hands,env,30)
 assert.equal(s.notice,'Dock · Steer clear')
 assert.equal(s.speed,0)
 assert.ok(s.z>-17&&s.z<-16.9)
 const away=step({...s,a:180,speed:2},hands,env,.02)
 assert.ok(away.z>s.z);assert.notEqual(away.notice,'Dock · Steer clear')
 // Docks only count near shore and only where the lake has them.
 assert.ok(run(start({speed:3}),hands,sea(sloop,{gap:()=>50,docks:[[-10,-20,10,-20]]}),30).z<-30)
 assert.ok(run(start({speed:3}),hands,sea(sloop,{gap:()=>30}),30).z<-30)
 // The cutter needs more room.
 const big=run(start({speed:3}),hands,sea(cutter,{gap:()=>30,docks:[[-10,-20,10,-20]]}),30)
 assert.ok(big.z>-13&&big.z<-12.9)
}
// Cast off alongside a pier heading slightly out, then try driving across it.
for(const engine of [true,false]){
 const controls={...hands,engine,throttle:1,raised:[!engine,!engine,false]}
 const env=sea({...sloop,motor:4.4},{gap:()=>30,docks:[[0,-25,0,25]]})
 const away=run(start({x:3.5,a:15}),controls,env,12)
 assert.ok(away.x>4&&away.z<0)
 const into=run(start({x:3.5,a:345}),controls,env,12)
 assert.ok(into.x>=3&&into.x<3.1)
}
// Passage rate multiplies distance in open water only.
{
 const fast={...hands,rate:20},calm=sea(cutter,{wind:0})
 const one=step(start({speed:6}),hands,calm,.02),twenty=step(start({speed:6}),fast,calm,.02)
 assert.equal(one.rate,1);assert.equal(twenty.rate,20)
 near(twenty.z,one.z*20,1e-9)
 near(one.z,-one.speed*.51444*.02,1e-12)
 assert.equal(step(start({speed:6}),{...fast,rudder:1},calm,.02).rate,1)
 assert.equal(step(start({speed:6,rudder:.03}),fast,calm,.02).rate,1)
 assert.equal(step(start({speed:6}),fast,sea(cutter,{gap:()=>54}),.02).rate,1)
 assert.equal(step(start({speed:6}),fast,sea(cutter,{gap:()=>56}),.02).rate,20)
 assert.equal(step(start({speed:6,depth:3}),fast,calm,.02).rate,1)
 assert.equal(step(start({speed:6,depth:null}),fast,calm,.02).rate,20)
 // Small lakes cap the rate at 5, big water at 60.
 assert.equal(step(start({speed:3}),{...hands,rate:60},sea(sloop,{inland:true}),.02).rate,5)
 assert.equal(step(start({speed:6}),{...hands,rate:600},calm,.02).rate,60)
}
// Dousing: each sail comes down on its own, takes its drive with it and goes back up.
{
 const env=sea(cutter),all=run(start(),hands,env,120)
 const noJib=run(start(),{...hands,raised:[true,false,true]},env,120)
 assert.deepEqual(noJib.hoist,[1,0,1])
 assert.equal(noJib.power[1],0);assert.ok(noJib.power[0]>.99&&noJib.power[2]>.99)
 assert.ok(noJib.speed<all.speed&&noJib.speed>all.speed*.5,'jib down '+noJib.speed+' of '+all.speed)
 assert.equal(noJib.notice,'')
 // Halfway down after three quarters of a second.
 near(run(start(),{...hands,raised:[false,true,true]},env,.75).hoist[0],.5,.02)
 // No trim advice for a sail that is down, however badly it is sheeted.
 assert.equal(run(start({trims:[87,27,22]}),{...hands,auto:false,raised:[false,true,true]},env,5).notice,'')
 const bare=run(all,{...hands,raised:[false,false,false]},env,60)
 assert.deepEqual(bare.hoist,[0,0,0]);assert.deepEqual(bare.power,[0,0,0])
 assert.ok(bare.speed<.01&&Math.abs(bare.heel)<.01)
 assert.equal(bare.notice,'Sails down · Raise a sail or start the motor')
 // With the sails down the boom sits amidships and stays there as the wind crosses the bow.
 assert.ok(bare.angles.every(v=>Math.abs(v)<1e-6)&&bare.loose.every(v=>v===0))
 for(const direction of [250,290,265,275]){
  const shifted=run({...bare,a:270},{...hands,raised:[false,false,false]},sea(cutter,{direction}),5)
  assert.ok(shifted.angles.every(v=>Math.abs(v)<1e-6)&&shifted.loose.every(v=>v===0),'boom moved to '+shifted.angles)
 }
 const again=run(bare,hands,env,120)
 near(again.speed,all.speed,1e-3);assert.deepEqual(again.hoist,[1,1,1])
}
// Motor: every boat makes its motoring speed with the sails down, even dead upwind.
for(const [boat,knots] of [[cutter,6.4],[sloop,4.4],[sunfish,4]]){
 const powered={...boat,motor:knots},down={...hands,raised:[false,false,false],engine:true},full={...down,throttle:1}
 const upwind=run(start({a:270}),full,sea(powered),90)
 near(upwind.speed,knots,.01);assert.equal(upwind.notice,'');assert.ok(upwind.x<-100)
 // Speed follows the throttle.
 near(run(start({a:270}),{...down,throttle:2/3},sea(powered),90).speed,knots*2/3,.01)
 near(run(start({a:270}),{...down,throttle:1/3},sea(powered),90).speed,knots/3,.01)
 // Sails up head to wind flog without stopping the boat or raising the irons notice.
 const flogging=run(start({a:270}),{...hands,engine:true,throttle:1},sea(powered),90)
 near(flogging.speed,knots,.01);assert.equal(flogging.notice,'')
 // Motorsailing never goes slower than either alone.
 const reach=run(start(),hands,sea(powered),120),both=run(start(),{...hands,engine:true,throttle:1},sea(powered),120)
 assert.ok(both.speed>=Math.max(reach.speed,knots)-.01)
 // In neutral, or without an engine fitted, nothing changes.
 near(run(start(),{...hands,engine:true,throttle:0},sea(powered),120).speed,run(start(),hands,sea(boat),120).speed)
 near(run(start(),{...hands,engine:true,throttle:1},sea(boat),120).speed,reach.speed)
 const idle=run(start({speed:0,hoist:[0,0,0]}),{...down,throttle:0},sea(powered),20)
 assert.ok(idle.speed<.01);assert.equal(idle.notice,'Motor in neutral · Choose Ahead or Astern')
 // Astern: half the push, the boat backs along its heading and the helm works in reverse.
 const back=run(start({a:0,speed:0,hoist:[0,0,0]}),{...down,throttle:-1},sea(powered),90)
 near(back.speed,-knots/2,.01);assert.ok(back.z>50&&Math.abs(back.x)<1e-6,'backed to '+back.x+','+back.z)
 near(run(start({a:0,speed:0}),{...down,throttle:-.5},sea(powered),90).speed,-knots/4,.01)
 const swing=run(back,{...down,throttle:-1,rudder:1},sea(powered),4)
 assert.ok(swing.turn<0&&swing.a>180,'astern with starboard helm turned to '+swing.a)
 assert.ok(run(upwind,{...full,rudder:1},sea(powered),4).turn>0)
 // Back to neutral, she loses sternway instead of stopping dead.
 const easing=run(back,{...down,throttle:0},sea(powered),1)
 assert.ok(easing.speed<0&&easing.speed>back.speed)
 assert.ok(Math.abs(run(back,{...down,throttle:0},sea(powered),60).speed)<.01)
 // Aground is aground under power too, ahead or astern.
 const stuck=run(start({a:270}),full,sea(powered,{sound:()=>.3}),10)
 assert.equal(stuck.speed,0);assert.equal(stuck.notice,aground)
 const beached=run(start({a:0,speed:0}),{...down,throttle:-1},sea(powered,{gap:(x,z)=>60-z}),90)
 assert.equal(beached.speed,0);assert.equal(beached.notice,aground);assert.ok(beached.z<60)
}
// Aground under sail alone, she can be worked round with the helm and sailed off. Without the helm she stays put.
for(const boat of [sloop,cutter]){
 // Shore to the north. She runs up on it heading north with the wind from the west.
 const env=sea(boat,{gap:(x,z)=>z+100,direction:270})
 let s=start({a:0,speed:3})
 for(let i=0;i<6000&&s.notice!==aground;i++)s=step(s,hands,env,.02)
 assert.equal(s.notice,aground)
 const where=s.z,heading=s.a
 for(let i=0;i<500;i++)s=step(s,hands,env,.02)
 // She may settle the last few centimetres onto the bottom, no more.
 assert.ok(Math.abs(s.z-where)<.1);assert.ok(Math.abs(s.a-heading)<1e-9,'drifted round by herself')
 // Helm hard over: she pivots where she lies until her bow points at open water, then gathers way and leaves.
 let turned=0,before=s.a
 for(let i=0;i<9000&&s.z<where+25;i++){
  s=step(s,{...hands,rudder:s.z>where+2?0:1},env,.02)
  turned+=Math.abs(((s.a-before+540)%360)-180);before=s.a
 }
 assert.ok(turned>60,'turned only '+turned)
 assert.ok(s.z>where+20&&s.speed>1&&s.notice!==aground,[s.z-where,s.speed,s.notice].join())
}

// In irons, the same loss of drive flaps the cloth harder as air speed rises.
// With no air or no sail, even a completely slack sheet stays quiet.
{
 const flap=(wind,up=true)=>step(start({a:270,hoist:[+up,0,0]}),{...hands,raised:[up]},sea(sunfish,{wind}),.02).loose[0]
 assert.ok(flap(2)>0&&flap(2)<flap(12))
 assert.equal(flap(0),0)
 assert.equal(flap(12,false),0)
 assert.equal(run(start(),hands,sea(sunfish),10).loose[0],0)
}
console.log('Sailing physics: speed, irons, trim, helm, heel, grounding, docks, chart limit, passage rate, dousing and motor passed')
