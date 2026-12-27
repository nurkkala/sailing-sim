// Going ashore at Bayfield: stepping onto the dock, walking into town, and what stops a walker.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as B from '../src/places/bayfield.js'
import {footing,landing,stride,visit,flyback,whereabouts,deckHeight,floatHeight,pace} from '../src/places/ashore.js'
const chart=JSON.parse(readFileSync(new URL('../data/coast.json',import.meta.url)))
const mainland=chart.land.find(area=>!area.name)
const onLand=(x,z)=>{
 let inside=false
 const edge=mainland.edge
 for(let i=0,j=edge.length-1;i<edge.length;j=i++){
  const [u,v]=edge[i],[U,V]=edge[j]
  if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
 }
 return inside
}
const map=JSON.parse(readFileSync(new URL('../data/bayfield.json',import.meta.url)))
const height=B.heightOn(mainland),town=B.town(onLand,height,map),{buildings}=town
const feet=footing(B,buildings,onLand,height)
const walk=(p,controls,seconds,check)=>{for(let i=0;i<seconds*30;i++){p=stride(p,controls,1/30,feet);check?.(p)}return p}
const dry=p=>assert.notEqual(feet.ground(p.x,p.z),null,'walked into the water at '+B.place(p.x,p.z))
const outside=p=>assert.ok(!feet.blocked(p.x,p.z),'walked into a building')

// What is underfoot: the dock's deck, the floats, the hill, and nothing over water or beyond the town.
assert.equal(feet.ground(...B.at(80,0)),deckHeight);assert.equal(feet.ground(...B.at(150,30)),deckHeight)
assert.equal(feet.ground(...B.at(80,12)),null);assert.equal(feet.ground(...B.at(200,0)),null)
assert.equal(feet.ground(-6520,30030),floatHeight);assert.equal(feet.ground(-6520,30050),null)
assert.ok(feet.ground(...B.at(-300,0))>8);assert.equal(feet.ground(...B.at(-1500,0)),null)
// Concave outlines leave open ground. Wall edges and interiors are solid.
for(const b of buildings)assert.ok(feet.blocked(...b.ring[0]),b.name||b.kind)
for(const road of town.roads)if(road.name)for(const p of road.points)assert.ok(!feet.blocked(...p),road.name)
for(let x=-6950;x<-6500;x+=3)assert.ok(!feet.blocked(x,29844),'Rittenhouse Avenue')
assert.equal(B.streetAt(town.roads,-6770,29842),'Rittenhouse Avenue')
for(const b of town.landmarks){
 const p=visit(B,town,feet,b.x,b.z,270)
 assert.ok(p,b.name)
 dry(p);outside(p)
 assert.equal(whereabouts(B,town,p),b.name)
 if(b.kind==='library'){
  assert.equal(p.a,270)
  assert.equal(B.streetAt(town.roads,p.x,p.z),'North Broad Street')
  const landing=walk(p,{ahead:1},4,outside)
  assert.ok(landing.y>b.y+1.42,'walk up the library steps')
  assert.ok(walk(landing,{ahead:-1},4,outside).y<b.y)
 }
 const h=p.a*Math.PI/180
 assert.ok((b.x-p.x)*Math.sin(h)-(b.z-p.z)*Math.cos(h)>0)
}
const outsideTown=[...B.at(-2100,0)]
assert.equal(visit(B,town,feet,...outsideTown,0),null)
assert.equal(visit(B,town,feet,...B.at(350,0),270),null)
const house=buildings.find(b=>b.kind==='house')
assert.equal(visit(B,town,feet,...house.ring[0],90),null)
assert.deepEqual(visit(B,town,feet,...B.at(110,0),270),{x:B.foot[0]+110,z:B.foot[1],a:270,y:deckHeight,pitch:0})
// Stepping off: from either berth she lands on the deck, facing up the dock. Out in the basin there is nowhere to step.
const berth=B.at(160.5,6)
let p=landing(B,...berth)
assert.ok(p&&p.y===deckHeight&&feet.ground(p.x,p.z)===deckHeight)
assert.ok(Math.hypot(p.x-berth[0],p.z-berth[1])<12)
assert.ok(landing(B,...B.at(80,10)));assert.equal(landing(B,...B.at(260,120)),null)
// Facing up the dock means walking ahead takes her toward the shore.
// She faces along the head toward the stem. A few steps, a turn, then up the stem and onto Rittenhouse Avenue. Never in the water.
assert.ok(Math.abs(p.a-180)<1,'facing '+p.a)
p=walk(p,{ahead:1},6/pace,dry)
assert.ok(Math.abs(B.place(p.x,p.z)[1])<1.5)
// Running triples translation without making turns faster.
const run=walk({...p,a:270},{ahead:1,speed:3},2,dry)
assert.ok(Math.abs(Math.hypot(run.x-p.x,run.z-p.z)-pace*6)<.01)
assert.equal(walk(p,{turn:1,speed:3},1).a,walk(p,{turn:1},1).a)
const sprint=walk({...p,a:270},{ahead:1,speed:9},2,dry)
assert.ok(Math.abs(Math.hypot(sprint.x-p.x,sprint.z-p.z)-pace*18)<.01)
const wall={ground:()=>0,blocked:(x,z)=>x>=4&&x<5}
const stopped=stride({a:90,x:0,z:0,y:0},{ahead:1,speed:9},.2,wall)
assert.ok(stopped.x<4&&stopped.x>=3.6)
// From a berth on the stem she faces straight up it.
assert.ok(Math.abs(landing(B,...B.at(80,10)).a-270)<1)
p={...p,a:(Math.atan2(-B.out[0],B.out[1])*180/Math.PI+360)%360}
p=walk(p,{ahead:1},190/pace,q=>{dry(q);outside(q)})
let [s,v]=B.place(p.x,p.z)
assert.ok(s<-20&&Math.abs(v)<4,'up the dock to '+[s,v])
assert.equal(whereabouts(B,town,p),'Rittenhouse Avenue')
// On up the hill: she climbs, at walking pace, and the street is clear all the way.
const low=p.y
p=walk(p,{ahead:1},400/pace,q=>{dry(q);outside(q)})
;[s,v]=B.place(p.x,p.z)
assert.ok(s<-400&&s>-445&&p.y>low+10,'up the avenue to '+[s,p.y])
// Old Rittenhouse Inn is on her right. Turning to it she is stopped at its wall, and the status names it.
const inn=buildings.find(b=>b.name==='Old Rittenhouse Inn')
p={...p,a:Math.atan2(inn.x-p.x,-(inn.z-p.z))*180/Math.PI}
p=walk(p,{ahead:1},6,outside)
const wallX=p.x
p=walk(p,{ahead:1},3,outside)
assert.ok(p.x<wallX&&B.nearBuilding(inn,p.x,p.z,1),'sliding along the front')
p=walk({...p,a:0},{ahead:1},1,outside)
assert.ok(Math.hypot(p.x-inn.x,p.z-inn.z)<20&&p.stopped,'at the inn '+Math.hypot(p.x-inn.x,p.z-inn.z))
assert.equal(whereabouts(B,town,p),'Old Rittenhouse Inn')

