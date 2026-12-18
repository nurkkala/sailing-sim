import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {generate} from './lake-mesh.mjs'

const file='tools/fixtures/bde-maka-ska.geojson'
const data=JSON.parse(readFileSync(file))
const at=[-93.311,44.942],id='Bde Maka Ska'
const sample=generate(data,{at})
assert.ok(sample.launch.clearance>500)
assert.equal(sample.launch.depth,null)
assert.equal(sample.launch.verified,false)
assert.deepEqual(sample.starts,[])
assert.deepEqual(sample.chart.depth.triangles,[])
assert.ok(generate(data,{id}).water.faces.length>300)
for(const {verts,faces} of [sample.water,sample.shore.terrain]){
 assert.ok(faces.length>0&&faces.length%3===0)
 assert.ok(faces.every(i=>verts[i].every(Number.isFinite)))
}
assert.throws(()=>generate(data,{id:'missing'}),/one water polygon/)
assert.throws(()=>generate(data,{id,at}),/Choose one/)
assert.throws(()=>generate(data,{id,launch:[0,0]}),/No water launch/)
assert.throws(()=>generate(data,{at,draft:NaN}),/draft/)
const cli=spawnSync(process.execPath,['tools/generate-lake.mjs',file,'--at='+at],{encoding:'utf8'})
assert.equal(cli.status,0,cli.stderr)
assert.match(cli.stderr,/No sounding/)
assert.deepEqual(JSON.parse(cli.stdout),sample)

// Synthetic square pond, island, hill and a single surveyed patch.
const feature=(type,coordinates,properties)=>({type:'Feature',geometry:{type,coordinates},properties})
const ring=(x,y,d)=>[[x,y],[x+d,y],[x+d,y+d],[x,y+d],[x,y]]
const pond=feature('Polygon',[ring(0,0,.01),ring(.006,.006,.001)],{GNIS_NAME:'pond',other:'discard this field'})
const hill=feature('Point',[.002,-.001],{height_m:24})
const survey=feature('Polygon',[[[.002,.002],[.004,.002],[.003,.004],[.002,.002]]],{depths_m:[2,4,3]})
const source={features:[pond,hill,survey]},launch=[.003,.003]
const known=generate(source,{at:launch,launch})
assert.equal(known.chart.land.length,2)
assert.equal(known.terrainSamples,1)
assert.ok(known.shore.terrain.verts.some(v=>v[2]===24))
assert.equal(known.launch.depth,3)
assert.equal(known.starts.length,1)
assert.ok(!JSON.stringify(known).includes('discard'))
assert.throws(()=>generate(source,{id:'pond',launch,draft:3}),/No water launch/)
assert.throws(()=>generate(source,{id:'pond',launch:[.0065,.0065]}),/No water launch/)
assert.throws(()=>generate(source,{id:'pond',launch:[.00001,.004]}),/No water launch/)
assert.equal(generate(source,{id:'pond',launch:[.008,.008]}).launch.depth,null)
survey.geometry.coordinates[0][2]=[.008,.009]
assert.throws(()=>generate(source,{id:'pond'}),/overlaps land/)
console.log('Lake selection, water, island, terrain, depth gaps and launch checks passed')
