// Sky light and water roughness: blue overhead, pale at the horizon, red and dim at sunset, dark at night.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {airlight,airmass,sunlight,airShader} from '../src/world/air.js'
import {slopeVariance,mirrorTrains,ripples,rippleCount} from '../src/world/waves.js'
const at=deg=>[0,Math.sin(deg*Math.PI/180),-Math.cos(deg*Math.PI/180)]
const sum=c=>c[0]+c[1]+c[2]
// Straight up is one atmosphere, and the horizon is about 36 of them.
assert.ok(Math.abs(airmass(1)-1)<.01&&airmass(0)>30&&airmass(0)<40&&airmass(-.4)===airmass(0))
const noon=at(60),zenith=airlight([0,1,0],noon,.02,1),rim=airlight([0,0,1],noon,.02,1)
assert.ok(zenith[2]>zenith[1]&&zenith[1]>zenith[0]&&zenith[2]>2*zenith[0],'blue overhead '+zenith)
assert.ok(sum(rim)>2*sum(zenith)&&rim[0]/rim[2]>zenith[0]/zenith[2],'paler at the horizon '+rim)
// Sunset is redder toward the sun than away from it, and sunlight itself reddens and fades.
const low=at(1),toward=airlight([0,0,-1],low,.02,.4),away=airlight([0,0,1],low,.02,.4)
assert.ok(toward[0]>2*toward[2]&&away[2]>away[0],[toward,away].join(' | '))
let last=9
for(const deg of [80,40,15,5,1]){
 const beam=sunlight(at(deg)[1])
 assert.ok(beam[0]>beam[1]&&beam[1]>beam[2]&&beam[2]<last&&beam[0]<=1);last=beam[2]
}
// Haze whitens the sky and dims the sun. No light at night, and never a negative or missing value.
const hazy=airlight([0,1,0],noon,1,1)
assert.ok(hazy[2]/hazy[0]<zenith[2]/zenith[0]&&sunlight(.5,1)[1]<sunlight(.5,0)[1])
assert.deepEqual(airlight([0,1,0],at(-20),.02,0),[0,0,0])
for(let e=-90;e<=90;e+=15)for(let s=-30;s<=90;s+=10)for(const v of airlight(at(e),at(s),.3,1))assert.ok(v>=0&&v<20)
// The shader copy uses the same constants.
assert.ok(airShader.includes('vec3(.038')||airShader.includes('vec3(0.038,0.098,0.262)'))
// Wind roughens the water, and ripples keep their phase when the boat moves without time passing.
assert.ok(slopeVariance(12)>3*slopeVariance(2))
mirrorTrains(0,0,0,6,1,9)
const phase=(w,x,z)=>Math.sin(w.x*x+w.y*z+w.z),before=ripples.map(w=>phase(w,10,4))
mirrorTrains(0,3,-2,6,1,9)
ripples.forEach((w,i)=>assert.ok(Math.abs(phase(w,7,6)-before[i])<1e-6,'ripple '+i+' jumped'))
const slope=wind=>{mirrorTrains(.1,0,0,wind,1,9);return ripples.reduce((n,w)=>n+w.w*w.w/2,0)}
assert.ok(slope(10)>slope(3)&&slope(3)>slope(0))
assert.equal(ripples.length,rippleCount)
console.log('Sky light and ripples passed')
