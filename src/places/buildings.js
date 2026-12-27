import * as T from 'three'
const {abs,min,max,hypot,floor,atan2}=Math
const paint=[0xf4efdc,0xd6d4cc,0xead9ad,0x9aaeb5,0xf2e7c3,0xadb9aa,0x91a7b5,0xcb977b]
const brick=[0x914d3d,0xb4604b,0x92543b,0x9c6b53,0x79a6b2,0xe3d5b7,0x536b77,0x8e5242]
const roof=[0x45464a,0x60514a,0x344248,0x733a31]
const awning=[0x284837,0x893b32,0x1e485f,0xd5b77e]

// Clip a roof triangle at the ridge. Both halves use the same intersection
// as the gable wall, including on buildings with projecting wings and bays.
function clip(points,value,side){
 const out=[]
 let p=points.at(-1),a=side*value(p)
 for(const q of points){
  const b=side*value(q)
  if(a*b<0)out.push([p[0]+(q[0]-p[0])*a/(a-b),p[1]+(q[1]-p[1])*a/(a-b)])
  if(b>=0)out.push(q)
  p=q;a=b
 }
 return out
}

// Buildings share a single mesh for all their walls, foundations and roofs.
// Detailed fittings and lit panes join the harbor's instanced geometry.
export function streetscape(scene,town,height,{box,pane}){
 const vertices=[],colors=[]
 const color=new T.Color()
 function triangle(tint,a,b,c){
  vertices.push(...a,...b,...c)
  color.set(tint)
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 function surface(tint,a,b,c,d){
  triangle(tint,a,b,c);triangle(tint,a,c,d)
 }
 for(const b of town.buildings){
  const {kind,ring,tone,floors}=b
  const shop=['store','social','books','inn'].includes(kind),garage=kind==='garage'
  if(b.name&&!shop)continue
  const flat=shop||kind==='public'||kind==='museum'||kind==='lodging'
  const walls=kind==='social'?0xf4eadc:kind==='books'?0xb05442:kind==='inn'?0x994e37:
   shop?brick[tone]:kind==='museum'?0x965e47:kind==='church'?0xefe2c5:paint[tone]
  const axis=b.w<b.d?0:1,half=min(b.w,b.d)/2
  const slope=flat?0:min(kind==='church'?7:4,half*(kind==='church'?.93:.61))
  const level=garage?2.55:shop?3.55:kind==='church'?4:2.98
  const ground=ring.map(([x,z])=>height(x,z))
  const base=Math.max(b.y+.14,max(...ground)-.27),wall=base+level*floors
  const offset=p=>p[axis]-(axis?b.z:b.x)
  const top=p=>[p[0],wall+slope*(1-abs(offset(p))/half),p[1]]
  const polished=kind==='social',trim=polished?0x292d30:0xe9debf
  const faces=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])
  for(const face of faces){
   const points=face.map(i=>ring[i])
   for(const side of flat?[1]:[1,-1]){
    const polygon=flat?points:clip(points,offset,side)
    for(let i=2;i<polygon.length;i++)triangle(roof[tone%4],top(polygon[0]),top(polygon[i-1]),top(polygon[i]))
   }
  }
  // Use the signed area to place windows and trim on the outside only.
  const sign=T.ShapeUtils.isClockWise(ring.map(p=>new T.Vector2(...p)))?1:-1
  const span=Math.max(...ring.map(([x,z],i)=>hypot(x-ring.at(i-1)[0],z-ring.at(i-1)[1])))
  for(let i=0;i<ring.length;i++){
   const p=ring.at(i-1),q=ring[i]
   const length=hypot(q[0]-p[0],q[1]-p[1])
   if(length<.02)continue
   const dx=(q[0]-p[0])/length,dz=(q[1]-p[1])/length,yaw=-atan2(dz,dx)
   const point=(t,y,out=0)=>[p[0]+t*dx-out*dz*sign,y,p[1]+t*dz+out*dx*sign]
   const strip=(color,y,h,out=0,start=0,end=length)=>surface(color,point(start,y,out),point(end,y,out),point(end,y+h,out),point(start,y+h,out))
   strip(0x72695d,min(...ground)-1,base-min(...ground)+1)
   if(!flat){
    const peak=offset(p)*offset(q)<0?length*offset(p)/(offset(p)-offset(q)):null
    if(peak!==null){
     const apex=point(peak,wall+slope)
     surface(walls,point(0,wall),top(p),apex,point(peak,wall))
     surface(walls,point(peak,wall),apex,top(q),point(length,wall))
    }else surface(walls,point(0,wall),top(p),top(q),point(length,wall))
   }
   const bottom=wall-.19
   strip(flat?0x423c35:trim,bottom,.19)
   const put=(t,y,w,h,d,tint,out=.015)=>box(tint,...point(t,y,out),w,h,d,yaw)
   if(length<2.2||garage){
    if(garage&&length>=Math.max(span*.74,2.2)){
     strip(0xc7c1b1,base,2.17,0,.32,length-.32)
     strip(walls,base,2.17,0,0,.32)
     strip(walls,base,2.17,0,length-.32,length)
     strip(walls,base+2.17,bottom-base-2.17)
    }else strip(walls,base,bottom-base)
    continue
   }
   // At dock distances, layers only a few centimetres apart collapse to
   // the same depth. Cut openings and put the glazing and trim in one plane.
   const bays=max(1,floor(length/(shop?3.45:3.1))),pitch=length/bays
   for(let row=0;row<floors;row++){
    const foot=base+row*level,cap=Math.min(foot+level,bottom)
    let prev=0
    for(let j=0;j<bays;j++){
     const t=(j+.5)*pitch
     const door=!row&&j===floor(bays/2)&&(shop||length>=span*.72)
     const w=door?1.14:shop&&!row?pitch*.84:min(pitch*.58,1.12)
     const h=door?2.28:shop&&!row?2.05:kind==='church'?2.6:1.45
     const y=foot+(door?0:shop&&!row?.48:.84)
     const left=t-w/2-.09,right=t+w/2+.09
     strip(walls,foot,cap-foot,0,prev,left)
     if(!door)strip(walls,foot,y-.09-foot,0,left,right)
     strip(walls,y+h+.09,cap-y-h-.09,0,left,right)
     if(door){
      const a=t-.365*w,c=t+.365*w
      strip(0x46362d,y,.925,0,left,right)
      strip(0x46362d,y+.925,1.11,0,left,a)
      strip(0x46362d,y+.925,1.11,0,c,right)
      strip(0x46362d,y+2.035,h+.09-2.035,0,left,right)
      pane(...point(t,y+1.48),c-a,1.11,.04,yaw)
     }else pane(...point(t,y+h/2),right-left,h+.18,.05,yaw)
     if(polished&&row)put(t,y+h+.21,w+.53,.12,.33,trim,.1)
     prev=right
    }
    strip(walls,foot,cap-foot,0,prev,length)
   }
   if(shop){
    const tint=kind==='books'?0x164636:polished?0x252829:awning[tone%4]
    put(length/2,wall-.1,length,.27,.42,trim,.1)
    put(length/2,base+2.91,length,.12,1,tint,.42)
    put(length/2,base+2.73,length,.29,.09,tint,.88)
    put(length/2,base+3.43,length,.16,.2,trim,.06)
   }else if(kind==='guest'&&length>8){
    put(length/2,base+2.65,length,.15,1.45,0x4c4944,.64)
    for(let k=0;k<=bays;k++)put(.14+k*(length-.28)/bays,base+1.3,.12,2.6,.12,trim,1.25)
   }
  }
  if(kind==='inn'){
   // The waterfront inn's rooftop deck looks over the park toward the lake.
   for(let i=0;i<4;i++){
    const x=b.x+8,z=b.z-18+i*8
    box(0xe9ddbf,x,wall+1.16,z,.1,2.3,.1)
    const shade=new T.Mesh(new T.ConeGeometry(2.42,.88,8),new T.MeshLambertMaterial({color:0x1379b4,side:T.DoubleSide}))
    shade.position.set(x,wall+2.65,z);scene.add(shade)
   }
   for(let i=0;i<=16;i++)box(0xebe2d2,b.x+11,wall+.55,b.z-23+i*2.55,.065,1.1,.065)
   box(0xebe2d2,b.x+11,wall+1.11,b.z-2.6,.09,.09,41)
  }
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.computeVertexNormals()
 scene.add(new T.Mesh(mesh,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}
