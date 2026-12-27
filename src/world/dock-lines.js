import * as T from 'three'
import {cleats,halfBeam,fenderGap} from '../places/berth.js'
import {cleats as islandCleats} from '../places/raspberry.js'
import {deckHeight} from '../places/ashore.js'

// Low, two-horn fittings. Both the pier and the boat use the same shape.
function fittings(parent,count,scale){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x3e474a}),count*4)
 parent.add(mesh)
 const part=new T.Object3D()
 return (index,x,y,z,yaw)=>{
  let i=index*4
  for(const [offset,lift,w,h,d] of [[0,.025,.22,.05,.45],[-.12,.11,.09,.15,.09],[.12,.11,.09,.15,.09],[0,.2,.1,.08,.72]]){
   part.position.set(x+Math.sin(yaw)*offset*scale,y+lift*scale,z+Math.cos(yaw)*offset*scale)
   part.rotation.y=yaw
   part.scale.set(w*scale,h*scale,d*scale)
   part.updateMatrix();mesh.setMatrixAt(i++,part.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
  mesh.boundingSphere=null
 }
}

export function rigLines(scene,boat,id){
 // Keep distant fittings in a separate batch for frustum culling.
 for(const list of [cleats,islandCleats]){
  const pier=fittings(scene,list.length,1)
  list.forEach(({at:[x,z],yaw,y=deckHeight},i)=>pier(i,x,y,z,yaw))
 }
 const gear=new T.Group(),large=id==='cutter',scale=large?.6:.36
 boat.add(gear)
 const fitting=fittings(gear,2,scale)
 const white=new T.MeshLambertMaterial({color:0xfff9e7}),blue=new T.MeshLambertMaterial({color:0x18466c})
 // Two hanging fenders at the fullest part of the hull, on the dock side.
 const fenders=new T.Group()
 gear.add(fenders)
 const cylinder=(material,r,y,h,z)=>{
  const m=new T.Mesh(new T.CylinderGeometry(r,r,h,12),material)
  m.position.set(0,y,z);fenders.add(m)
 }
 for(const z of large?[.45,2.65]:[-.18,.56]){
  const y=large?.78:id==='sunfish'?.16:.29,h=large?.72:.38
  cylinder(white,fenderGap/2,y,h,z)
  for(const end of [-1,1])cylinder(blue,.12,y+end*h/2,.065,z)
  if(large)cylinder(white,.014,1.44,.62,z)
 }

 const n=12,rope=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshLambertMaterial({color:0xd16a28}),2*(n+1))
 rope.name='City Dock lines';scene.add(rope)
 const start=new T.Vector3(),end=new T.Vector3(),lip=new T.Vector3(),last=new T.Vector3(),next=new T.Vector3()
 const segment=new T.Object3D(),axis=new T.Vector3(0,1,0),direction=new T.Vector3()
 const r=large?.041:.028
 function span(i,p,q){
  direction.subVectors(q,p)
  segment.position.lerpVectors(p,q,.5)
  segment.scale.set(r,direction.length()+.008,r)
  segment.quaternion.setFromUnitVectors(axis,direction.normalize())
  segment.updateMatrix();rope.setMatrixAt(i,segment.matrix)
 }
 let prior=null
 return berth=>{
  rope.visible=gear.visible=!!berth
  if(!berth)return
  if(berth!==prior){
   prior=berth
   fenders.position.x=berth.hand*(halfBeam[id]+fenderGap/2)
   berth.lines.forEach(({from},i)=>fitting(i,...from,0))
  }
  boat.updateWorldMatrix(true,false)
  // The deck heaves. The pier stays fixed. Take each line over the lip of
  // the concrete before turning it around the horns of the dock cleat.
  let i=0
  for(const {from,to:[x,z]} of berth.lines){
   start.fromArray(from);start.y+=.15*scale;start.applyMatrix4(boat.matrixWorld)
   const y=berth.deck??deckHeight,h=berth.a*Math.PI/180
   end.set(x,y+.14,z)
   const across=Math.abs((start.x-x)*Math.cos(h)+(start.z-z)*Math.sin(h))
   lip.lerpVectors(end,start,Math.min(.95,.46/across))
   lip.y=Math.max(y+.06,lip.y)
   last.copy(start)
   for(let k=1;k<=n;k++){
    const t=k/n
    next.lerpVectors(start,lip,t)
    next.y-=.48*t*(1-t)
    span(i++,last,next)
    last.copy(next)
   }
   span(i++,lip,end)
  }
  rope.instanceMatrix.needsUpdate=true
  rope.boundingSphere=null
 }
}
