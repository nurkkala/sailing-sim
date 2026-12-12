// Local metres, east and south, from the same origin as the chart and sounder.
// Geometry and attribution are documented in CHARTS.md and the lake-specific scripts in tools/.
import * as T from 'three'
import {lakeId,lake,inland,shore} from './voyage.js'
export {shore}
const {sin,cos,hypot,PI}=Math
const city=lakeId==='harriet'
const extent=city?1100:800
// A named place belongs to the nearest footprint, so regenerated scenery keeps it.
const footprint=([x,z])=>shore.buildings.reduce((p,q)=>hypot(q[0]-x,q[1]-z)<hypot(p[0]-x,p[1]-z)?q:p)
const trails=new Path2D()
function line(path,points){
 path.moveTo(...points[0])
 for(const p of points.slice(1))path.lineTo(...p)
}
const roads=new Path2D(),buildings=new Path2D(),docks=new Path2D()
if(shore){
 for(const r of shore.roads){
  r.path=new Path2D()
  line(r.path,r.line)
  roads.addPath(r.path)
 }
 for(const points of shore.trails||[])line(trails,points)
 for(const [x,z,,w,d,a] of shore.buildings){
  const p=new Path2D()
  p.rect(-w/2,-d/2,w,d)
  buildings.addPath(p,new DOMMatrix([cos(a),-sin(a),sin(a),cos(a),x,z]))
 }
 for(const [x,z,u,v] of shore.docks){docks.moveTo(x,z);docks.lineTo(u,v)}
}

// A single ground material drapes shoulders and pavement over the elevation mesh.
function ground(random){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const g=c.getContext('2d'),k=c.width/(2*extent)
 g.translate(1024,1024);g.scale(k,k)
 g.fillStyle='#82944d';g.fillRect(-extent,-extent,2*extent,2*extent)
 // Ground cover, lawns and contact shadows.
 for(let i=0;i<24000;i++){
  g.fillStyle=i%2?'#32492a18':'#dbbb7421'
  g.beginPath();g.arc((random()*2-1)*extent,(random()*2-1)*extent,4+random()*15,0,2*PI);g.fill()
 }
 for(const [x,z,,w,d] of shore.buildings){
  g.fillStyle='#aac06381'
  g.beginPath();g.ellipse(x,z,w*1.3,d*1.5,0,0,2*PI);g.fill()
 }
 g.lineJoin=g.lineCap='round'
 for(const [width,color] of [[6,'#a3a15f'],[2,'#b8ae91'],[0,'#686964']]){
  for(const r of shore.roads){
   g.lineWidth=r.width+width
   g.strokeStyle=!width&&r.width<5?'#bab499':color
   g.stroke(r.path)
  }
 }
 if(city){
  for(const points of shore.beaches){
   g.lineWidth=17;g.strokeStyle='#dec993';g.beginPath();line(g,points);g.stroke()
  }
  g.lineWidth=3;g.strokeStyle='#d6c5a3';g.stroke(trails)
  g.beginPath();line(g,shore.garden);g.fillStyle='#586b30';g.fill()
  g.strokeStyle='#ead9b8';g.stroke()
  // Formal flower beds in the Lyndale Park Rose Garden.
  for(let i=1;i<7;i++)for(let j=1;j<6;j++){
   const [[x,z],[u,v],,[a,b]]=shore.garden
   g.fillStyle=['#ad344f','#f1c3ce','#f9e5a7'][i%3]
   g.fillRect(x+(u-x)*i/7+(a-x)*j/6-2,z+(v-z)*i/7+(b-z)*j/6-2,4,4)
  }
 }
 for(const [x,z,,h] of shore.trees){
  g.fillStyle='#162b1e52'
  g.beginPath();g.ellipse(x-h*.23,z-h*.12,h*.54,h*.32,.4,0,2*PI);g.fill()
 }
 g.fillStyle='#251c19a0';g.translate(-2.6,-1.3);g.fill(buildings)
 // Soften the transition to distant ground outside the mapped area.
 g.resetTransform()
 for(let i=0;i<4;i++){
  const fade=g.createLinearGradient(0,0,0,130)
  fade.addColorStop(0,'#586b3e');fade.addColorStop(1,'#586b3e00')
  g.fillStyle=fade;g.fillRect(0,0,2048,130)
  g.translate(2048,0);g.rotate(PI/2)
 }
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace
 return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})
}

