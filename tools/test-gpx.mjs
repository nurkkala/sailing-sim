// Track recorder and GPX output.
import assert from 'node:assert/strict'
import {recorder,gpx} from '../gpx.js'

const log=recorder(15)
const t0=Date.UTC(2026,6,18,20,0,0)
// Points closer than the spacing are skipped.
assert.equal(log.add(0,0,t0),true)
assert.equal(log.add(5,0,t0+1000),false)
assert.equal(log.add(20,0,t0+5000),true)
assert.equal(log.add(40,0,t0+9000),true)
assert.equal(log.points,3)
// A relocation cuts the track. The far side starts a new segment even though it is hundreds of metres away.
log.cut();log.cut()
log.add(900,400,t0+10000);log.add(920,400,t0+14000)
assert.equal(log.segments.length,2)
assert.deepEqual(log.segments.map(s=>s.length),[3,2])
// A restart resets the clock. Time never runs backwards inside a segment.
log.add(940,400,t0+18000)
log.add(10,10,t0);log.add(30,10,t0+4000)
assert.equal(log.segments.length,3)
for(const s of log.segments)for(let i=1;i<s.length;i++)assert.ok(s[i][2]>=s[i-1][2])
// A lone point after a cut is not a segment.
log.cut();log.add(500,500,t0+9000)
assert.equal(log.segments.length,3)

// GPX: WGS84 attributes, UTC times, one trkseg per segment.
const position=(x,z)=>[46.47406-z/111172,-92.04488+x/76600]
const text=gpx({name:'Dowling Lake · Sunfish',description:'Simulated <sail> & "track"',time:t0,tracks:[{name:'Track',segments:log.segments}]},position)
assert.ok(text.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Sailing Simulator" xmlns="http://www.topografix.com/GPX/1/1">'))
assert.equal(text.match(/<trkseg>/g).length,3)
assert.equal(text.match(/<trkpt /g).length,log.points)
assert.ok(text.includes('<trkpt lat="46.474060" lon="-92.044880"><time>2026-07-18T20:00:00Z</time></trkpt>'))
assert.ok(text.includes('<desc>Simulated &lt;sail&gt; &amp; &quot;track&quot;</desc>'))
assert.ok(text.includes('<type>sailing</type>')&&text.trimEnd().endsWith('</gpx>'))
// Well formed: every opened element is closed in order.
const stack=[]
for(const [,close,tag,self] of text.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)){
 if(self)continue
 if(close)assert.equal(stack.pop(),tag);else stack.push(tag)
}
assert.deepEqual(stack,[])
for(const [,lat,lon] of text.matchAll(/lat="([-\d.]+)" lon="([-\d.]+)"/g))assert.ok(Math.abs(lat-46.47)<.05&&Math.abs(+lon+92.04)<.05)
// Routes share the writer, for route export.
const both=gpx({name:'Route',routes:[{name:'Plan',points:[[0,0,1],[100,0,2]]}]},position)
assert.equal(both.match(/<rtept /g).length,2)
assert.ok(both.includes('<name>2</name>'))

// A resumed track without times gets them spread by distance between its start and now.
const again=recorder(15)
again.seed([[0,0],[30,0],[30,90]],t0,t0+120000)
assert.deepEqual(again.segments[0].map(p=>p[2]-t0),[0,30000,120000])
again.add(30,120,t0+130000)
assert.equal(again.points,4)
again.seed([[0,0]],t0,t0+5);assert.equal(again.points,0)
// The oldest points go first when the record is full.
const small=recorder(1,10)
for(let i=0;i<25;i++)small.add(i*2,0,t0+i)
assert.equal(small.points,10)
assert.equal(small.segments[0][0][0],30)
again.clear();assert.equal(again.points,0)
console.log('Track recorder and GPX passed')
