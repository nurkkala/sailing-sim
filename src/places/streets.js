import * as T from 'three'
import {at} from './bayfield.js'
import {deckHeight} from './ashore.js'
const {sin,cos,hypot}=Math

// Drape the public roads and paths over the original hill. Shared rows
// across bends keep the inside of a corner from splitting open.
export function pave(scene,roads,ashore,height){
 const vertices=[],colors=[],indices=[]
 function stripe(x,z,u,v,w,color){
  const d=hypot(u-x,v-z),offX=(z-v)*w/(2*d),offZ=(u-x)*w/(2*d)
  const i=vertices.length/3
  for(const [a,b] of [[x+offX,z+offZ],[x-offX,z-offZ],[u+offX,v+offZ],[u-offX,v-offZ]]){
   vertices.push(a,height(a,b)+.139,b)
   colors.push(...color)
  }
  indices.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 for(const {points,width} of roads){
  const foot=width<4,tone=foot?[.62,.59,.52]:[.18,.19,.2]
  let previous=null
  function row(x,z,dx,dz){
   const k=.5*width/(hypot(dx,dz)||1),u=-dz*k,v=dx*k
   if(!ashore(x-u,z-v)||!ashore(x+u,z+v)){previous=null;return}
   const i=vertices.length/3
   for(const side of [-1,1]){
    const a=x+side*u,b=z+side*v
    vertices.push(a,height(a,b)+(foot?.075:.105),b)
    colors.push(...tone)
   }
   if(previous!==null)indices.push(previous,previous+1,i,previous+1,i+1,i)
   previous=i
  }
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z
   const length=hypot(dx,dz),n=Math.ceil(length/4)
   if(!n)continue
   if(width===9&&ashore(x,z)&&ashore(X,Z)){
    for(let j=0;j<n;j++)for(const side of [-1,1]){
     const a=x+dx*j/n-side*dz*.125/length,b=z+dz*j/n+side*dx*.125/length
     stripe(a,b,a+dx/n,b+dz/n,.105,[.92,.58,.088])
    }
   }
   if(i===1)row(x,z,dx,dz)
   for(let j=1;j<n;j++)row(x+dx*j/n,z+dz*j/n,dx,dz)
   const [u,v]=points[i+1]||points[i]
   row(X,Z,u-x,v-z)
  }
 }
 // Mapped pedestrian crossings on Rittenhouse and Broad.
 for(const [x,z,along] of [[-6618,29844,1],[-6608,29851,0],[-6803,29834,0],[-6813,29842,1],[-6803,29851,0],[-6793,29843,1]]){
  for(let i=-4;i<=4;i++){
   const u=x+(along?0:i*.74),v=z+(along?i*.74:0)
   stripe(u-along,v-1+along,u+along,v+1-along,.4,[.68,.66,.57])
  }
 }
 const paving=new T.BufferGeometry()
 paving.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 paving.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 paving.setIndex(indices);paving.computeVertexNormals()
 const surface=new T.Mesh(paving,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}))
 surface.receiveShadow=true
 scene.add(surface)
}

export const short=name=>name.replace(/^North /,'N ').replace(/^South /,'S ').replace('Avenue','Ave').replace('Street','St')

// One atlas and one draw call. Every blade has two separately lettered faces,
// fixed to the pole along the street tangent even when seen from behind.
export function signposts(scene,town,height,box){
 const signs=[]
 for(const {x,z,blades} of town.signs){
  const y=height(x,z)
  box(0x444c4b,x,y+1.64,z,.085,3.4,.085)
  blades.forEach(({name,dx,dz},i)=>signs.push({text:short(name),x,z,y:y+2.75+.47*i,dx,dz,street:true}))
 }
 function board(text,x,y,z,yaw){
  box(0x423d34,x,y+.95,z,.12,1.96,.12)
  signs.push({text,x,y:y+1.92,z,dx:cos(yaw),dz:-sin(yaw)})
 }
 for(const b of town.landmarks){
  if(['library','mansion','books','social','station'].includes(b.kind))continue
  const {yaw}=b,span=Math.abs(cos(yaw))>.5?b.w:b.d
  const side=b.kind==='booth'||b.kind==='shed'?span/2+1.24:Math.min(5,span*.26)
  const reach=(Math.abs(cos(yaw))>.5?b.d:b.w)*.5+2
  const x=b.x+sin(yaw)*reach+cos(yaw)*side,z=b.z+cos(yaw)*reach-sin(yaw)*side
  board(b.name,x,height(x,z),z,yaw)
 }
 const [x,z]=at(28,3.1)
 board('City Dock',x,deckHeight,z,Math.PI/2)
 const titles=[...new Set(signs.map(s=>s.text))]
 const c=document.createElement('canvas'),g=c.getContext('2d'),cw=512,ch=80,cols=4
 c.width=cols*cw;c.height=Math.ceil(titles.length/cols)*ch
 const vertices=[],uv=[],faces=[]
 const labels=titles.map((text,i)=>{
  const street=signs.find(s=>s.text===text).street
  const left=i%cols*cw,top=Math.floor(i/cols)*ch
  g.font=street?'bold 46px sans-serif':'bold 40px Georgia,serif'
  const w=Math.min(cw-6,Math.ceil(g.measureText(text).width)+46)
  g.fillStyle=street?'#075c43':'#1d3845'
  g.fillRect(left,top,w,ch-4)
  g.lineWidth=3;g.strokeStyle='#f7eede';g.strokeRect(left+4,top+4,w-8,ch-12)
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffaf0'
  g.fillText(text,left+w/2,top+40,w-28)
  return {left,top,w}
 })
 for(const {text,x,y,z,street,dx,dz} of signs){
  const {left,top,w}=labels[titles.indexOf(text)],h=street?.39:.6
  for(const side of [-1,1]){
   const i=vertices.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const a=(u-.5)*side*w*h/76
    vertices.push(x+dx*a-dz*side*.065,y+(v-.5)*h,z+dz*a+dx*side*.065)
    uv.push((left+1+u*(w-2))/c.width,1-(top+75-74*v)/c.height)
   }
   faces.push(i,i+1,i+2,i,i+2,i+3)
  }
 }
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(faces)
 scene.add(new T.Mesh(mesh,new T.MeshBasicMaterial({map:texture})))
}
