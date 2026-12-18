import * as T from 'three'
import {skew,halfOpening,raised} from '../sim/lift.js'

// Batch repeated steel members by shape. A common local frame keeps both
// navigation lights, counterweights and the two decks on the charted opening.
function kit(parent){
 const parts=[[],[]],node=new T.Object3D(),up=new T.Vector3(0,1,0)
 function part(i,color,x,y,z,w,h,d,rotation){
  node.position.set(x,y,z);node.scale.set(w,h,d)
  if(rotation?.isQuaternion)node.quaternion.copy(rotation)
  else node.rotation.set(0,rotation||0,0)
  node.updateMatrix()
  parts[i].push([node.matrix.clone(),new T.Color(color)])
 }
 function beam(color,a,b,width,round=false){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  const mid=new T.Vector3(...a).addScaledVector(v,.5)
  part(+round,color,...mid,width,v.length(),width,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function finish(){
  parts.forEach((list,i)=>{
   if(!list.length)return
   const geo=i?new T.CylinderGeometry(.5,.5,1,14):new T.BoxGeometry()
   const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.82}),list.length)
   list.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,color)})
   parent.add(mesh)
  })
 }
 return {box:(...args)=>part(0,...args),beam,finish}
}
export function buildPortage(scene,data){
 const base=new T.Group(),span=new T.Group(),weights=new T.Group()
 base.name='Portage Lake Lift Bridge';span.name='US 41 lift span'
 scene.add(base);base.rotation.y=skew;base.add(span,weights)
 const fixed=kit(base),moving=kit(span),balance=kit(weights)
 const blue=0x518899,edge=0x80adb7,dark=0x244352,concrete=0xaba99b,road=0x525862
 const red=new T.MeshBasicMaterial({color:0xff3826}),signal=new T.MeshBasicMaterial()
 function lamp(parent,x,y,z,mat){
  const light=new T.Mesh(new T.SphereGeometry(.48,8,6),mat)
  light.position.set(x,y,z);parent.add(light)
 }
 function deck(k,center,len,y){
  k.box(dark,0,y+.55,center,20.6,1.1,len)
  k.box(road,0,y+1.15,center,20,.12,len)
  k.box(0xf1cd68,0,y+1.23,center,.21,.04,len)
  for(const sign of [-1,1]){
   k.box(edge,sign*10,y+1.76,center,.32,1.25,len)
   for(let p=3;p<len;p+=10)k.box(0xffffff,sign*4.6,y+1.23,center-len/2+p,.14,.03,4)
  }
 }
 deck(moving,0,82,0);deck(moving,0,82,8.5)
 for(const side of [-1,1]){
  // Repeated Warren triangles along the two faces of the moving span.
  for(let j=0;j<12;j++){
   const z=-41+82*j/12,x=10.3*side
   moving.beam(blue,[x,1,z],[x,8.7,z],.42)
   moving.beam(edge,[x,j%2?1:8.7,z],[x,j%2?8.7:1,z+82/12],.52)
   moving.box(blue,0,.24,z,20.9,.44,.44)
  }
  lamp(span,side*10.6,.65,0,signal)
  const v=side*49
  fixed.box(concrete,0,2.6,v,26,8.8,21.8)
  fixed.box(dark,0,.5,v,29,2.4,21.9)
  for(let i=-13;i<=13;i+=2)fixed.box(0x674e39,i,1.2,side*38.6,.85,4,.85)
  deck(fixed,side*120.5,159,10.6)
  for(let j=0;j<4;j++){
   const z=side*(65+38*j)
   fixed.box(concrete,0,4.4,z,19,12.3,2.6)
   fixed.box(blue,0,9.8,z,21,1.8,4)
  }
  // Carry each approach down to its abutment instead of ending in mid-air.
  fixed.box(concrete,0,4.7,side*197,21,12,6)
  const grade=side===1?2.1:8
  for(let j=0;j<30;j++){
   const y=11.8-(11.8-grade)*(j+.5)/30
   fixed.box(concrete,0,y/2-1,side*(201.5+3*j),21,y+1.7,3)
   fixed.box(road,0,y-.14,side*(201.5+3*j),20,.36,3.1)
  }
  // Open steel towers, roof machinery and the counterweight between legs.
  for(const face of [-1,1]){
   const x=face*11.25
   for(const z of [v-7.4,v+7.4])fixed.box(blue,x,28,z,1.48,46,1.48)
   for(let j=0;j<6;j++){
    const y=6+j*7.3
    fixed.box(edge,x,y,v,1,.8,15)
    for(const d of [-1,1])fixed.beam(blue,[x,y,v-7*d],[x,y+7.3,v+7*d],.56)
   }
   for(const d of [-1,1]){
    const z=v+d*7.4
    fixed.box(blue,0,46,z,23,1.4,1.4)
    fixed.beam(edge,[x,46,z],[0,50,z],.7)
    for(let j=0;j<3;j++)fixed.beam(dark,[x-face*(.6+j*.29),10.8,z],[x-face*(.6+j*.29),51,z],.13,true)
    fixed.beam(dark,[x-1,50,z],[x+1,50,z],4.3,true)
    fixed.beam(edge,[x-1.1,50,z],[x+1.1,50,z],3.45,true)
   }
   balance.box(0x697679,x,0,v,1.8,7.6,11.3)
   lamp(base,x,54.6,v,red)
   fixed.box(0xe2d9c1,x,17,v,3.6,5.2,7)
   fixed.box(0x253e4c,x,18,v,3.75,1.6,7.1)
   fixed.box(blue,x,19.7,v,4.1,.4,7.6)
  }
  fixed.box(blue,0,50,v,24,2.3,16.6)
  fixed.box(edge,0,52.3,v,19,3.5,11.6)
  fixed.box(dark,0,53,v,19.2,.9,11.8)
  fixed.box(blue,0,54.2,v,20,.45,12.4)
 }
 fixed.finish();balance.finish();moving.finish()
 const city=kit(scene)
 for(const line of data.roads){
  for(let i=1;i<line.length;i++){
   const [x,z,y]=line[i-1],[a,b,h]=line[i]
   city.box(0x777a78,(x+a)/2,(y+h)/2+.12,(z+b)/2,Math.hypot(a-x,b-z),.22,6,-Math.atan2(b-z,a-x))
  }
 }
 // Building masses are illustrative and follow public street alignments.
 const palette=[0x914932,0xe0ccab,0x996856,0xdcd8c9,0xb08563,0x7b4438]
 for(const [i,[x,z,y,angle]] of data.blocks.entries()){
  const downtown=z>0&&z<450&&x>0&&x<1250
  const w=downtown?28:12+i%6,d=downtown?21:11,h=downtown?10+i%11:5+i%5
  city.box(palette[i%6],x,y+h/2-2,z,w,h+4,d,-angle)
  city.box(0x45494c,x,y+h,z,w+1,.85,d+1,-angle)
  if(Math.hypot(x,z)<1300){
   const sin=Math.sin(angle),cos=Math.cos(angle)
   const side=z<0?1:-1
   for(let j=1;j<h/3;j++)for(let u=-w/2+2;u<w/2-1;u+=4){
    const v=side*(d/2+.08)
    city.box(0x324456,x+u*cos-v*sin,y+j*3-1,z+u*sin+v*cos,1.75,1.65,.22,-angle)
   }
  }
 }
 city.finish()
 return (height,small)=>{
  span.position.y=height
  weights.position.y=51-height
  signal.color.setHex(small||height>=raised?0x44ff88:0xff3011)
 }
}
export function chartBridge(g,data,sc){
 g.save()
 g.strokeStyle='#d0c2a4';g.lineWidth=Math.max(4,1/sc);g.beginPath()
 for(const road of data.roads){
  g.moveTo(road[0][0],road[0][1])
  for(const [x,z] of road.slice(1))g.lineTo(x,z)
 }
 g.stroke()
 g.rotate(-skew)
 g.fillStyle='#263e4b'
 const w=Math.max(22,4/sc)
 for(const side of [-1,1])g.fillRect(-w/2,halfOpening*side,w,side*162)
 g.strokeStyle='#f9db8a';g.lineWidth=Math.max(2,2/sc);g.setLineDash([8,5])
 g.beginPath();g.moveTo(0,-halfOpening);g.lineTo(0,halfOpening);g.stroke();g.restore()
}
