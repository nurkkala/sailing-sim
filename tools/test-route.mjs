// Cross-track error and waypoint VMG: node tools/test-route.mjs
import assert from 'node:assert/strict'
import {legProgress,groundTrack,keepRoute,approachScale} from '../src/sim/route.js'
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,a+' is not '+b)
const kn=.51444
// A leg running due north for a kilometre. North is negative z.
const from=[0,0],to=[0,-1000]
// On the line and heading up it: no error, all speed made good.
let p=legProgress(from,to,[0,-300],[0,-5*kn])
near(p.xte,0);near(p.vmg,5);near(p.range,700)
// East of a northbound leg is to starboard, west is to port.
near(legProgress(from,to,[40,-300],[0,-5*kn]).xte,40)
near(legProgress(from,to,[-25,-300],[0,-5*kn]).xte,-25)
// The sign follows the leg, not the compass: the same spot is to port of the leg sailed southward.
near(legProgress(to,from,[40,-300],[0,5*kn]).xte,-40)
// A westbound leg: north of it is to starboard.
near(legProgress([0,0],[-1000,0],[-200,-30],[-3*kn,0]).xte,30)
// Off the line, only the part of the motion pointing at the mark counts.
p=legProgress(from,to,[300,-600],[0,-5*kn])
near(p.vmg,5*400/500);near(p.range,500)
// Sailing away opens the distance, and so does sternway on a boat pointed at the mark.
assert.ok(legProgress(from,to,[0,-300],[0,5*kn]).vmg<-4.99)
near(legProgress(from,to,[0,-300],[0,2*kn]).vmg,-2)
// Leeway: making 5 kn through the water north while sliding 1 kn east still makes 5 kn good on the line.
near(legProgress(from,to,[0,-300],[1*kn,-5*kn]).vmg,5)
// Across the leg makes nothing good.
near(legProgress(from,to,[0,-300],[5*kn,0]).vmg,0)
// Switching marks measures from the new leg at once.
p=legProgress(to,[800,-1000],[100,-960],[4*kn,0])
// Heading east, south of the leg is to starboard.
near(p.xte,40);near(p.vmg,4*700/Math.hypot(700,40),1e-9)
// Degenerate cases do not divide by zero.
p=legProgress([5,5],[5,5],[5,5],[1,1]);near(p.xte,0);near(p.vmg,0);near(p.range,0)
near(legProgress([0,0],[0,0],[30,40],[0,0]).range,50)

// The mini chart keeps a readable gap to the next mark at every lake's arrival radius.
for(const [base,arrival] of [[.092,40],[.42,12],[.47,12],[.53,12]]){
 const threshold=144/base
 for(const d of [0,null,undefined,threshold,threshold+1000])near(approachScale(base,d),base)
 near(approachScale(base,threshold-.001),base,1e-5)
 let gap=144
 for(let d=Math.floor(threshold)-1;d>=arrival;d--){
  const next=d*approachScale(base,d)
  assert.ok(next<gap&&next>40) // bow 23 px, pin 11 px, plus strokes
  gap=next
 }
 near(approachScale(base,.001),approachScale(base,12))
}
const raspberry=457*approachScale(.092,457)
assert.ok(raspberry>90&&raspberry<110)

