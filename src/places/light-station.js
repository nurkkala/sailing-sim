// Raspberry Island, after the keepers' dwelling was doubled in 1906.
// Local +Z faces the lake. Dimensions are estimates from the NPS site plan.
import * as T from 'three'
import {building} from './architecture.js'
import {bluff,buildings} from './raspberry.js'

const {PI,sin,cos}=Math,side=PI/2
const cream=0xfff6dc,white=0xfffdf1,red=0xb23928,maroon=0x752d22,brick=0xb9754d
const dark=0x293135,green=0x18433e,stone=0xb6a693

function hip({box,mesh,shake},x,y,z,w,d,h,trim=cream){
 box(trim,x,y-.097,z,w-.15,.22,d-.15)
 box(maroon,x,y+.015,z,w+.02,.089,d+.02)
 const a=w/2,b=d/2,r=Math.max(0,a-b)
 const p=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0]]
 const faces=[0,1,5,1,2,5,2,3,4,3,0,4]
 if(r>0)faces.push(0,5,4,2,4,5)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(faces.flatMap(i=>p[i]),3))
 shape.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(faces.length*2),2))
 shape.computeVertexNormals()
 mesh(shape,red,x,y+.055,z,0,shake)
}

function door({slab},x,bottom,w=1,h=2.18,color=green,trim=cream){
 slab(color,x,bottom+h/2,.052,w,h,.09)
 for(const s of [-1,1]){
  slab(trim,x+s*(w+.12)/2,bottom+h/2,.094,.122,h,.185)
  for(const y of [.23,.68])slab(color,x+s*w*.224,bottom+y*h,.114,w*.366,h*.367,.048)
 }
 slab(trim,x,bottom+h+.075,.083,w+.39,.15,.23)
 slab(stone,x,bottom-.046,.14,w+.23,.1,.41)
 slab(0xc79953,x+w*.34,bottom+h*.46,.169,.079,.14,.084)
}

function lighthouse(parts){
 const {box,bar,post,orb,face,siding,brick:masonry,pane,bush}=parts
 const front=face(0,3.75)
 box(brick,0,.239,0,13.52,1.27,7.6,0,masonry)
 box(cream,0,4.04,0,13.4,6.39,7.5,0,siding)
 hip(parts,0,7.25,0,14.25,8.31,2.71)
 for(const s of [-1,1]){
  const x=s*4.22
  // Matching screened porches and low kitchen wings.
  box(brick,s*8.56,.262,-.42,4.36,1.21,5.32,0,masonry)
  box(cream,s*8.55,2.37,-.42,4.26,3.16,5.2,0,siding)
  hip(parts,s*8.55,3.99,-.42,4.97,5.85,1.26)
  face(s*8.54,2.18).sash(0,2.39,.91,1.68,white,stone)
  const end=face(s*10.68,-.42,s*side)
  for(const u of [-1.32,1.32])end.sash(u,2.39,.91,1.68,white,stone)
  const wall=face(s*6.7,0,s*side)
  for(const u of [-1.38,.18])wall.sash(u,5.68,1.11,1.91,white,stone)
  const back=face(0,-3.75,PI)
  for(const y of [2.46,5.68])for(const u of [1.95,4.91])back.sash(u*s,y,1.08,1.86,white,stone)
  for(const u of [3.55,4.89])front.sash(u*s,5.68,1.07,1.94,white,stone)
  door(front,2.85*s,.87)
  front.sash(5.31*s,2.46,1.14,1.91,white,stone)
  box(brick,x,.365,4.8,4.91,.93,2.17,0,masonry)
  box(cream,x,.8,4.8,4.94,.16,2.26)
  for(let i=0;i<5;i++)box(stone,2.84*s,.079+i*.174,7.37-i*.326,1.77,.174,.36)
  box(white,x,3.845,4.83,5.07,.21,2.4)
  box(red,x,4.075,4.83,5.12,.145,2.61).rotation.x=.13
  for(const u of [2.05,3.76,6.46]){
   box(white,s*u,2.29,5.725,.191,2.95,.191)
   for(const y of [1.031,3.57])box(white,s*u,y,5.725,.268,.3,.268)
  }
  for(const y of [1.02,1.76])box(white,s*5.08,y,5.73,2.6,.091,.089)
  for(let k=0;k<15;k++)box(cream,s*(3.91+k*.166),1.39,5.726,.05,.69,.049)
  box(brick,s*4.75,8.78,-1.75,.82,4.5,.83,0,masonry)
  box(0x774131,s*4.75,11.03,-1.75,.95,.21,.96)
  post(dark,s*4.75,11.39,-1.75,.176,.63)
  for(const v of [3.66,-3.66])box(white,s*6.66,4.1,v,.18,6.2,.22)
  for(let k=0;k<4;k++)bush(s*(4.49+k*.64),.31,6.56,.57,0x436023,k%2?0xffbeaa:0xf27668)
 }
 // Square tower, cantilevered iron gallery and octagonal lantern.
 const z=4.74
 box(brick,0,.245,z,3.74,1.31,3.71,0,masonry)
 box(cream,0,5.81,z,3.62,10.04,3.6,0,siding)
 for(const y of [2.63,5.95])face(0,z+1.8).sash(0,y,.86,1.63,white,stone)
 for(const s of [-1,1]){
  face(s*1.81,z,s*side).sash(0,9.31,.77,1.26,white)
  for(const t of [-1,1]){
   box(white,s*1.781,5.89,z+t*1.781,.184,10.02,.184)
   bar(white,[s*1.72,10.04,z+t*1.72],[s*2.36,10.89,z+t*2.36],.096)
  }
 }
 box(white,0,10.624,z,3.97,.307,3.99)
 box(white,0,10.871,z,4.92,.23,4.95)
 box(dark,0,11.014,z,4.96,.101,4.98)
 for(let i=0;i<4;i++){
  const rail=face(0,z,i*side)
  for(let k=-2;k<=2;k++)rail.slab(dark,k*1.175,11.56,2.35,.053,1.06,.053)
  for(const y of [11.42,12.071])rail.slab(dark,0,y,2.35,4.79,.062,.055)
 }
 post(dark,0,11.37,z,1.445,.62,1.445,8)
 post(dark,0,11.739,z,1.55,.143,1.55,8)
 post(0xacc8ce,0,12.365,z,1.38,1.17,1.38,8).material=pane
 for(let i=0;i<8;i++)post(dark,1.38*sin(i*PI/4),12.398,z+1.38*cos(i*PI/4),.062,1.33)
 post(dark,0,13.073,z,1.58,.26,1.58,8)
 post(0x27383a,0,13.658,z,1.66,.93,.139,8)
 orb(dark,0,14.26,z,.235,.26,.235,1)
 post(dark,0,14.738,z,.035,.83)
}

