import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {adventures,adventureFor,reached,dockHint} from '../src/sim/adventures.js'
import * as town from '../src/places/bayfield.js'
import {landing} from '../src/places/ashore.js'
import {treeScale} from '../src/places/raspberry.js'
import {obstructed} from '../src/sim/obstacles.js'
import {dockNear} from '../src/world/lake-effects.js'
import {units} from '../src/sim/units.js'

const find=id=>adventureFor(id,'apostles','cutter')
assert.equal(new Set(adventures.map(item=>item.id)).size,adventures.length)
for(const item of adventures){
 assert.match(item.id,/^[a-z0-9-]+$/)
 assert.equal(adventureFor(item.id,item.lake,item.boat),item)
 assert.ok(item.start.every(Number.isFinite)&&item.brief&&item.title)
}
assert.equal(find('missing'),undefined)
assert.equal(adventureFor('bayfield-dock','harriet','cutter'),undefined)
assert.equal(adventureFor('bayfield-ashore','apostles','sloop'),undefined)

// The approach reaches the same berth as the walk without running into a pier.
const dock=find('bayfield-dock'),walk=find('bayfield-ashore')
const [x,z]=walk.start
assert.equal(dockNear(town.docks,...dock.start,dock.heading,false),null)
assert.ok(dockNear(town.docks,x,z,walk.heading,false).alongside)
assert.ok(!obstructed(town.hazards,7,...dock.start,x,z))
const bearing=(Math.atan2(x-dock.start[0],dock.start[1]-z)*180/Math.PI+360)%360
assert.ok(Math.abs(bearing-dock.heading)<.01)
const mooring={dock:true},walker=landing(town,x,z)
assert.ok(walker)
assert.ok(!reached(dock,{mooring:{radius:20}}))
assert.ok(reached(dock,{mooring}))
assert.ok(!reached(walk,{mooring}))
assert.ok(reached(walk,{mooring,walker}))
assert.match(dockHint(...dock.start,{},true,true,units({distance:'statute'}),'1.2 mph'),/ft .*1.2 mph/)
assert.match(dockHint(x,z,{dock:true},true,true),/neutral/)
assert.match(dockHint(x,z,{dock:true,ok:true}),/Tie up/)
assert.match(dockHint(...town.at(160.5,-50),{}),/Past City Dock/)

// The mark stays offshore. Following the leg a kilometre farther also clears the coast.
const light=find('raspberry-light'),[u,v]=light.mark
const coast=JSON.parse(readFileSync(new URL('../data/coast.json',import.meta.url)))
const island=coast.land.find(i=>i.name==='Raspberry')
const edges=island.edge.map(([a,b],i)=>[a,b,...island.edge[(i+1)%island.edge.length].slice(0,2)])
assert.ok(!obstructed(edges,80,...light.start,u+1000,v+1000*(v-light.start[1])/(u-light.start[0])))
assert.ok(coast.lights.some(([a,b])=>a===light.sight.x&&b===light.sight.z))
assert.ok(treeScale(-5884,12163)<.3)
assert.equal(treeScale(-5290,12000),1)
assert.ok(!reached(light,{x:u-40,z:v}))
assert.ok(reached(light,{x:u,z:v-39}))
