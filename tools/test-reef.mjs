import assert from 'node:assert/strict'
import {step} from '../sailing.js'
import {polars,lookup} from '../polar.js'
import {setMainShape} from '../reef.js'
import * as T from 'three'

const sail=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.Texture()}))
for(const [y,z] of [[.1,.08],[1.12,.04]]){
 setMainShape(sail,1,1,y,z)
 assert.ok(Math.abs(sail.scale.y*sail.scale.z-.64)<1e-6)
 assert.ok(Math.abs(sail.position.y+y*sail.scale.y-y)<1e-6)
 assert.ok(Math.abs(sail.position.z+z*sail.scale.z-z)<1e-6)
 setMainShape(sail,0,1,y,z)
 assert.ok(!sail.visible)
 setMainShape(sail,1,0,y,z)
 assert.ok(sail.visible&&sail.scale.y===1&&sail.scale.z===1)
}
for(const boat of [
 {drive:[.51,.32,.17],draft:1.37,limit:8.3,small:false},
 {drive:[.69,.31],draft:.86,limit:5.6,small:true}
]){
 boat.maxTrim=[87,76,67]
 const env={boat,wind:20,direction:90,inland:false,feetWarning:5,gap:()=>1e4,sound:()=>30,inBounds:()=>true}
 const run=(reef,main=true)=>{
  const controls={auto:true,rate:1,manual:[0,0,0],raised:[main,true,true],rudder:0,reef}
  let s={x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:30,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],notice:'',relative:0}
  for(let i=0;i<2400;i++){
   s=step(s,controls,env,.05)
   if(i===19&&reef)assert.ok(Math.abs(s.reef-.5)<1e-6)
  }
  return s
 }
 const full=run(false),short=run(true),down=run(true,false)
 assert.ok(full.speed>short.speed&&short.speed>down.speed)
 assert.ok(full.heel>short.heel&&short.heel>down.heel)
 assert.ok(short.power[0]>.99&&short.hoist[0]===1&&down.hoist[0]===0)
 const curve=polars(boat)
 for(const [state,reef] of [[full,false],[short,true],[full,false]]){
  const target=lookup(curve(20,[true,true,true],.5,reef),90)
  assert.ok(Math.abs(target-state.speed)<.01)
 }
 console.log(boat.small?'Sloop':'Joy',...[full,short].map(s=>s.speed.toFixed(2)+' kn, '+s.heel.toFixed(1)+' degrees'))
}