// A return from the inn goes straight over town, clear of the roofs.
const start=visit(B,town,feet,inn.x,inn.z,0)
let last=Infinity
for(let i=0;i<=40;i++){
 const r=flyback(start,...berth,i*.05)
 const distance=Math.hypot(berth[0]-r.x,berth[1]-r.z)
 assert.ok(distance<=last+.001)
 if(distance>40&&distance<550)assert.ok(r.y>30)
 last=distance
}
assert.ok(last<.001)
// The dock has edges. Walking at one she stays on the deck, and turning works standing still.
p=walk({...landing(B,...B.at(80,10)),a:0},{ahead:1},15,dry)
assert.equal(feet.ground(p.x,p.z),deckHeight)
assert.equal(whereabouts(B,town,p),'City Dock')
const turned=walk(p,{turn:1},1)
assert.ok(Math.abs(turned.a-p.a-95)<1&&turned.x===p.x&&!turned.stopped)
// Down a gangway from the bank onto a marina float, and out along it.
const ramp=feet.ramps[0]
p={x:ramp.from[0]-3,z:ramp.from[1],y:height(ramp.from[0]-3,ramp.from[1]),a:90,pitch:0}
assert.ok(onLand(p.x,p.z))
p=walk(p,{ahead:1},70/pace,dry)
assert.ok(Math.abs(p.y-floatHeight)<.05&&p.x>-6520,'on the float at '+[p.x,p.y])
assert.equal(whereabouts(B,town,p),'Marina')
console.log('Going ashore passed: dock, avenue, inn, edges and floats')
