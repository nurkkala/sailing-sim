import * as T from 'three'
import {reefScale} from '../sim/reef.js'

// All positions are local to the boom. Follow the cloth after draft and
// flutter are applied, so the lines follow the cringles through a tack.
export function reefGear(sail,span,foot,y,rise,count,reverse=false){
 const {widthSegments:n,heightSegments:m}=sail.geometry.parameters
 const pos=sail.geometry.attributes.position
 const parent=sail.parent
 const brass=new T.MeshStandardMaterial({color:0xb57d36,metalness:.35,roughness:.5})
 const cloth=new T.MeshLambertMaterial({color:0xf2ead4})
 const braid=new T.MeshLambertMaterial({color:0x9c3925})
 const ring=new T.TorusGeometry(span*.014,span*.0045,6,14)
 const eye=new T.InstancedMesh(ring,brass,count*2)
 const line=new T.InstancedMesh(new T.CylinderGeometry(span*.0027,span*.0027,1,6),braid,count*2+5)
 eye.frustumCulled=line.frustumCulled=false
 const fold=new T.CylinderGeometry(1,1,1,12,60)
 const vertices=fold.attributes.position
 for(let i=0;i<vertices.count;i++){
  const t=vertices.getY(i)+.5
  const radius=(.9+.16*Math.cos(t*10*Math.PI))*(1-.35*t)
  vertices.setXYZ(i,vertices.getX(i)*radius,t,vertices.getZ(i)*radius+.12*Math.sin(t*26))
 }
 fold.computeVertexNormals()
 const bundle=new T.Mesh(fold,cloth)
 parent.add(bundle,eye,line)
 const node=new T.Object3D(),a=new T.Vector3(),b=a.clone(),axis=new T.Vector3(0,1,0)
 const point=(s,t,out)=>{
  const i=Math.round(n*(reverse?1-s:s)),j=Math.round(t*m)
  return out.fromBufferAttribute(pos,j*(n+1)+i).multiply(sail.scale).add(sail.position)
 }
 function rope(i){
  node.position.lerpVectors(a,b,.5)
  node.scale.set(1,a.distanceTo(b),1)
  node.quaternion.setFromUnitVectors(axis,b.sub(a).normalize())
  node.updateMatrix();line.setMatrixAt(i,node.matrix)
 }
 return (level,hoist)=>{
  bundle.visible=level>.01&&hoist>.03
  line.visible=eye.visible=hoist>.03
  if(!line.visible)return
  let k=0
  for(let r=1;r<=count;r++){
   const row=1-reefScale(r)/reefScale(level)
   if(row<-.001)continue
   for(const side of [0,1]){
    point(side ? .97:.03,Math.max(0,row),a)
    node.position.copy(a);node.rotation.set(0,Math.PI/2,0);node.scale.setScalar(1)
    node.updateMatrix();eye.setMatrixAt(k,node.matrix)
    b.set(0,y+rise*(side?reefScale(r):0),foot+(side?span*reefScale(r):0))
    rope(k++)
   }
  }
  eye.count=k
  if(bundle.visible){
   const radius=span*(.016+.011*level)*Math.min(1,level*3)
   const length=span*reefScale(level)
   bundle.scale.set(radius,length,radius)
   bundle.position.set(0,y+radius,foot)
   bundle.rotation.x=Math.atan2(span,rise)
   for(let j=0;j<5;j++){
    const t=(j+.1)/5,z=foot+t*length,h=y+t*rise*length/span
    a.set(0,h+radius,z)
    node.position.copy(a);node.rotation.set(0,0,0)
    node.scale.set(radius*1.04/(span*.0027),.006*span,radius*1.04/(span*.0027))
    node.rotation.x=bundle.rotation.x
    node.updateMatrix();line.setMatrixAt(k++,node.matrix)
   }
  }
  line.count=k
  eye.instanceMatrix.needsUpdate=line.instanceMatrix.needsUpdate=true
 }
}
