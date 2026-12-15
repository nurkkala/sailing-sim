// Navigation light sectors.
import assert from 'node:assert/strict'
import {lamps,carried,visible,seen,lit,bearingFrom} from '../src/world/lights.js'
const colours=(state,bearing)=>seen(state,bearing).map(n=>lamps[n].colour).sort().join(' ')
// Under sail: red from her port side, green from starboard, both from dead ahead, white only from astern.
assert.equal(colours('sail',-60),'red')
assert.equal(colours('sail',60),'green')
assert.equal(colours('sail',0),'green red')
assert.equal(colours('sail',180),'white')
assert.equal(colours('sail',-150),'white')
assert.equal(colours('sail',150),'white')
// The sidelights cut off 22.5° abaft the beam, where the sternlight takes over. No bearing is dark and none shows a sidelight with the sternlight beyond the cut.
assert.equal(colours('sail',112),'green');assert.equal(colours('sail',113),'white')
assert.equal(colours('sail',-112),'red');assert.equal(colours('sail',-113),'white')
for(let b=-180;b<=180;b+=.5){
 const now=seen('sail',b)
 assert.ok(now.length>=1,'dark at '+b)
 if(Math.abs(b)>112.5)assert.deepEqual(now,['stern'],'at '+b)
 if(Math.abs(b)<112.5&&b!==0)assert.deepEqual(now,[b<0?'port':'starboard'],'at '+b)
}
// Under power she adds a white masthead light over the same arc as the sidelights.
assert.equal(colours('power',-60),'red white')
assert.equal(colours('power',60),'green white')
assert.equal(colours('power',0),'green red white')
assert.equal(colours('power',180),'white')
assert.deepEqual(seen('power',170),['stern'])
// At anchor one white light all round. Alongside, and with no reported heading, none.
for(const b of [-170,-90,0,45,180])assert.deepEqual(seen('anchor',b),['anchor'])
assert.deepEqual(carried('alongside'),[]);assert.deepEqual(carried('unknown'),[]);assert.deepEqual(seen('unknown',10),[])
assert.equal(visible('stern',-180),true);assert.equal(visible('stern',180),true);assert.equal(visible('masthead',180),false)
// Lit at night and in fog, not on a clear day.
assert.equal(lit(1),false);assert.equal(lit(.5),false);assert.equal(lit(.1),true);assert.equal(lit(0),true);assert.equal(lit(1,.4),true)
// Bearings: north is −z. Heading north, an observer to the east is on her starboard beam.
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b)
near(bearingFrom(0,0,0,100,0),90);near(bearingFrom(0,0,0,-100,0),-90);near(bearingFrom(0,0,0,0,-100),0);near(Math.abs(bearingFrom(0,0,0,0,100)),180)
// Heading east, the same observer to the east is dead ahead, and one to the north is on her port beam.
near(bearingFrom(0,0,90,100,0),0);near(bearingFrom(0,0,90,0,-100),-90)
near(bearingFrom(50,50,270,50,-50),90)
console.log('Navigation light sectors passed')