// Paint three broadleaf silhouettes once, then reuse them like the pine atlas.
function hardwoods(random){
 const c=document.createElement('canvas')
 c.width=768;c.height=320
 const g=c.getContext('2d')
 for(let i=0;i<3;i++){
  const cx=128+i*256
  g.strokeStyle='#493626';g.lineCap='round'
  for(let j=0;j<20;j++){
   g.beginPath();g.lineWidth=2+random()*2
   g.moveTo(cx,252-j*4);g.lineTo(cx+(random()-.5)*145,65+random()*120);g.stroke()
  }
  g.lineWidth=9;g.beginPath();g.moveTo(cx,320);g.lineTo(cx,140);g.stroke()
  for(let j=0;j<170;j++){
   const a=random()*2*PI,r=Math.sqrt(random())
   const x=cx+cos(a)*r*(95-i*8),y=130+sin(a)*r*100
   const light=28+random()*16+(130-y)*.095
   for(let k=0;k<90;k++){
    const u=random()*PI*2,l=Math.sqrt(random())*23
    g.fillStyle='hsl('+(76+i*9)+' 39% '+(light-sin(u)*l*.5+random()*13)+'%)'
    g.fillRect(x+cos(u)*l,y+sin(u)*l,2+random()*4,2+random()*4)
   }
  }
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42,vertexColors:true})
}

