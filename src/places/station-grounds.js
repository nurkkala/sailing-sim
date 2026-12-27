// The forest meets a clearing around the station. The lower bluff has
// stone revetment, with planted banks and a mown yard above.
import * as T from 'three'
import {building} from './architecture.js'
import {raspberry,bluff,top,along,at,walks} from './raspberry.js'
const {PI,sin,cos,hypot,atan2}=Math

export function woods(random){
 const trees=[]
 for(let i=0;i<790;i++){
  const u=random()*136-61,v=random()*112-66
  if(v>29+.2*u||v>-26-.51*u&&v>-.4*u-36&&u<54+.22*v)continue
  const [x,z]=at(u,v)
  const h=7+random()*15
  trees.push({x,z,y:bluff(x,z)-1.1,h,pine:random()<.64})
 }
 return trees
}

function revetment({orb,random},edge,map){
 const granite=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.135,vertexColors:true,color:new T.Color(3.65,6.2,8.35),roughness:1})
 const shades=[0xb2aba1,0x837f78,0x8d6350,0x726962,0xae9480,0x86685c]
 for(let i=0;i<edge.length;i++){
  const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length]
  if(hypot(x-raspberry.x,z-raspberry.z)>135)continue
  const n=Math.ceil(hypot(u-x,v-z)/1.34),h=atan2(v-z,u-x)
  for(let j=0;j<n;j++)for(let row=-1;row<=4;row++){
   const f=(j+random())/n,side=row*1.36+random()*.84
   const a=x+(u-x)*f+side*sin(h),b=z+(v-z)*f-side*cos(h)
   const [t,r]=along(a,b)
   if(hypot(a-raspberry.x,b-raspberry.z)>79||t<10&&r>-4&&r<12)continue
   const size=.47+random()*.88,m=shades[Math.floor(random()*shades.length)]
   const y=(row<0?.42:bluff(a,b))-.26*random()
   const rock=orb(m,a-raspberry.x,y,b-raspberry.z,size*1.4,size*.88,size*1.17)
   rock.material=granite
   rock.rotation.set(random()*.55,random()*PI,random()*.55)
  }
 }
}

function yard({box,bar,post,bush,orb,random}){
 // Flagstaff with stays, the separate beacon mast and the keeper's garden.
 const metal=0x393c39,wood=0xab8858
 for(const [x,z,h] of [[20,20,11.2],[-4.6,26.7,8.47]]){
  post(0xe1d5b5,x,top+.12,z,.564,.25)
  post(0xe8ede9,x,top+h/2,z,.129,h,.076)
  if(x<0){
   post(metal,x,top+h,z,.45,.137)
   post(0xfff1c3,x,top+h+.235,z,.235,.334)
   post(metal,x,top+h+.435,z,.294,.133,.043)
  }else{
   orb(0xbd8d49,x,top+h,z,.173,.173,.173,1)
   for(const s of [-1,1])bar(metal,[x,top+3,z],[x+s,top,z+1.63],.019)
  }
 }
 for(const path of walks)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i]
  const n=Math.ceil(hypot(u-x,v-z)/1.51),h=atan2(u-x,v-z)
  for(let j=0;j<n;j++){
   const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
   box(j%2?0xc2b69d:0xcac3a9,a-raspberry.x,top-.018,b-raspberry.z,1.21,.082,hypot(u-x,v-z)/n-.029,h)
  }
 }
 for(const [u,v] of [[-5.73,-5.4],[-2.1,-9.4],[5.5,9.1],[12.4,4.12],[24,-17],[-6.7,-.58]]){
  const color=random()<.5?0xdd3c4d:0xffce67
  for(let i=-2;i<=2;i++)bush(u+.74*i,top+.197,v-i*.34,.56,0x52752e,color)
 }
 for(let i=0;i<5;i++){
  const x=19.3+i*1.35
  box(0x583f27,x,top+.044,10.5,1.04,.115,11.76)
  for(let k=0;k<26;k++)orb(i%2?0x809130:0x4a7321,x,top+.19+random()*.16,5.04+k*.435,.42,.34,.31)
 }
 for(const [x,z] of [[18.4,4.32],[18.4,16.58],[25.63,4.32],[25.63,16.58]])post(wood,x,top+.414,z,.068,.864)
 for(const x of [18.4,25.63])for(const h of [.38,.734])box(wood,x,top+h,10.45,.064,.11,12.28)
}

export function grounds(scene,materials,random,edge,map){
 const p=building(scene,{...raspberry,name:'Keeper’s garden and bluff',y:0,yaw:0},bluff,materials,random)
 revetment(p,edge,map)
 yard(p)
 p.end()
}
