// Unit conversion for readouts.
import assert from 'node:assert/strict'
import {units,clean,defaults,choices} from '../src/sim/units.js'
const us=units()
assert.equal(us.depth(3.048),'10.0');assert.equal(us.depthUnit,'ft')
assert.equal(us.sounding(14.2),'47')
assert.equal(us.speed(6.2),'6.2');assert.equal(us.speedUnit,'kn')
assert.equal(us.distance(1852),'1.00 NM');assert.equal(us.distance(40),'40 m');assert.equal(us.range(40),'0.02 NM')
assert.equal(us.temperature(20),'68°F');assert.equal(us.pressure(1017.6),'30.05 inHg')
const si=units({depth:'m',distance:'metric',temperature:'C',pressure:'hPa'})
assert.equal(si.depth(3.048),'3.0');assert.equal(si.depthUnit,'m')
assert.equal(si.sounding(3.04),'3.0');assert.equal(si.sounding(14.6),'15')
assert.equal(si.speed(10),'18.5');assert.equal(si.speedUnit,'km/h')
assert.equal(si.distance(1852),'1.85 km');assert.equal(si.distance(120),'120 m')
assert.equal(si.temperature(19.6),'20°C');assert.equal(si.pressure(1017.6),'1018 hPa')
const mi=units({...defaults,distance:'statute'})
assert.equal(mi.speed(10),'11.5');assert.equal(mi.speedUnit,'mph')
assert.equal(mi.distance(1609.344),'1.00 mi');assert.equal(mi.distance(30.48),'100 ft')
// Scale bars fit the available space and show the distance they span.
assert.deepEqual(us.scaleBar(1500),{metres:926,label:'0.5 NM'})
assert.deepEqual(us.scaleBar(123),{metres:100,label:'100 m'})
assert.deepEqual(mi.scaleBar(32),{metres:30.48,label:'100 ft'})
assert.deepEqual(si.scaleBar(620),{metres:500,label:'0.5 km'})
for(const unit of [us,si,mi])for(let max=24;max<1550;max++){
 const {metres}=unit.scaleBar(max)
 assert.ok(metres<=max+1e-6&&metres>=max/3)
}
// Alarm depths are whole numbers in the chosen unit and come back as metres.
assert.deepEqual(us.alarms()[0],[3*.3048,'3 ft']);assert.deepEqual(si.alarms()[1],[1.5,'1.5 m'])
assert.ok(us.alarms().every(([m])=>m>0&&m<16)&&si.alarms().every(([m])=>m>0&&m<16))
// Unknown or missing choices fall back one by one.
assert.deepEqual(clean(null),defaults)
assert.deepEqual(clean({depth:'m',distance:'furlongs',pressure:7}),{...defaults,depth:'m'})
for(const k in choices)assert.equal(choices[k][0][0],defaults[k])
console.log('Units passed')