export function addShore(scene,woods){
 let seed=city?27001600:2858300
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const {verts,faces}=shore.terrain
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([x,z,y])=>[x,y,z]),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(([x,z])=>[.5+x/(2*extent),.5-z/(2*extent)]),2))
 g.setIndex(faces);g.computeVertexNormals()
 scene.add(new T.Mesh(g,ground(random)))

 // Instance the repeated parts across all sites, including timber siding and trim.
 const boxes=[],gables=[],deciduous=[],pine=[]
 const cream=0xf7edd1,glass=0x28414b,wood=0xa27446
 function part(list,color,x,y,z,w,h,d,yaw=0,pitch=0){
  list.push([color,x,y,z,w,h,d,yaw,pitch])
 }
 const looks=new Map()
 for(const place of lake.places||[])if(place.look)looks.set(footprint(place.at),place.look)
 const water=inland.land.find(area=>area.surround).edge
 for(const building of shore.buildings){
  const [x,z,y,w,d,a,tone]=building,look=looks.get(building)
  const width=w*.97,depth=d*.97,large=w*d>79
  const wall=large?3.2+(random()<(city?.8:.22)?2.2:0):2.65
  const ridge=Math.min(3.6,depth*(.19+.10*random())),pitch=Math.atan2(ridge,depth/2)
  // The random draws still happen for a named place, so its neighbours keep their finish.
  const roof=look?.roof??[0x454342,0x873b2d,0x24483e,0xa2a5a2][tone]
  const paint=[0x8c5735,0xab7950,0x743d30,0x52695b,0xc7ba9f,0xdcc8a4,0x72858a][Math.floor(random()*7)],color=look?.wall??paint
  const shade=random()>.35?cream:0x54351d,trim=look?.trim??shade
  const at=(color,u,v,l,b,h,e,tilt=0,list=boxes)=>part(list,color,x+cos(a)*u+sin(a)*l,y+v,z-sin(a)*u+cos(a)*l,b,h,e,a,tilt)
  at(0x645e53,0,-1.45,0,width,3,depth)
  at(color,0,wall/2,0,width,wall,depth)
  at(color,0,wall,0,width,ridge,depth,0,gables)
  for(const side of [-1,1]){
   const offset=depth/4+.19
   at(roof,0,wall+ridge-offset*Math.tan(pitch),side*offset,width+.85,.21,(depth/2+.48)/cos(pitch),side*pitch)
   at(trim,0,wall-.25,side*(depth/2+.32),width+.85,.19,.13)
   for(const end of [-1,1])at(trim,side*(width/2-.04),wall/2,end*depth/2,.14,wall,.13)
   for(let j=-1;j<=1;j+=2){
    at(trim,side*width/2,1.7,j*depth*.245,.09,1.34,1.3)
    at(glass,side*(width/2+.06),1.7,j*depth*.245,.07,1.16,1.13)
   }
  }
  if(look?.lakeWindows){
   // Tall panes along whichever long wall looks toward the nearest shore, and a door on the other.
   const [p,q]=water.reduce((m,k)=>hypot(k[0]-x,k[1]-z)<hypot(m[0]-x,m[1]-z)?k:m)
   const front=Math.sign(sin(a)*(p-x)+cos(a)*(q-z))||1,face=front*depth/2
   const n=Math.max(3,Math.round(width/4.6)),b=width/n*.8,h=Math.min(wall-.75,3.4),v=.42+h/2
   for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5)
    at(trim,u,v,face+front*.04,b+.26,h+.26,.13)
    at(0x3c6477,u,v,face+front*.12,b,h,.06)
    at(trim,u,v,face+front*.16,.07,h,.04)
    at(trim,u,v+h*.22,face+front*.16,b,.07,.04)
   }
   at(trim,-width*.3,1.14,-face-front*.04,1.28,2.39,.13)
   at(0x2c1c12,-width*.3,1.14,-face-front*.12,1.08,2.23,.06)
  }
  if(large){
   const n=Math.min(5,Math.max(3,Math.floor(width/2.6)))
   for(let row=0;row<(look?.lakeWindows?0:wall>4?2:1);row++)for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5),door=!row&&i===Math.floor(n/2)
    const v=door?1.14:1.69+row*2.1,h=door?2.23:1.44,b=door?1.08:Math.min(2.25,width/n*.73)
    at(trim,u,v,depth/2+.04,b+.2,h+.16,.13)
    at(door?0x57331d:glass,u,v,depth/2+.12,b,h,.06)
    if(!door)at(trim,u,v,depth/2+.16,.065,h,.04)
   }
   if(random()<.59)at(0x744438,width*.28,wall+ridge-.2,-depth*.14,.63,2.1,.7)
   if(random()<.68){
    at(wood,0,.06,depth/2+.95,width*.84,.24,1.9)
    for(let j=0;j<6;j++)at(trim,(j-2.5)*width*.162,.47,depth/2+1.82,.1,1,.1)
    at(trim,0,.97,depth/2+1.82,width*.84,.1,.1)
   }
  }else{
   at(trim,0,1.08,depth/2+.04,Math.min(4,width*.68),2.25,.09)
  }
 }
 for(const [x,z,u,v] of shore.docks){
  const length=hypot(u-x,v-z),a=Math.atan2(u-x,v-z)
  part(boxes,0xc8ac82,(x+u)/2,.67,(z+v)/2,1.42,.24,length+.8,a)
  for(let i=0;i<length;i+=3.8)for(const s of [-1,1]){
   part(boxes,0x675a47,u-sin(a)*i+cos(a)*s*.65,.2,v-cos(a)*i-sin(a)*s*.65,.12,1.65,.12,a)
  }
 }
 for(const [x,z,y,h] of shore.trees){
  const group=random()<(city?.17:.53)?pine:deciduous
  group.push([x,y,z,h])
 }
 const lambert=new T.MeshLambertMaterial({side:T.DoubleSide})
 const block=new T.BoxGeometry()
 const roofEnds=new T.BufferGeometry()
 roofEnds.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,.5,0,-.5,0,1,-.5,-.5,0,.5,.5,0,.5,0,1,.5],3))
 roofEnds.setIndex([0,3,4,0,4,1,2,5,3,3,0,2,2,1,4,2,4,5]);roofEnds.computeVertexNormals()
 for(const [items,shape] of [[boxes,block],[gables,roofEnds]]){
  const m=new T.InstancedMesh(shape,lambert,items.length),o=new T.Object3D()
  items.forEach(([color,x,y,z,w,h,d,angle,pitch],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,angle,0,'YXZ')
   o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(color))
  })
  scene.add(m)
 }
 // Two crossed planes for each tree, batched by atlas.
 forest(pine,woods,[0,382,690,1060,1460,1774],2.4)
 forest(deciduous,hardwoods(random),[0,256,512,768],2.4)
 function forest(trees,material,cuts,ratio){
  const positions=[],indices=[],uv=[],colors=[],width=cuts.at(-1)
  for(const [x,y,z,h] of trees){
   const species=Math.floor(random()*(cuts.length-1)),start=(cuts[species]+4)/width,end=(cuts[species+1]-4)/width
   const a=random()*PI,shade=.52+random()*.57
   for(const angle of [a,a+PI/2]){
    const n=positions.length/3
    for(let j=0;j<4;j++){
     const right=j%2,top=j>>1,u=(right-.5)*h*(end-start)*ratio
     positions.push(x+cos(angle)*u,y-.6+top*h,z+sin(angle)*u)
     uv.push(right?end:start,top)
     colors.push(shade*(top?.83:.54),shade,shade*.8)
    }
    indices.push(n,n+1,n+2,n+1,n+3,n+2)
   }
  }
  const sprites=new T.BufferGeometry()
  sprites.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  sprites.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  sprites.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  sprites.setIndex(indices)
  scene.add(new T.Mesh(sprites,material))
 }
}

