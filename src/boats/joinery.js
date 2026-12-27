import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function texture(w,h,paint){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}

// All dimensions in metres. Each fitting faces +Z in its own frame.
export function joinery(parent){
 const {PI}=Math
 const mat=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.74,...extra})
 const loader=new T.TextureLoader()
 function wood(file){
  const map=loader.load(window.sailingAssets?.[file]??import.meta.env.BASE_URL+file)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return map
 }
 const grain=wood('teak.jpg'),detail=wood('teak-normal.jpg')
 grain.colorSpace=T.SRGBColorSpace
 const varnish={map:grain,normalMap:detail,normalScale:new T.Vector2(.38,.38),roughness:.394}
 const timber=mat(0xffc399,varnish),teak=mat(0xffeee0,varnish),edge=mat(0xbb8059,varnish)
 const weave=texture(128,128,g=>{
  g.fillStyle='#fff';g.fillRect(0,0,128,128)
  for(let k=0;k<128;k+=2){
   g.fillStyle='rgba(92,66,47,.09)';g.fillRect(k,0,1,128)
   g.fillStyle='rgba(92,66,47,.12)';g.fillRect(0,k,128,1)
  }
 })
 weave.wrapS=weave.wrapT=T.RepeatWrapping
 weave.repeat.set(7,7)
 const cloth={map:weave,bumpMap:weave,bumpScale:.14,roughness:.91}
 const ivory=mat(0xfff3d9),white=mat(0xfffdf6),linen=mat(0xf8e7cc,cloth),blue=mat(0x2a7f90,cloth),navy=mat(0x143347)
 const wine=mat(0xa12c4a,cloth),dark=mat(0x211c19),brass=mat(0xe9b66a,{roughness:.24,metalness:.78})
 const steel=mat(0xdce4e7,{roughness:.21,metalness:.72}),glow=new T.MeshBasicMaterial({color:0xffe9b9})
 // Lay the grain along a plank's longest local dimension. Rotate the
 // shorter dimension around it for the end and edge faces.
 let board=0
 function grainAlong(g,w,h,d){
  const {uv,position,normal}=g.attributes
  const offset=(++board*.618)%1
  for(let i=0;i<uv.count;i++){
   const a=position.getX(i),b=position.getY(i),c=position.getZ(i)
   const side=Math.abs(normal.getX(i))>.6,top=Math.abs(normal.getY(i))>.6
   const [u,v]=w>=h&&w>=d?[side?c:a,top?c:b]:h>d?[top?c:b,side?c:a]:[c,top?a:b]
   uv.setXY(i,.64*u+offset,v+offset*1.6)
  }
  return g
 }
 function place(p,obj,x,y,z,angle=0){
  obj.position.set(x,y,z)
  obj.rotation.y=angle
  p.add(obj)
  return obj
 }
 const group=(p,x,y,z,angle)=>place(p,new T.Group(),x,y,z,angle)
 const add=(p,m,geo,x,y,z)=>place(p,new T.Mesh(geo,m),x,y,z)
 function box(p,m,x,y,z,w,h,d,r=0){
  const g=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
  return add(p,m,m.map===grain?grainAlong(g,w,h,d):g,x,y,z)
 }
 const pin=(p,m,x,y,z,r,h,top=r)=>add(p,m,new T.CylinderGeometry(top,r,h,24),x,y,z)
 const rim=(p,m,x,y,z,r,t)=>add(p,m,new T.TorusGeometry(r,t,8,48),x,y,z)
 function panel(p,m,x,y,z,w,h){
  return add(p,m,new T.PlaneGeometry(w,h),x,y,z)
 }
 // The local x-axis runs along the panel, the local z-axis faces the cabin.
 function span(p,m,[x,z],[u,v],y,h,depth){
  const o=box(p,m,(x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),h,depth)
  o.rotation.y=Math.atan2(z-v,u-x)
  return o
 }
 function locker(p,x,y,z,w,h,angle=0){
  const door=group(p,x,y,z,angle)
  box(door,edge,0,0,0,w,h,.023)
  box(door,teak,0,0,.016,w-.018,h-.018,.022,.009)
  box(door,edge,0,0,.028,w-.097,h-.1,.005)
  const n=Math.floor((h-.1)/.036)
  for(let i=0;i<n;i++)box(door,timber,0,(i-(n-1)/2)*.036,.034,w-.095,.029,.017).rotation.x=.42
  pin(door,brass,w/2-.031,0,.04,.016,.026).rotation.x=PI/2
  for(const s of [-1,1])pin(door,brass,-w/2+.014,s*h*.31,.028,.006,.05)
 }
 // Bake the static fittings once. The grain and instrument maps stay shared.
 // Keep named meshes separate so the display and sight lines can be checked.
 function finish(){
  parent.updateWorldMatrix(true,true)
  const local=parent.matrixWorld.clone().invert(),batches=new Map(),named=[]
  parent.traverse(o=>{
   if(!o.isMesh)return
   if(o.name){named.push(o);return}
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld))
   if(!batches.has(o.material))batches.set(o.material,[])
   batches.get(o.material).push(geo)
  })
  for(const mesh of named)parent.attach(mesh)
  for(const child of [...parent.children])if(!child.name)parent.remove(child)
  for(const [m,list] of batches)add(parent,m,mergeGeometries(list),0,0,0)
 }
 return {mat,timber,teak,edge,ivory,white,linen,blue,navy,wine,dark,brass,steel,glow,group,add,box,pin,rim,panel,span,locker,finish}
}
