import assert from 'node:assert/strict'
import * as T from 'three'
import {at,place,docks} from '../src/places/bayfield.js'
import {deckHeight} from '../src/places/ashore.js'
import {alongside,cleats,halfBeam,fenderGap,oldBerth} from '../src/places/berth.js'
import {dockNear} from '../src/world/lake-effects.js'
import {rigLines} from '../src/world/dock-lines.js'
const near=(x,y)=>assert.ok(Math.abs(x-y)<.003,[x,y].join())
for(const id of Object.keys(halfBeam)){
 const scene=new T.Scene(),boat=new T.Group()
 scene.add(boat)
 const render=rigLines(scene,boat,id),rope=scene.getObjectByName('City Dock lines')
 render(null);assert.ok(!rope.visible)
 for(const a of [0,90,180,270])for(const end of [-1,0,1]){
  const head=a%180===0
  const p=head?at(160.5,35*end):at(93+45*end,11)
  const b=alongside(id,...p,a+22)
  near(b.a,a)
  const [s,v]=place(b.x,b.z)
  near((head?s-154:v-4.5)-halfBeam[id],fenderGap)
  assert.ok(dockNear(docks,b.x,b.z,b.a,id!=='cutter')?.alongside)
  assert.deepEqual(alongside(id,b.x,b.z,b.a),b)
  boat.rotation.y=-a*Math.PI/180
  for(const lift of [-.1,.25]){
   boat.position.set(b.x,lift,b.z)
   render(b);assert.ok(rope.visible)
   const point=(i,y)=>{
    const m=new T.Matrix4()
    rope.getMatrixAt(i,m)
    return new T.Vector3(0,y,0).applyMatrix4(m)
   }
   for(const [i,line] of b.lines.entries()){
    const [x,z]=line.to
    assert.ok(cleats.some(c=>c.at[0]===x&&c.at[1]===z))
    const start=point(i*rope.count/2,-.5),finish=point((i+1)*rope.count/2-1,.5)
    const deck=boat.localToWorld(new T.Vector3(...line.from))
    assert.ok(start.distanceTo(deck)<.12)
    assert.ok(finish.distanceTo(new T.Vector3(x,deckHeight+.14,z))<.01)
    assert.ok(Math.abs((head?start.z: start.x)-(head?z:x))>0)
   }
  }
  render(null);assert.ok(!rope.visible)
 }
}
assert.equal(oldBerth(0,0,214),null)
const h=56*Math.PI/180
for(const [s,v,a] of [[160,20,214],[89,11,304]]){
 const [x,z,heading]=oldBerth(-6532+s*Math.sin(h)+v*Math.cos(h),29957+s*Math.cos(h)-v*Math.sin(h),a)
 near(x,at(s,v)[0]);near(z,at(s,v)[1]);near(heading,a-34)
}
console.log('City Dock clearance, saved berths, heaving lines and fixed cleats passed')