export function plotShore(g,scale,big,phone){
 g.save()
 g.lineCap=g.lineJoin='round'
 g.strokeStyle='#566453';g.lineWidth=Math.max(9,5/scale);g.stroke(roads)
 g.strokeStyle='#f4e4ba';g.lineWidth=Math.max(5.7,3/scale);g.stroke(roads)
 if(big){
  if(city){
   g.strokeStyle='#315d4a';g.lineWidth=Math.max(2.6,2.5/scale)
   g.setLineDash([8/scale,4/scale]);g.stroke(trails);g.setLineDash([])
   const [x,z]=shore.bandshell
   g.fillStyle='#30425d';g.fillRect(x-15,z-7,30,14)
  }
  g.strokeStyle='#dec295';g.lineWidth=Math.max(1.8,3/scale);g.stroke(docks)
  g.fillStyle='#694837';g.fill(buildings)
  g.strokeStyle='#ffe6c2';g.lineWidth=.95/scale;g.stroke(buildings)
  g.fillStyle='#174033';g.strokeStyle='#f9f6d8';g.lineWidth=5/scale
  g.font='600 '+(phone?28:20)/scale+'px Inter Variable'
  const labels=city?[[-640,-210,-1.19,"W Lake Harriet Pkwy"],[737,68,-1.22,"E Lake Harriet Pkwy"],[520,-735,0,"Lyndale Park"]]:[[-450,20,-PI/2],[490,55,-PI/2],[96,-610,.02]]
  labels.forEach(([x,z,angle],i)=>{
   g.save();g.translate(x,z);g.rotate(angle)
   const label=city?labels[i][3]:shore.roads[i].name
   g.strokeText(label,0,0);g.fillText(label,0,0);g.restore()
  })
  g.font='600 '+(phone?26:18)/scale+'px Inter Variable'
  for(const {name,at:[x,z],side} of lake.places||[]){
   const [u,v,,w,d,a]=footprint([x,z])
   g.save();g.transform(cos(a),-sin(a),sin(a),cos(a),u,v)
   g.fillStyle='#e0702f';g.fillRect(-w/2,-d/2,w,d);g.lineWidth=1.6/scale;g.strokeRect(-w/2,-d/2,w,d);g.restore()
   // The whole-lake view has no room for names. Closer in, each label sits
   // outward from its neighbour and above the shore name printed nearby.
   if(scale<1)continue
   g.fillStyle='#174033';g.lineWidth=5/scale;g.textAlign=side<0?'right':'left'
   const edge=u+side*Math.max(w,d)/2,rise=v-(phone?46:28)/scale
   g.strokeText(name,edge,rise);g.fillText(name,edge,rise)
  }
 }
 g.restore()
}
