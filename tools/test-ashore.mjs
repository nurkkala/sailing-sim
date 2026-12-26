// Going ashore at Bayfield: stepping onto the dock, walking into town, and what stops a walker.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as B from '../src/places/bayfield.js'
import {footing,landing,stride,whereabouts,deckHeight,floatHeight,pace} from '../src/places/ashore.js'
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
const height=B.heightOn(mainland),{buildings}=B.town(onLand,height)
const feet=footing(B,buildings,onLand,height)
const walk=(p,controls,seconds,check)=>{for(let i=0;i<seconds*30;i++){p=stride(p,controls,1/30,feet);check?.(p)}return p}
const dry=p=>assert.notEqual(feet.ground(p.x,p.z),null,'walked into the water at '+B.place(p.x,p.z))
const outside=p=>assert.ok(!feet.blocked(p.x,p.z),'walked into a building')

// What is underfoot: the dock's deck, the floats, the hill, and nothing over water or beyond the town.
assert.equal(feet.ground(...B.at(80,0)),deckHeight);assert.equal(feet.ground(...B.at(150,30)),deckHeight)
assert.equal(feet.ground(...B.at(80,12)),null);assert.equal(feet.ground(...B.at(200,0)),null)
assert.equal(feet.ground(-6520,30030),floatHeight);assert.equal(feet.ground(-6520,30050),null)
assert.ok(feet.ground(...B.at(-300,0))>8);assert.equal(feet.ground(...B.at(-1500,0)),null)
// Every building is solid; the middle of each avenue and street is not.
for(const b of buildings)assert.ok(feet.blocked(b.x,b.z),b.name||b.kind)
for(const v of B.avenues)for(let s=-800;s<-40;s+=20)assert.ok(!feet.blocked(...B.at(s,v)),'building on the avenue at '+[s,v])
for(const s of B.streets)for(let v=-440;v<560;v+=20)assert.ok(!feet.blocked(...B.at(s,v)),'building on the street at '+[s,v])

// Stepping off: from either berth she lands on the deck, facing up the dock. Out in the basin there is nowhere to step.
const berth=B.at(160.5,6)
let p=landing(B,...berth)
assert.ok(p&&p.y===deckHeight&&feet.ground(p.x,p.z)===deckHeight)
assert.ok(Math.hypot(p.x-berth[0],p.z-berth[1])<12)
assert.ok(landing(B,...B.at(80,10)));assert.equal(landing(B,...B.at(260,120)),null)
// Facing up the dock means walking ahead takes her toward the shore.
// She faces along the head toward the stem. A few steps, a turn, then up the stem and onto Rittenhouse Avenue. Never in the water.
assert.ok(Math.abs(p.a-214)<1,'facing '+p.a)
p=walk(p,{ahead:1},6/pace,dry)
assert.ok(Math.abs(B.place(p.x,p.z)[1])<1.5)
// Running triples translation without making turns faster.
const run=walk({...p,a:304},{ahead:1,speed:3},2,dry)
assert.ok(Math.abs(Math.hypot(run.x-p.x,run.z-p.z)-pace*6)<.01)
assert.equal(walk(p,{turn:1,speed:3},1).a,walk(p,{turn:1},1).a)
const sprint=walk({...p,a:304},{ahead:1,speed:9},2,dry)
assert.ok(Math.abs(Math.hypot(sprint.x-p.x,sprint.z-p.z)-pace*18)<.01)
const wall={ground:()=>0,blocked:(x,z)=>x>=4&&x<5}
const stopped=stride({a:90,x:0,z:0,y:0},{ahead:1,speed:9},.2,wall)
assert.ok(stopped.x<4&&stopped.x>=3.6)
// From a berth on the stem she faces straight up it.
assert.ok(Math.abs(landing(B,...B.at(80,10)).a-304)<1)
p={...p,a:(Math.atan2(-B.out[0],B.out[1])*180/Math.PI+360)%360}
p=walk(p,{ahead:1},190/pace,q=>{dry(q);outside(q)})
let [s,v]=B.place(p.x,p.z)
assert.ok(s<-20&&Math.abs(v)<4,'up the dock to '+[s,v])
assert.equal(whereabouts(B,buildings,p),'Rittenhouse Avenue')
// On up the hill: she climbs, at walking pace, and the street is clear all the way.
const low=p.y
p=walk(p,{ahead:1},400/pace,q=>{dry(q);outside(q)})
;[s,v]=B.place(p.x,p.z)
assert.ok(s<-400&&s>-445&&p.y>low+10,'up the avenue to '+[s,p.y])
// Old Rittenhouse Inn is on her left. Turning to it she is stopped at its wall, and the status names it.
const inn=buildings.find(b=>b.name==='Old Rittenhouse Inn')
p={...p,a:Math.atan2(inn.x-p.x,-(inn.z-p.z))*180/Math.PI}
p=walk(p,{ahead:1},20,outside)
assert.ok(Math.hypot(p.x-inn.x,p.z-inn.z)<20&&p.stopped,'at the inn '+Math.hypot(p.x-inn.x,p.z-inn.z))
assert.equal(whereabouts(B,buildings,p),'Old Rittenhouse Inn')

// The dock has edges. Walking at one she stays on the deck, and turning works standing still.
p=walk({...landing(B,...B.at(80,10)),a:0},{ahead:1},15,dry)
assert.equal(feet.ground(p.x,p.z),deckHeight)
assert.equal(whereabouts(B,buildings,p),'City Dock')
const turned=walk(p,{turn:1},1)
assert.ok(Math.abs(turned.a-p.a-95)<1&&turned.x===p.x&&!turned.stopped)
// Down a gangway from the bank onto a marina float, and out along it.
const ramp=feet.ramps[0]
p={x:ramp.from[0]-3,z:ramp.from[1],y:height(ramp.from[0]-3,ramp.from[1]),a:90,pitch:0}
assert.ok(onLand(p.x,p.z))
p=walk(p,{ahead:1},70/pace,dry)
assert.ok(Math.abs(p.y-floatHeight)<.05&&p.x>-6520,'on the float at '+[p.x,p.y])
assert.equal(whereabouts(B,buildings,p),'Marina')
console.log('Going ashore passed: dock, avenue, inn, edges and floats')
