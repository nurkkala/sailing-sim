import * as T from 'three'
const {sin,min,max}=Math

// Sew a pair of contrasting yarns to the same cloth vertex. For the
// cutter headsails the rig has already updated the flying shape this frame.
export function sailFlow(sail,span,reverse=false,flying=false){
 const {widthSegments:n,heightSegments:m}=sail.geometry.parameters
 const pos=sail.geometry.attributes.position,rest=flying?null:pos.array.slice()
 const idx=(i,j)=>j*(n+1)+(reverse?n-i:i)
 const yarns=[]
 for(const side of [-1,1])for(const row of [.22,.47]){
  const g=new T.PlaneGeometry(1,1,10,1)
  const yarn=new T.Mesh(g,new T.MeshBasicMaterial({color:side===1?0x00834e:0xe01523,side:T.DoubleSide}))
  yarn.name=side===1?'Starboard telltale':'Port telltale'
  yarn.frustumCulled=false
  sail.parent.add(yarn)
  yarns.push({side,row,yarn})
 }
 const root=new T.Vector3(),end=new T.Vector3()
 return (t,angle,flutter,windFrom,error,flow,air,exposed=1)=>{
  const visible=sail.visible&&sail.scale.y>.5
  const scale=sail.scale.x
  // Bake the varying draft into the mesh so a flat luffing sail can
  // still ripple across its plane. Keep the attached edges fixed.
  if(!flying)sail.scale.x=1
  if(sail.visible){
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=idx(i,j),s=i/n,v=j/m
    const wave=sin(13*s+5*v-19*t)+.44*sin(27*s-11*v-31*t)
    const amp=flutter*span*exposed*.048*s*(1-v)*min(1,v*10)
    pos.setX(k,(flying?pos.getX(k):rest[k*3]*scale)+wave*amp)
   }
   pos.needsUpdate=true
  }
  for(const {side,row,yarn} of yarns){
   yarn.visible=visible
   if(!visible)continue
   const i=Math.round(n*.23),j=Math.round(m*row)
   root.fromBufferAttribute(pos,idx(i,j))
   end.fromBufferAttribute(pos,idx(i+1,j)).sub(root)
   end.y=0;end.normalize()
   const windward=side*windFrom>0
   const lift=min(1,max(0,(windward?error:-error)/19))
   const stall=max(1-flow,lift)
   const length=span*exposed*.225,slack=max(0,1-air/2)
   const buf=yarn.geometry.attributes.position
   yarn.position.copy(sail.position)
   yarn.scale.y=sail.scale.y;yarn.scale.z=sail.scale.z
   // Turn the ribbon across its line of travel even when it lifts vertically.
   const slope=Math.atan2((1-slack)*stall*.68-slack,(1-.65*stall)*(1-.88*slack))
   const along=-sin(slope),up=Math.cos(slope)
   for(let l=0;l<=10;l++){
    const f=l/10,phase=t*14+row*35+side-7*f
    const rise=length*f*((1-slack)*(stall*(.68+.32*sin(phase))+.055*sin(phase))-slack)
    const aft=length*f*(1-.65*stall)*(1-.88*slack)
    const x=root.x+aft*end.x+side*span*(.012+f*.047)*end.z
    const z=root.z+aft*end.z-side*span*(.012+f*.047)*end.x
    for(let b=0;b<2;b++){
     const w=(b-.5)*span*.035*(1-.36*f)
     buf.setXYZ(l+11*b,x+w*along*end.x,root.y+rise+w*up,z+w*along*end.z)
    }
   }
   buf.needsUpdate=true
  }
 }
}
