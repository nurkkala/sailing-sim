// Depth precision from offshore cannot separate glass, trim and a wall
// only centimetres apart. Check that every pane has a real opening.
import assert from 'node:assert/strict'
import * as T from 'three'
import {streetscape} from '../src/places/buildings.js'

for(const kind of ['house','store']){
 const ring=[[-5,-3],[5,-3],[5,3],[-5,3]]
 const b={kind,ring,x:0,y:0,z:0,w:10,d:6,tone:0,floors:2}
 const scene=new T.Scene(),windows=[]
 streetscape(scene,{buildings:[b]},()=>0,{box(){},pane:(...args)=>windows.push(args)})
 const front=windows.filter(([,,z])=>z>=3)
 assert.equal(front.length,kind==='house'?6:4)
 function hits(x,y){
  const ray=new T.Raycaster(new T.Vector3(x,y,4),new T.Vector3(0,0,-1),0,1.2)
  return ray.intersectObjects(scene.children).length
 }
 for(const [x,y,,w,h] of front){
  assert.ok(hits(-4.9,y),'solid wall beside window')
  for(const t of [-.48,0,.48])assert.equal(hits(x+t*w,y+t*h),0,kind+' pane overlaps masonry')
 }
}
console.log('Bayfield window openings passed')
