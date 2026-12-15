// Hobie 16: class dimensions, hull lift against wind and crew weight, a reach, a tack and a recovery on each side.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {step} from '../src/sim/sailing.js'
import * as plan from '../src/boats/hobie-plan.js'
const within=(got,want,share,what)=>assert.ok(Math.abs(got-want)<=want*share,what+': '+got+' against '+want)
// Published class figures: 16 ft 7 in long, 7 ft 11 in beam, 26 ft 6 in mast, 148.2 and 55.1 sq ft of sail.
assert.equal(plan.length,5.05);assert.equal(plan.beam,2.41);assert.equal(plan.mastLength,8.08)
within(plan.length/.3048,16+7/12,.005,'length');within(plan.beam/.3048,7+11/12,.005,'beam');within(plan.mastLength/.3048,26.5,.005,'mast')
const areas=plan.sailAreas()
within(areas.main,13.77,.03,'mainsail area');within(areas.jib,5.12,.03,'jib area')
within(areas.main+areas.jib,13.77+5.12,.03,'total sail area')
// The hulls sit a beam apart less one hull's width, and the trampoline frame fits between them.
within(plan.spacing,2.04,.01,'hull spacing');assert.ok(plan.hullWidth>.3&&plan.hullWidth<.45)
assert.ok(plan.rear-plan.front>1.8&&plan.rear-plan.front<2.3&&plan.deck>.5)
// The mast is as long as the class says along its rake, and the jib goes to the hounds, not the masthead.
near(Math.hypot(plan.top[1]-plan.step[1],plan.top[2]-plan.step[2]),8.08)
assert.ok(plan.top[2]>plan.step[2]&&plan.hounds[1]<plan.top[1]*.8)
function near(a,b){assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b)}

// The boat as the fleet defines her, read from the source so this test cannot drift from it.
const fleet=readFileSync(new URL('../src/places/voyage.js',import.meta.url),'utf8')
const cat=Function('return '+fleet.match(/cat:(\{[^}]*\})/)[1])()
const figures=fleet.match(/hobie:\{[^\n]*/)[0]
const hobie={drive:[.73,.27],draft:.6,limit:+figures.match(/limit:([\d.]+)/)[1],motor:5,small:true,maxTrim:[87,76,67],cat}
assert.match(figures,/drive:\[\.73,\.27\]/)
const sea=(wind,direction=270)=>({boat:hobie,wind,direction,inland:true,feetWarning:4,gap:()=>1e4,sound:()=>30,inBounds:()=>true,docks:null})
const start=(more={})=>({x:0,z:0,a:0,speed:3,heel:0,turn:0,rudder:0,depth:30,trims:[38,27],angles:[0,0],loose:[0,0],power:[0,0],hoist:[1,1],notice:'',relative:0,...more})
const hands=(more={})=>({rudder:0,manual:[0,0],auto:true,rate:1,raised:[true,true],crew:.5,...more})
const sail=(s,controls,env,seconds)=>{for(let i=0;i<seconds*50;i++)s=step(s,controls,env,.02);return s}

// A reach on each tack. Heading north, a west wind is on the port beam and an east wind on the starboard.
for(const [direction,sign] of [[270,-1],[90,1]]){
 // Moderate air: fast and flat, both hulls in the water.
 let s=sail(start(),hands(),sea(10,direction),40)
 assert.ok(s.speed>6.5&&s.speed<9,'reach speed '+s.speed)
 assert.equal(Math.abs(s.heel)<.01,true,'flat in 10 kn, heel '+s.heel)
 // A breeze: the windward hull flies, and lifts toward the same side whichever tack she is on.
 s=sail(start(),hands(),sea(15,direction),40)
 assert.ok(Math.abs(s.heel)>3&&Math.abs(s.heel)<34&&Math.sign(s.heel)===sign,'flying in 15 kn, heel '+s.heel)
 const hiked=Math.abs(s.heel)
 // Crew position: sitting in she flies higher, out on the trapeze she comes down.
 const sittingIn=Math.abs(sail(start(),hands({crew:0}),sea(15,direction),40).heel)
 const onTheWire=Math.abs(sail(start(),hands({crew:1}),sea(15,direction),40).heel)
 assert.ok(sittingIn>hiked+3&&hiked>onTheWire+2,[sittingIn,hiked,onTheWire].join())
 // Wind load: more wind, more lift, crew where they are.
 const fresh=Math.abs(sail(start(),hands(),sea(18,direction),40).heel)
 assert.ok(fresh>hiked+2,fresh+' against '+hiked)
 // Flying too high she warns and slows.
 const over=sail(start(),hands({crew:0}),sea(20,direction),40)
 assert.equal(over.notice,'Hull flying high · Ease the main or get the crew out')
 assert.ok(over.speed<sail(start(),hands({crew:1}),sea(20,direction),40).speed)

 // Recovery, two ways, from a hull flying high: send the crew out, or ease the sheets.
 let high=sail(start(),hands({crew:0}),sea(17,direction),40)
 assert.ok(Math.abs(high.heel)>15,'high '+high.heel)
 const crewOut=sail(high,hands({crew:1}),sea(17,direction),10)
 assert.ok(Math.abs(crewOut.heel)<Math.abs(high.heel)-8,'crew out '+crewOut.heel)
 let eased=high
 for(let i=0;i<50*4;i++)eased=step(eased,hands({crew:0,auto:false,manual:[1,1]}),sea(17,direction),.02)
 eased=sail(eased,hands({crew:0,auto:false}),sea(17,direction),8)
 assert.ok(Math.abs(eased.heel)<1,'eased '+eased.heel)
 // Sheeting in again puts her back on her feet at speed, hull up once more.
 const again=sail(eased,hands({crew:0}),sea(17,direction),30)
 assert.ok(Math.abs(again.heel)>10&&again.speed>6)

 // A tack from a close reach: helm down, through the wind, and away on the other side.
 const env=sea(12,direction)
 s=sail(start({a:sign<0?325:35}),hands(),env,30)
 const before=s.speed,side=Math.sign(s.relative)
 assert.ok(before>5&&Math.abs(s.relative)>45&&Math.abs(s.relative)<70,'close reach '+s.relative)
 let slowest=before,seconds=0
 // Turn toward the wind and hold the helm until it is well round on the new side.
 while(seconds<60&&!(Math.sign(s.relative)===-side&&Math.abs(s.relative)>55)){s=step(s,hands({rudder:side}),env,.02);slowest=Math.min(slowest,s.speed);seconds+=.02}
 assert.ok(seconds<25,'tack took '+seconds)
 // She loses most of her way in stays, as a catamaran does, but does not stop dead.
 assert.ok(slowest<before*.55&&slowest>.2,'slowest '+slowest+' from '+before)
 s=sail(s,hands(),env,25)
 assert.ok(Math.sign(s.relative)===-side&&s.speed>5,'after the tack '+s.speed)
}
// She will not point as high as the sloop: at 36° off the wind the sails are still empty.
const pinched=sail(start({a:306,speed:0}),hands(),sea(12),30)
assert.ok(pinched.speed<.6,'pinching '+pinched.speed)
// Under bare poles nothing lifts.
assert.ok(Math.abs(sail(start(),hands({raised:[false,false]}),sea(25),30).heel)<1e-6)
console.log('Hobie 16 passed: dimensions, hull lift, crew weight, reach, tack and recovery on both sides')
