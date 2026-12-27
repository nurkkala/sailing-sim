import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI,abs}=Math

// Small repeating courses, in metres. They stay legible at street level
// without drawing every brick or shake as a separate object.
function canvas(w,h,paint){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
export function finishes(lit,random){
 function course(w,h,pattern){
  const map=canvas(512,512,(g,n)=>{
   g.fillStyle=pattern==='brick'?'#cfc6bb':'#534a44';g.fillRect(0,0,n,n)
   for(let y=0;y<16;y++){
    const wide=pattern==='stone'?(y%2?5:6):pattern==='brick'?6:10
    for(let i=-1;i<wide;i++){
     const x=(i+.5*(y%2))*n/wide,a=y*32
     const light=pattern==='stone'?188+random()*62:216+random()*37
     const gap=pattern==='shake'?1:2
     g.fillStyle='rgb('+light+' '+(light-random()*8)+' '+(light-random()*10)+')'
     g.fillRect(x,a,n/wide-gap,32-gap)
     g.fillStyle='#250f022b';g.fillRect(x,a,n/wide-gap,pattern==='shake'?6:2)
     g.fillStyle='#fff4e363';g.fillRect(x,a+30-gap,n/wide-gap,2)
    }
   }
   for(let i=0;i<25000;i++){
    g.fillStyle=random()<.5?'#301f0a17':'#fff9e830'
    g.fillRect(random()*512,random()*512,random()*4,1.3)
   }
  })
  return {w,h,map}
 }
 const siding=canvas(256,512,(g,w,h)=>{
  for(let y=0;y<h;y+=32){
   const bevel=g.createLinearGradient(0,y,0,y+32)
   bevel.addColorStop(0,'#a09893');bevel.addColorStop(.15,'#e7e5df');bevel.addColorStop(.96,'#f9faf6');bevel.addColorStop(1,'#ababab')
   g.fillStyle=bevel;g.fillRect(0,y,w,32)
  }
 })
 const glass=canvas(256,384,(g,w,h)=>{
  const tint=g.createLinearGradient(0,0,0,h)
  tint.addColorStop(0,'#b1ccdc');tint.addColorStop(.34,'#6b91a3')
  tint.addColorStop(.67,'#294752');tint.addColorStop(1,'#172830')
  g.fillStyle=tint;g.fillRect(0,0,w,h)
  for(let k=0;k<76;k++){
   g.fillStyle='#0b221c22'
   g.beginPath();g.arc(random()*w,h*(.56+random()*.44),12+random()*52,0,PI*2);g.fill()
  }
  for(const x of [17,24,44,71,148,213,226,237]){
   g.fillStyle='#f6ead429';g.fillRect(x,0,random()*14,h)
  }
  g.strokeStyle='#0d171db5';g.lineWidth=13;g.strokeRect(0,0,w,h)
 })
 const pane=new T.MeshStandardMaterial({map:glass,vertexColors:true,metalness:.26,roughness:.19,envMapIntensity:.56})
 pane.emissiveIntensity=.549
 const distant=new T.MeshLambertMaterial({color:0x324955,emissiveIntensity:.53,polygonOffset:true,polygonOffsetUnits:-1})
 lit.push(pane,distant)
 return {distant,siding:{w:2,h:2.313,map:siding},brick:course(1.41,1.31,'brick'),stone:course(3.6,3.8,'stone'),shake:course(2.14,2.28,'shake'),pane}
}

export function building(scene,b,height,finish,random){
 const {x,y,z,yaw}=b
 const group=new T.Group()
 const ground=(u,v)=>height(x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v)-y
 const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,envMapIntensity:.48})
 const textured=new Map()
 function mesh(geometry,color,u,v,l,turn=0,pattern){
  let material=plain
  if(pattern){
   if(pattern.isMaterial)material=pattern
   else{
    if(!textured.has(pattern))textured.set(pattern,new T.MeshStandardMaterial({
     map:pattern.map,bumpMap:pattern.map,bumpScale:.024,roughness:.93,vertexColors:true,envMapIntensity:.45
    }))
    material=textured.get(pattern)
    const {uv,position,normal}=geometry.attributes
    for(let i=0;i<position.count;i++){
     const side=abs(normal.getX(i))>.66,top=abs(normal.getY(i))>.66
     uv.setXY(i,((side?position.getZ(i)+l:position.getX(i)+u))/pattern.w,
      (top?position.getZ(i)+l:position.getY(i)+v)/pattern.h)
    }
   }
  }
  const tint=new T.Color(color),n=geometry.attributes.position.count
  const rgb=new Float32Array(n*3)
  for(let i=0;i<n;i++)tint.toArray(rgb,i*3)
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
  const o=new T.Mesh(geometry,material)
  o.position.set(u,v,l);o.rotation.y=turn
  group.add(o)
  return o
 }
 const box=(m,u,v,l,w,h,d,turn=0,pattern)=>mesh(new T.BoxGeometry(w,h,d),m,u,v,l,turn,pattern)
 const post=(m,u,v,l,r,h,t=r,n=16)=>mesh(new T.CylinderGeometry(t,r,h,n),m,u,v,l)
 function orb(m,u,v,l,w,h=w,d=w,smooth=0){
  const o=mesh(new T.IcosahedronGeometry(1,smooth),m,u,v,l)
  o.scale.set(w,h,d)
  return o
 }
 function bar(m,from,to,r){
  const a=new T.Vector3(...from),c=new T.Vector3(...to),mid=a.clone().lerp(c,.5)
  const rod=post(m,...mid,r,a.distanceTo(c),r,8)
  rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),c.sub(a).normalize())
 }
 // Roof and gable face point down local +Z, toward the entrance.
 function gable(m,roof,u,v,l,w,h,d,turn=0,pattern){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0)
  mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),m,u-sin(turn)*d/2,v,l-cos(turn)*d/2,turn,pattern)
  for(const s of [-1,1]){
   const a=box(roof,u+s*cos(turn)*w/4,v+h*.5,l-s*sin(turn)*w/4,Math.hypot(w/2,h)+.34,.16,d+.37,turn,finish.shake)
   a.rotateZ(-s*Math.atan2(h,w/2))
  }
 }
 // Make an axis-aligned elevation usable on any side of the building.
 function face(x,z,turn=0){
  const point=(u,v,l)=>[x+cos(turn)*u+sin(turn)*l,v,z-sin(turn)*u+cos(turn)*l]
  const slab=(m,u,v,l,w,h,d,pattern)=>box(m,...point(u,v,l),w,h,d,turn,pattern)
  const rod=(m,a,b,r)=>bar(m,point(...a),point(...b),r)
  function sash(u,y,w,h,trim,sill=trim,leaded=false){
   slab(0xfffaf3,u,y,.082,w,h,.06,finish.pane)
   for(const s of [-1,1])slab(trim,u+s*(w+.082)/2,y,.08,.082,h+.19,.22)
   slab(trim,u,y+h/2+.059,.1,w+.24,.12,.25)
   slab(trim,u,y+.03,.136,w,.056,.076)
   slab(sill,u,y-h/2-.09,.12,w+.39,.18,.36)
   if(leaded){
    const top=y+h/2,bottom=top-.72
    slab(trim,u,bottom,.14,w,.061,.075)
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
     const a=u+(i-.5*s)*w/3,b=u+(i+.5*s)*w/3
     rod(trim,[a,top,.13],[b,bottom,.13],.016)
    }
   }
  }
  // Arched opening with a glazed upper light and a stone or timber surround.
  function arch(u,bottom,w,h,trim,door=false){
   const r=w/2,top=bottom+h-r,m=door?0x583125:0xe7e6da
   slab(m,u,(top+bottom)/2,.11,w,h-r,.069,door?null:finish.pane)
   const crown=new T.CircleGeometry(r,20,0,PI)
   mesh(crown,0xe2dad0,...point(u,top,.145),turn,finish.pane)
   mesh(new T.RingGeometry(r,r+.137,20,1,0,PI),trim,...point(u,top,.191),turn)
   for(const s of [-1,1])slab(trim,u+s*(r+.066),(top+bottom)/2,.111,.136,h-r,.167)
   slab(trim,u,top,.177,w,.076,.067)
   slab(trim,u,bottom-.057,.133,w+.41,.117,.359)
   if(!door){
    slab(trim,u,top-(h-r)*.47,.15,w,.059,.064)
    slab(trim,u,bottom+h*.5,.164,.054,h,.047)
   }
  }
  return {slab,rod,point,sash,arch}
 }
 function sign(u,v,l,w,h,turn,paint){
  const width=w/h>3?1536:512,height=w/h>3?256:512
  const map=canvas(width,height,g=>{
   g.scale(width/512,height/512)
   paint(g)
  })
  mesh(new T.PlaneGeometry(w,h),0xffffff,u,v,l,turn,new T.MeshLambertMaterial({map,alphaTest:.4,side:T.DoubleSide}))
 }
 function bush(u,v,l,r,tint=0x48672a,flowers=false){
  orb(tint,u,v,l,r,r*.66,r*.81,1)
  for(let i=0;i<14;i++){
   const a=i*2.4,d=r*(.44+random()*.5),h=v+r*(.017+random()*.43)
   const x=u+sin(a)*d,z=l+cos(a)*d*.88
   orb(i%2?tint:0x688c38,x,h,z,.34*r,r*(.24+random()*.38),.31*r)
   if(flowers)orb(flowers,x,h+.37*r,z,.106*r,.115*r,.108*r)
  }
 }
 function end(){
  // Local coordinates avoid losing millimetre trim to chart-scale floats.
  // Leave fine details out at sailing distances.
  const batches=new Map(),far=[],panes=[]
  for(const o of group.children){
   o.updateMatrix()
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   g.applyMatrix4(o.matrix)
   if(!batches.has(o.material))batches.set(o.material,[])
   batches.get(o.material).push(g)
   g.computeBoundingSphere()
   if(o.material===finish.pane){
    if(g.boundingSphere.radius>.56)panes.push(g)
   }else if(g.boundingSphere.radius>1.35&&!o.material.alphaTest)far.push(g)
  }
  group.clear()
  for(const [m,list] of batches){
   const o=new T.Mesh(mergeGeometries(list),m)
   o.castShadow=o.receiveShadow=true
   group.add(o)
  }
  const lod=new T.LOD()
  lod.name=b.name
  lod.position.set(x,y,z);lod.rotation.y=yaw
  lod.addLevel(group,0)
  // Keep the same windows lit from the water, without the close-up reflections.
  const distant=new T.Mesh(mergeGeometries(far),plain)
  if(panes.length)distant.add(new T.Mesh(mergeGeometries(panes),finish.distant))
  lod.addLevel(distant,135,.1)
  scene.add(lod)
 }
 return {...finish,stairs:b.stairs,ground,mesh,box,bar,post,orb,gable,face,sign,bush,random,end}
}