// Ground track: steady motion settles on the true velocity, including astern and sideways.
let track=groundTrack(),v
for(let t=0;t<=20;t+=.25)v=track(2*t,-3*t+.5*t,t)
near(v[0],2,1e-3);near(v[1],-2.5,1e-3)
// A relocation jump is not motion, and neither is a clock that runs backward after a restart.
track=groundTrack()
for(let t=0;t<=10;t+=.5)v=track(0,-2*t,t)
v=track(5000,5000,10.5);near(v[1],-2,1e-2);near(v[0],0,1e-2)
v=track(5000,4999,11);assert.ok(Math.abs(v[0])<1e-2,'jump leaked into velocity '+v)
track=groundTrack()
for(let t=0;t<=10;t+=.5)v=track(0,-2*t,t)
v=track(0,0,0,true);near(v[0],0);near(v[1],0)
// Editing a route: pick the nearest mark within reach, delete from the middle, move in place.
{
 const {nearestMark,removeMark,moveMark}=await import('../src/sim/route.js')
 const marks=[[0,0,1],[100,0,2],[200,0,3]]
 assert.equal(nearestMark(marks,104,3,10),1)
 assert.equal(nearestMark(marks,150,0,10),-1)
 assert.equal(nearestMark(marks,149,0,60),1)
 assert.equal(nearestMark([],0,0,60),-1)
 assert.deepEqual(removeMark(marks,1),[[0,0,1],[200,0,2]])
 assert.deepEqual(removeMark(marks,0),[[100,0,1],[200,0,2]])
 assert.deepEqual(removeMark(marks,2),[[0,0,1],[100,0,2]])
 assert.equal(removeMark(marks,5),marks)
 assert.deepEqual(moveMark(marks,1,[90,40]),[[0,0,1],[90,40,2],[200,0,3]])
 assert.deepEqual(marks,[[0,0,1],[100,0,2],[200,0,3]])
 // A route already under way starts at a later number and keeps it.
 assert.deepEqual(removeMark([[0,0,3],[5,5,4],[9,9,5]],1),[[0,0,3],[9,9,4]])
}
// Saved routes by lake.
{
 const {routeBook,routeName,renameRoute,dropRoute}=await import('../src/sim/route.js')
 let book=routeBook(null)
 assert.deepEqual(book,{})
 book=keepRoute(book,'dowling','Island loop',[[0,0,1],[100,0,2]])
 book=keepRoute(book,'dowling','East shore',[[5,5,4]])
 book=keepRoute(book,'harriet','Bandshell',[[1,2,1],[3,4,2],[5,6,3]])
 // Newest first, by lake, with the mark numbers left behind.
 assert.deepEqual(book.dowling.map(r=>r.name),['East shore','Island loop'])
 assert.deepEqual(book.dowling[1].points,[[0,0],[100,0]])
 assert.equal(book.harriet.length,1)
 // Saving under a name already used on that lake replaces it in place. The other lake is untouched.
 book=keepRoute(book,'dowling','island LOOP',[[9,9,1]])
 assert.deepEqual(book.dowling.map(r=>r.name),['East shore','island LOOP'])
 assert.deepEqual(book.dowling[1].points,[[9,9]])
 assert.equal(book.harriet[0].points.length,3)
 // Rename one without touching the others, and never onto a name already taken.
 book=renameRoute(book,'dowling',1,'Round the island')
 assert.deepEqual(book.dowling.map(r=>r.name),['East shore','Round the island'])
 assert.equal(renameRoute(book,'dowling',1,'east shore'),book)
 assert.equal(renameRoute(book,'dowling',7,'x'),book)
 // Delete one.
 book=dropRoute(book,'dowling',0)
 assert.deepEqual(book.dowling.map(r=>r.name),['Round the island'])
 assert.equal(book.harriet.length,1)
 assert.equal('harriet' in dropRoute(book,'harriet',0),false)
 // What comes back from storage is checked route by route.
 const stored=JSON.parse(JSON.stringify(book))
 stored.dowling.push({name:'',points:[[1,1]]},{name:'No points',points:[]},{name:'Bad',points:[[1,'x']]},null)
 stored.apostles='nonsense'
 assert.deepEqual(routeBook(stored),book)
 assert.deepEqual(routeBook('x'),{});assert.deepEqual(routeBook([1]),{})
 assert.equal(routeName('  Evening   loop  '),'Evening loop');assert.equal(routeName('   '),'');assert.equal(routeName(null),'')
 assert.equal(routeName('x'.repeat(60)).length,40)
}

// At capacity only an explicit replacement is allowed. Never evict a trip.
let full={}
for(let i=0;i<30;i++)full=keepRoute(full,'dowling','Trip '+i,[[i,0,1]])
assert.equal(keepRoute(full,'dowling','One more',[[7,4,1]]),full)
assert.equal(full.dowling.at(-1).name,'Trip 0')
const updated=keepRoute(full,'dowling','trip 0',[[9,4,1]])
assert.deepEqual(updated.dowling.at(-1).points,[[9,4]])
assert.equal(updated.dowling.length,30)
console.log('Cross-track error, waypoint VMG and ground track passed')