function signal(parts){
 const {box,face,gable,brick:masonry,post}=parts
 box(brick,0,1.9,0,12.6,4.19,6.9,0,masonry)
 hip(parts,0,4.03,0,13.23,7.54,2.56,maroon)
 const front=face(0,3.45)
 door(front,1.56,.18,1.29,2.52)
 for(const u of [-3.2,.05])front.sash(u,2.11,.98,1.84,cream)
 for(const s of [-1,1]){
  door(face(6.3*s,0,s*side),0,.14,1.51,2.95)
  for(const v of [-3.37,3.37])post(maroon,6.34*s,1.99,v,.074,4.01)
  for(const u of [1.5,4.4])face(0,-3.45,PI).sash(s*u,2.14,1.02,1.92,white)
 }
 box(red,-.65,4.797,2.42,2.85,1.67,2.27)
 gable(red,red,-.65,5.66,2.42,2.98,.838,2.4)
 for(const u of [-1.205,-.095])face(0,3.56).sash(u,4.888,.854,1.04,white)
 for(const u of [-6.13,5.99])front.slab(maroon,u,1.9,.108,.155,3.75,.156)
 for(const y of [.39,.61]){
  front.slab(maroon,-2.709,y,.105,6.98,.102,.16)
  front.slab(maroon,4.277,y,.105,3.79,.102,.16)
 }
 // Hoist cable port on the west wall.
 front.slab(dark,5.36,.78,.143,.69,.51,.13)
 for(const s of [-1,1])front.slab(maroon,5.36+s*.39,.77,.217,.11,.72,.16)
}

function outbuilding(p,{w,d,kind}){
 const {box,post,face,siding,brick:masonry,gable}=p
 const boat=kind==='boat',barn=kind==='barn',oil=kind==='oil',tank=kind==='tank',shed=kind==='shed'
 const h=barn?4.55:boat?3.19:tank?4.6:oil?2.78:2.67
 const boards=boat||barn||tank||shed
 box(oil?brick:white,0,h/2-.09,0,w,h+.18,d,0,oil?masonry:boards?null:siding)
 if(oil){
  hip(p,0,h,0,w+.48,d+.48,.49,maroon)
  post(maroon,0,h+.63,0,.17,.34)
  post(maroon,0,h+.812,0,.25,.14,.08)
 }else{
  const ridge=barn||shed
  box(cream,0,h-.017,0,w+.33,.151,d+.33)
  gable(white,red,0,h+.04,0,(ridge?d:w)+.16,(ridge?d:w)*.308,(ridge?w:d)+.15,ridge?side:0,siding)
 }
 const front=face(0,d/2)
 for(const s of [-1,1]){
  const wall=face(s*w/2,0,s*side)
  if(boards){
   for(let u=-d/2+.105;u<d/2;u+=.342)wall.slab(cream,u,h*.5,.015,.058,h,.045)
   if(!boat)for(let u=-w/2+.145;u<w/2;u+=.342)face(0,s*d/2,s>0?0:PI).slab(cream,u,h*.5,.015,.05,h,.045)
  }
  if(boat){
   for(const u of [-2.72,.82])wall.sash(u,2.03,.75,.92,cream)
   front.slab(white,s*.822,1.32,.063,1.616,2.64,.115)
   for(const y of [.45,2.28])front.slab(dark,s*1.42,y,.126,.425,.063,.078)
   front.rod(cream,[s*.042,2.55,.159],[s*1.61,.06,.159],.058)
   front.slab(dark,s*.14,1.3,.165,.05,.24,.08)
  }else if(barn){
   wall.sash(0,4.95,.925,1.3,green)
   wall.sash(0,2.16,1.055,1.39,green)
   if(s>0)for(const u of [-2.65,0,2.62])face(0,-d/2,PI).sash(u,2.38,1.12,1.78,green)
  }else if(kind==='kitchen'||shed)wall.sash(0,1.68,.734,1.16,cream)
 }
 if(boat)return
 if(barn)for(const u of [-2.55,-.14])front.sash(u,2.11,1.14,1.93,green)
 door(front,barn?2.58:0,.167,barn?1.17:.875,barn?2.68:2.12,oil?maroon:green)
}

export function stationBuildings(scene,finish,random){
 for(const b of buildings){
  const parts=building(scene,b,bluff,finish,random)
  if(b.kind==='light')lighthouse(parts)
  else if(b.kind==='fog')signal(parts)
  else outbuilding(parts,b)
  parts.end()
 }
}
