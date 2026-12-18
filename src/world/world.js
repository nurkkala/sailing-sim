import {sound} from '../places/sounder.js'
import {bottomGrid} from './clarity.js'
import {season} from './season.js'
import {wakeTrail} from './wake.js'
import {shore,addShore,hardwoods,leaves} from './shoreline.js'
import {addSkyline} from './skyline.js'
import {inland,lakeId,small,vessel,vesselId} from '../places/voyage.js'
import {land,lights,segments,distanceTo,onLand} from '../places/geography.js'
import {addHarbor} from '../places/harbor.js'
import {wooded} from '../places/bayfield.js'
import * as T from 'three'
import {Water} from 'three/addons/objects/Water.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const {sin,cos,PI,abs}=Math, rad=PI/180
export const scene=new T.Scene(), cam=new T.PerspectiveCamera(49,1,.15,19000)
export const vec=(...a)=>new T.Vector3(...a)
export function mesh(parent,geo,mat,x=0,y=0,z=0){
 let o=new T.Mesh(geo,mat.isMaterial?mat:new T.MeshPhongMaterial({color:mat,side:T.DoubleSide}))
 parent.add(o);o.position.set(x,y,z);return o
}
export const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
export const cyl=(p,m,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,20),m,x,y,z)
export function rod(p,m,a,b,r=.014){
 let d=vec(...b).sub(vec(...a)),c=vec(...a).addScaledVector(d,.5)
 let o=cyl(p,m,...c,r,d.length());o.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return o
}
export function surface(parent,n,k,func,mat){
 const g=new T.PlaneGeometry(1,1,n,k),pos=g.attributes.position,uv=g.attributes.uv,col=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  let t=j*(n+1)+i,[x,y,z,u=i/n,v=j/k,c=1]=func(i/n,j/k,i,j)
  pos.setXYZ(t,x,y,z);uv.setXY(t,u,v);col.push(c,c,c)
 }
 g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return mesh(parent,g,mat)
}
export function canvasMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
let seed=3617
export function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let loader=new T.TextureLoader()
function tex(path,color=true){
 const m=loader.load(window.sailingAssets?.[path] ?? import.meta.env.BASE_URL+path);if(color)m.colorSpace=T.SRGBColorSpace
 m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
import {valueNoise} from './weather.js'
const noiseData=new Uint8Array(65536)
for(let j=0;j<256;j++)for(let i=0;i<256;i++)noiseData[i+j*256]=128+127*valueNoise(i,j)
const noiseMap=new T.DataTexture(noiseData,256,256,T.RedFormat)
noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping
noiseMap.magFilter=noiseMap.minFilter=T.LinearFilter;noiseMap.needsUpdate=true
const cells=new Uint8Array(128*128)
const clouds=new T.DataTexture(cells,128,128,T.RedFormat)
clouds.magFilter=clouds.minFilter=T.LinearFilter;clouds.needsUpdate=true
const atmo={
 field:{value:clouds},randomMap:{value:noiseMap},flow:{value:new T.Vector2()},sunVec:{value:vec()},moonVec:{value:vec()},
 light:{value:1},dim:{value:0},cover:{value:0},mist:{value:0},flash:{value:0},starTime:{value:0}
}
const sky=tex('sky.webp')
sky.mapping=T.EquirectangularReflectionMapping
const dome=mesh(scene,new T.SphereGeometry(17300,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{...atmo,sky:{value:sky}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 dir;uniform sampler2D sky;
 uniform sampler2D field,randomMap;
 uniform vec2 flow;
 uniform vec3 sunVec,moonVec;
 uniform float light,dim,cover,mist,flash,starTime;
 float f(vec2 p){return texture2D(randomMap,p/256.).r;}
 float cloud(vec2 p){return .49*f(p)+.25*f(p*2.13)+.14*f(p*4.28)+.08*f(p*9.31)+.04*f(p*18.37);}
 vec3 atmosphere(vec3 d,vec3 c){
  vec2 ray=d.xz*(1200./sqrt(.009+pow(max(d.y,0.),2.)));
  float horizon=smoothstep(.014,.165,d.y);
  float echo=texture2D(field,.5+ray/26000.).r*horizon;
  vec2 p=(ray+flow)/1260.;
  float n=cloud(p),sunlight=clamp(dot(sunVec,d),0.,1.);
  float layer=smoothstep(.64,.84,n+.48*cover+.38*echo);
  float rim=clamp(.47+4.*(n-cloud(p-.24*sunVec.xz)),0.,1.);
  float sunset=smoothstep(-.17,.025,sunVec.y)*(1.-smoothstep(.025,.31,sunVec.y));
  vec3 amber=vec3(1.,.34,.087);
  vec3 skyColor=mix(vec3(.004,.009,.027),mix(c,vec3(.025,.2,.45),.48*(1.-cover)),light);
  skyColor=mix(skyColor,amber,sunset*pow(sunlight,4.)*.85);
  skyColor+=sunset*vec3(.38,.055,.025)*exp(-abs(d.y)*6.);
  vec2 star=vec2(atan(d.x,d.z)+starTime,asin(d.y))*360.;
  float hash=texture2D(randomMap,(floor(star)+.5)/256.).r;
  skyColor+=step(.988,hash)*(1.-smoothstep(.04,.42,length(fract(star)-.5)))*(1.-light)*.66;
  vec3 daylight=mix(amber,vec3(1.,.92,.78),smoothstep(.02,.32,sunVec.y));
  skyColor+=daylight*(.35*pow(sunlight,24.)+3.*pow(sunlight,750.)+3.*(1.-smoothstep(.0043,.0054,length(d-sunVec))))*smoothstep(-.055,.01,sunVec.y);
  vec3 disk=(d-moonVec)/.00465;
  float moonDist=length(disk);
  vec3 normal=disk-moonVec*sqrt(max(0.,1.-moonDist*moonDist));
  float phase=smoothstep(-.025,.025,dot(normal,sunVec));
  skyColor+=vec3(.85,.9,1.)*(phase+.03)*(1.-smoothstep(.9,1.15,moonDist));
  skyColor+=vec3(.08,.105,.15)*pow(max(0.,dot(d,moonVec)),2100.)*(1.-light)*(1.-dot(sunVec,moonVec));
  vec3 vapor=mix(vec3(.16,.215,.285),vec3(.98,.99,1.),rim);
  vapor*=mix(vec3(1.),amber,sunset*.48)*(.024+light)*max(.085,1.-dim*.8-echo*.63);
  vec3 result=mix(skyColor,vapor,clamp(layer+.35*dim,0.,1.)*horizon);
  vec3 haze=vec3(.55,.66,.78)*(.024+light)*(1.-.76*dim);
  result=mix(result,haze,clamp(mist*.88+exp(-abs(d.y)*15.)*.74+.45*echo*exp(-d.y*5.),0.,1.));
  return result+vec3(.65,.75,1.)*flash;
 }

 void main(){
 vec3 d=normalize(dir);
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.81,asin(clamp(abs(d.y)*1.38,0.,1.))*.31831+.5);
 vec2 gradX=dFdx(uv),gradY=dFdy(uv);
 gradX.x-=round(gradX.x);gradY.x-=round(gradY.x);
 vec3 c=textureGrad(sky,uv,gradX,gradY).rgb; c=mix(c,vec3(.022,.19,.42),smoothstep(.035,.64,d.y)*.87);
 float k=smoothstep(.0,.36,d.y);
 c=pow(c,vec3(1.26,1.04,.91))*vec3(1.02,1.25,1.46);
 c=mix(c,vec3(.58,.76,.94),.33*(1.-k));
 gl_FragColor=vec4(atmosphere(d,c),1.);
 #include <colorspace_fragment>
 }`
}))
dome.frustumCulled=false;dome.renderOrder=4
scene.backgroundIntensity=1.32
scene.fog=new T.FogExp2(0xacc9e1,.000157)
const ambient=new T.HemisphereLight(0xf2f8ff,0xa3b7cf,1.5);scene.add(ambient)
let sun=new T.DirectionalLight(0xffeed4,2.12);sun.position.set(80,70,22);scene.add(sun)
let seaGeo=new T.PlaneGeometry(2,2,190,190)
let pos=seaGeo.attributes.position
for(let i=0;i<pos.count;i++)for(let k=0;k<2;k++){
 let t=pos.getComponent(i,k)
 pos.setComponent(i,k,t*54+Math.pow(t,9)*13000)
}
export const sea=new Water(seaGeo,{waterNormals:tex("water.jpg",false),textureWidth:640,textureHeight:384,sunDirection:vec(.14,.42,-.89).normalize(),sunColor:0xfff8e2,waterColor:0x05688a,distortionScale:2.5,fog:true})
sea.rotation.x=-PI/2;sea.frustumCulled=false;scene.add(sea)
const sm=sea.material,u=sm.uniforms
u.rough={value:1};u.gray={value:0};u.daylight={value:1};u.size.value=13.1;u.boat={value:vec()};u.speed={value:1}
const bed=bottomGrid(lakeId,sound)
const transmission=new T.DataTexture(bed.data,bed.size,bed.size,T.RedFormat)
transmission.minFilter=transmission.magFilter=T.LinearFilter
u.bottomMap={value:transmission}
u.bottomArea={value:vec()}
const trail=wakeTrail(scene,vessel.size)
const trains=[new T.Vector4(),new T.Vector4(),new T.Vector4()]
u.trains={value:trains}
sm.vertexShader='uniform vec4 trains[3];uniform vec3 origin;\n'+sm.vertexShader.replace('mirrorCoord = modelMatrix',`
 vec3 p=position;
 vec2 q=(modelMatrix*vec4(p,1.)).xz-origin.xz;
 for(int i=0;i<3;i++)p.z+=trains[i].w*sin(dot(q,trains[i].xy)+trains[i].z);
 mirrorCoord = modelMatrix`).replaceAll('vec4( position,','vec4( p,')
u.origin={value:vec()}
let lastTime
function level(x,z){
 let y=0
 for(const w of trains)y+=w.w*sin((x-u.origin.value.x)*w.x+(z-u.origin.value.z)*w.y+w.z)
 return y
}
// Keep phase continuous as direction changes, using boat-relative coordinates
// for precision far from the chart origin. The hull samples the same waves.
// length is the dominant wavelength in metres and response how far this hull follows the water's slope, 0 to 1.
// The water redraws its mirror image of the scene before each frame. Low quality does that every few frames instead.
const mirror=sea.onBeforeRender
let mirrorEvery=1,mirrorFrame=0
sea.onBeforeRender=function(...a){if(mirrorFrame++%mirrorEvery===0)mirror.apply(this,a)}
export function reflectEvery(frames){mirrorEvery=Math.max(1,frames)}
export function seaMotion(t,x,z,h,from,height,length=9.8,response=1){
 const dt=lastTime==null?0:Math.max(0,t-lastTime)
 lastTime=t
 const dx=x-u.origin.value.x,dz=z-u.origin.value.z
 u.origin.value.set(x,0,z)
 const amp=Math.min(small?.29:1.2,height)*.55
 for(let i=0;i<3;i++){
  // The main train has the sea's own wavelength. Two shorter ones ride on it, as before.
  const w=trains[i],d=from*rad+[0,.42,-.63][i],k=2*PI/length*[1,1.86,3.28][i]
  w.set(-sin(d)*k,cos(d)*k,(w.z+dx*w.x+dz*w.y-dt*Math.sqrt(9.81*k))%(2*PI),amp*[.62,.25,.13][i])
 }
 const slope=(u,v,r)=>Math.atan2(level(x+u*r,z+v*r)-level(x-u*r,z-v*r),2*r)
 return {y:level(x,z),pitch:response*slope(sin(h),-cos(h),4*vessel.size),roll:response*slope(cos(h),sin(h),1.6*vessel.size)}
}
// Ripple, glint and aerated water around the moving hull.
sm.fragmentShader='uniform sampler2D bottomMap;uniform vec3 bottomArea;uniform float rough,gray,daylight;uniform vec3 boat;uniform float speed;\n'+sm.fragmentShader.replace('1.5, 1.0, 1.5','1.37+rough*.15, 1.0, 1.37+rough*.15').replace('100.0, 2.0, 0.5','380.0, 33.0, 0.05').replace('vec3 outgoingLight = albedo;',`
vec2 d=worldPosition.xz-boat.xy;
vec2 q=vec2(dot(d,vec2(cos(boat.z),sin(boat.z))),dot(d,vec2(-sin(boat.z),cos(boat.z))));
float f=noise.x+noise.y;
// Keep the water plane out of the recessed dinghy cockpit.
${!small||vesselId==='hobie'?'':vesselId==='sloop'?'if(abs(q.x)<.50 && q.y>-.60 && q.y<1.56)discard;':'if(abs(q.x)<.36 && q.y>-.12 && q.y<1.15)discard;'}
q/=${vessel.size.toFixed(3)};
if(speed<0.)q.y=-q.y;
q.x+=sin(q.y*.7+time)*.12;
float spray=texture2D(normalSampler,worldPosition.xz*.48+time*.03).g;
float x=abs(q.x+.25*f),z=q.y+5.;
float wake=smoothstep(0.,3.,z)*exp(-abs(x-1.1-z*.17)*3./(1.+max(0.,z)*.07))*exp(-max(z,0.)*.045);
wake+=smoothstep(8.,11.,z)*exp(-abs(x-1.3)*1.1)*exp(-abs(z-11.)*.09);
wake*=(1.-smoothstep(6.,12.,z))*(.74+.36*min(rough,1.6));
float foam=texture2D(normalSampler,q*.048+vec2(0.,-time*.21)).x;
float bubbles=smoothstep(.24,.76,foam+f*.78+texture2D(normalSampler,q*.28).x-.5);
wake*=.6+smoothstep(.25,.75,texture2D(normalSampler,q*.39).x);
albedo*=vec3(.33,.49,.61);
albedo+=specularLight*.24;
albedo+=vec3(.01,.04,.049)*max(0.,f);
albedo+=vec3(.001,.024,.059)*(1.-reflectance);
// Attenuate the sandy lake bed under deeper water and at grazing angles.
vec2 bedUV=(worldPosition.xz-bottomArea.xy)/bottomArea.z;
float through=texture2D(bottomMap,bedUV+.5).r*(1.-smoothstep(.33,.48,length(bedUV)));
float sand=texture2D(normalSampler,worldPosition.xz*.027+noise.xy*.009).r;
vec3 floorLight=mix(vec3(.08,.33,.24),vec3(.48,.43,.22),sand);
albedo=mix(albedo,floorLight,through*(1.-reflectance)*.86);
albedo*=.35+.65*smoothstep(1.4,3.,length(q*vec2(1.,.39)));
albedo+=vec3(.68,.89,1.)*abs(speed)*(.16*sqrt(wake)+1.96*wake*bubbles*smoothstep(.22,.62,spray));
albedo+=vec3(.46,.58,.6)*smoothstep(.44,.91,f)*smoothstep(1.1,3.4,rough);
albedo=mix(albedo,vec3(.69,.85,.97)*dot(albedo,vec3(.22,.62,.16)),gray*.73);
vec3 outgoingLight = albedo*(.14+.86*daylight);`)
export function water(t,x,z,a,v,reduced,reset){
 const area=bed.update(x,z)
 if(area){
  u.bottomArea.value.set(...area)
  transmission.needsUpdate=true
 }
 trail(t,x,z,a,v,u.rough.value,level,reduced,reset)
 sea.position.set(cam.position.x,0,cam.position.z)
 u.time.value=t;u.boat.value.set(x,z,a);u.speed.value=Math.sign(v)*Math.min(1,abs(v)/(small?5:6))
}
let stone=tex('stone.webp'),rock=new T.MeshLambertMaterial({map:stone,color:new T.Color(2.65,1.94,1.51),side:T.DoubleSide,vertexColors:true})
let detail=tex('detail.webp')
rock.onBeforeCompile=shader=>{
 shader.uniforms.detail={value:detail}
 shader.fragmentShader='uniform sampler2D detail;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 uv=vMapUv;
 vec3 grit=texture2D(detail,uv*vec2(.58,1.32)).rgb;
 float s=uv.y+.016*cos(uv.x*2.4)+.04*grit.r;
 float layer=texture2D(map,vec2(uv.x*.11,s*3.)).r;
 float cracks=smoothstep(.0,.12,abs(fract(s*4.)-.55));
 diffuseColor.rgb*=clamp(pow(grit.r*4.8,1.38)*(.32+4.8*layer)*(.57+.52*cracks),.17,2.5);
 `)
}
let woods=tex("pine.webp"),treeMat=new T.MeshBasicMaterial({map:woods,transparent:false,alphaTest:.37,side:T.DoubleSide,vertexColors:true})
// Lower detail terrain spans the entire chart. Nearby segments get relief and trees.
let soil=new T.MeshLambertMaterial({map:detail,color:0x648750,side:T.DoubleSide})
if(shore)addShore(scene,treeMat)
if(!inland)addHarbor(scene,treeMat)
for(const {verts,faces,edge,surround} of land){
 if(!shore||!surround){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([x,z,y])=>[x,y,z]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(([x,z])=>[x/85,z/85]),2))
  g.setIndex(faces);g.computeVertexNormals();mesh(scene,g,soil)
 }
 surface(scene,edge.length,1,(s,t,i)=>{
  const [x,z,h]=edge[i%edge.length]
  return [x,t?h:-3,z,i*.4,t,t?.8:.22]
 },inland?soil:rock)
}
let treeSeed=103
const broadleaf=hardwoods(()=>((treeSeed=(Math.imul(treeSeed,1664525)+1013904223)>>>0)/4294967296))
const near=new Map(),rocks=new T.MeshLambertMaterial({map:stone,color:0xaf9890})
function landscape(segment){
 let {x,z,h,H,dx,dz,len,distance,name}=segment
 let group=new T.Group(),nx=-dz/len,nz=dx/len
 // The rings are counterclockwise in geographic space. (nx,nz) points offshore.
 const caveCoast=name==='Devils'&&z<400
 const count=Math.ceil(len/(caveCoast?1.3:4))
 let random=Math.round(x*781+z*83)
 function rand(){random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296}
 surface(group,count,caveCoast?26:7,(s,t)=>{
  let d=s*len+distance,top=h+(H-h)*s+.34*sin((x+dx*s)*.37+(z+dz*s)*.29)
  let y=-2+(top+2)*t,arch=Math.max(0,sin(d*.132+1.35*sin(d*.067)+.43*sin(d*.34))-.24)
  let cave=caveCoast?Math.min(1,Math.max(0,(arch*9-y*y/6)*.51)):0
  let off=(inland?.34:1)*(1-t**12)*(1.35+.23*sin(y*3.1+.65*sin(d*.13))+.44*sin(y*1.3)+.36*sin(d*.76)+rand()*.48+1.55*cave)
  return [x+dx*s+nx*off,y,z+dz*s+nz*off,d/10,y/5,.97*(1-cave*.99)*(.7+rand()*.45)*(y<.8?.34:y<1.6?.72:1)]
 },inland?soil:rock)
 let vertices=[],uv=[],colors=[],idx=[],hard=[]
 const cuts=[0,382,690,1060,1460,1774]
 const density=lakeId==='portage'?(Math.abs(x)<1700?.035:.28):shore&&name!=='Island'?0:.84
 for(let j=0;j<len*density;j++){
  let s=rand(),dist=rand()**1.5*66+1
  let X=x+dx*s-nx*dist,Z=z+dz*s-nz*dist,Y=h+(H-h)*s-(inland?.72:2.1)
  if(lakeId==='portage'&&(!onLand(X,Z)||Math.abs(X-.154*Z)<22))continue
  if(inland&&name==='Island'&&dist>6)continue
  // Bayfield's waterfront is open and the town keeps only a few of the shore's trees.
  if(!inland&&!name){const keep=wooded(X,Z);if(keep<1&&((X*7.31+Z*3.17)%1+1)%1>=keep)continue}
  if(lights.some(([a,b])=>Math.hypot(a-X,b-Z)<25 || (name==="Devils" && Z<10 && Math.abs(X+1.22*Z)<31)))continue
  let size=(inland?9+rand()*17:8+rand()*13)*(name==='Long'?.53:1),kind=Math.floor(rand()*5),u0=(cuts[kind]+4)/1774,u1=(cuts[kind+1]-4)/1774,c=.19+rand()*.59
  const deciduous=kind<2
  if(deciduous){
   const species=Math.floor(s*3)
   u0=(species*256+4)/768
   u1=((species+1)*256-4)/768
  }
  let angle=Math.atan2(dz,dx)+rand()-.5
  for(let m=0;m<2;m++){
   let b=vertices.length/3
   for(let point of [0,1,2,3]){
    let p=point%2,v=point>>1,off=(p-.5)*size*(u1-u0)*2.4
    vertices.push(X+cos(angle)*off,Y+v*size,Z+sin(angle)*off)
    uv.push(p?u1:u0,v);colors.push(c*(v?.72:.22),c*(v?.86:.27),c*(v?.92:.4))
   }
   const indices=deciduous?hard:idx
   indices.push(b,b+1,b+2,b+1,b+3,b+2);angle+=PI/2
  }
 }
 let g=new T.BufferGeometry()
 for(let [k,arr,size] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(arr,size))
 g.setIndex(idx.concat(hard))
 if(idx.length)g.addGroup(0,idx.length,0)
 if(hard.length)g.addGroup(idx.length,hard.length,1)
 group.add(new T.Mesh(g,[treeMat,broadleaf]))
 let debris=[]
 for(let j=0;j<len*.22;j++){
  let s=rand(),r=rand()*(inland?.6:4),b=(rand()**3*2.1+.32)*(inland?.18:1)
  debris.push(new T.DodecahedronGeometry(b,0).scale(1.4,.53,1).rotateY(rand()*PI).translate(x+dx*s+nx*r,-.1,z+dz*s+nz*r))
 }
 mesh(group,mergeGeometries(debris),rocks)
 scene.add(group);near.set(segment,group)
}
let lastX=Infinity,lastZ=Infinity
export function updateLand(x,z){
 if(Math.hypot(lastX-x,lastZ-z)<90)return
 lastX=x;lastZ=z
 for(const seg of segments){
  const distance=distanceTo(seg,x,z),group=near.get(seg)
  if(distance<1650&&!group)landscape(seg)
  if(distance>2000&&group){
   scene.remove(group);group.children.forEach(m=>m.geometry.dispose());near.delete(seg)
  }
 }
}
const tower=new T.Group();if(!inland)scene.add(tower);tower.position.set(0,10,0)
let white=0xfbf3df,red=0x9e2616,dark=0x15232c
cyl(tower,white,0,9,0,1.7,21,3.2)
cyl(tower,dark,0,19,0,2.7,.5,2)
cyl(tower,dark,0,19.5,0,2.8,.2)
cyl(tower,dark,0,21.2,0,1.53,3.5)
cyl(tower,red,0,23.5,0,.14,1.6,2.1)
cyl(tower,dark,0,24.8,0,.12,2)
for(let i=0;i<16;i++){
 let a=i*PI/8
 cyl(tower,dark,2.65*sin(a),20.1,2.65*cos(a),.05,1.2)
 rod(tower,dark,[2.65*sin(a),20.7,2.65*cos(a)],[2.65*sin(a+.393),20.7,2.65*cos(a+.393)],.07)
}
for(let i=0;i<4;i++){
 const p=new T.Group();tower.add(p);p.rotation.y=i*PI/2
 for(let y of [6,12,16])box(p,dark,0,y,3.14-y*.075,.77,1.28,.19)
 box(p,new T.MeshBasicMaterial({color:0xffedaf}),0,21.7,1.48,.65,.8,.25)
}
box(tower,white,10,3,0,13,8,8)
for(let i of [-1,1])box(tower,red,10,8,i*2.3,14,.5,5.6).rotation.x=i*.51
for(let i=5;i<=15;i+=3)box(tower,dark,i,5,4.05,1,1.75,.13)

for(const [x,z,h] of lights){
 if(!x&&!z)continue
 const light=tower.clone();light.position.set(x,h,z)
 light.scale.setScalar(x===-5829?.56:.88);scene.add(light)
}
// Gulls wheel above the channel, gliding between short bursts of wingbeats.
const gulls=[]
for(let i=0;i<6;i++){
 const bird=new T.Group();scene.add(bird)
 for(let side of [-1,1]){
 surface(bird,6,1,(s,v)=>[s*side*1.07,.26*sin(s*PI)-s*.12,(v-.5)*.29*(1-s)+.3*s*s],new T.MeshBasicMaterial({color:0x304150,side:T.DoubleSide}))
 }
 gulls.push(bird)
}
export function soar(t){
 gulls.forEach((bird,i)=>{
 let a=t*.095+i*.29
 bird.position.set(80+sin(a)*38,25+i*1.42+3*cos(a*2+i),-213+cos(a)*20-i*6)
 bird.rotation.y=.64*cos(a);bird.rotation.z=.18*sin(a*2+i)
 bird.children.forEach((wing,k)=>wing.rotation.z=(2*k-1)*(.17+Math.max(0,sin(2*t+i))*.42*sin(11*t+i)))
 })
}
// Camera-relative precipitation volume. The local wind drives streaks.
const particleCount=5200,particles=new T.BufferGeometry(),posRain=[],tails=[]
for(let i=0;i<particleCount;i++){
 let a=[Math.random(),Math.random(),Math.random()]
 posRain.push(...a,...a);tails.push(0,1)
}
particles.setAttribute('position',new T.Float32BufferAttribute(posRain,3))
particles.setAttribute('tail',new T.Float32BufferAttribute(tails,1))
let drops=new T.LineSegments(particles,new T.ShaderMaterial({
 uniforms:{shelter:{value:0},rainTime:{value:0},travel:{value:vec()},fall:{value:vec()},snow:{value:0},alpha:{value:0}},
 transparent:true,depthWrite:false,
 vertexShader:`uniform float rainTime,snow,shelter;
 uniform vec3 fall,travel;attribute float tail;varying float opacity;
 void main(){
 vec3 p=mod(position*34.+travel,34.)-17.;
 p+=tail*fall*mix(.033,.014,snow);
 p.x+=snow*.31*sin(1.7*rainTime+position.y*50.);
 opacity=(.15+.85*tail)*smoothstep(.6+shelter,2.+shelter,length(p))*(1.-smoothstep(11.,17.,length(p)));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform float alpha;varying float opacity;
 void main(){gl_FragColor=vec4(.78,.87,.99,opacity*alpha);}`
}))
drops.frustumCulled=false;scene.add(drops)
let lastField=-Infinity,lastWeather
let lastHour
export function environment(wx,sky,t,x,z,time,below=false){
 const hour=Math.floor(time/3600000)
 if(hour!==lastHour){
  const {spring,fall,bare}=season(time,lakeId)
  leaves.value.set(spring,fall,bare)
  lastHour=hour
 }
 const {day,sun:solar,moon}=sky
 const {wet,dark,cover,flash}=wx
 if(lastWeather!==wx||wx.time-lastField>3){
  const field=wx.frame()
  for(let j=0;j<128;j++)for(let i=0;i<128;i++)
   cells[j*128+i]=Math.round(field(x+(i-63.5)*203.125,z+(j-63.5)*203.125)*4.55)
  clouds.needsUpdate=true;lastField=wx.time;lastWeather=wx
 }
 const haze=Math.min(1,.48/wx.visibility)
 atmo.flow.value.set(x-wx.driftX,z-wx.driftZ)
 atmo.sunVec.value.fromArray(solar.vector);atmo.moonVec.value.fromArray(moon.vector)
 atmo.starTime.value=sky.sidereal%(PI*2)
 for(let [k,v] of Object.entries({light:day,dim:dark,cover,mist:haze,flash}))atmo[k].value=v
 const gloom=(1-.77*dark)*(.035+day)+flash
 scene.fog.color.setRGB(.55*gloom,.66*gloom,.78*gloom)
 scene.fog.density=1.9/(wx.visibility*1852)
 sun.position.copy(atmo.sunVec.value).multiplyScalar(110)
 sun.color.setRGB(1,.6+.33*day,.3+.53*day)
 sun.intensity=2.2*day*Math.max(0,1-dark*1.38-haze*.6)
 ambient.intensity=.1+1.56*gloom+flash
 const bright=Math.max(.055,Math.min(1,gloom*1.16))
 treeMat.color.setScalar(bright)
 u.sunDirection.value.copy(atmo.sunVec.value)
 u.sunColor.value.setScalar(sun.intensity*.45)
 u.rough.value=Math.min(small?.88:3.4,wx.local.waves/(inland?.28:.32))
 u.gray.value=Math.min(1,dark+.65*(1-day))
 u.daylight.value=Math.max(.08,gloom)
 const speed=wx.local.wind*.5144,angle=wx.local.direction*rad
 const rain=drops.material.uniforms
 rain.shelter.value=below?3:0
 drops.position.copy(cam.position)
 drops.visible=wx.mm>.01
 particles.setDrawRange(0,2*Math.floor((.12+.88*wet)*particleCount))
 const elapsed=Math.max(0,t-rain.rainTime.value)
 rain.rainTime.value=t;rain.snow.value=wx.snow?1:0
 rain.fall.value.set(-sin(angle)*speed*.56,wx.snow?-1.6:-9,cos(angle)*speed*.56)
 rain.travel.value.addScaledVector(rain.fall.value,elapsed)
 for(const axis of ['x','y','z'])rain.travel.value[axis]%=34
 rain.alpha.value=(wx.snow?.95:.28+.4*wet)*(.4+.6*day)
 return bright
}

if(lakeId==='harriet'){
  addSkyline(scene)
  const [x,z,y]=shore.bandshell
  const pavilion=new T.Group()
  scene.add(pavilion);pavilion.position.set(x,y,z);pavilion.rotation.y=.46
  // Lake Harriet's lakeside bandshell, with a central spire and two wings.
  box(pavilion,0xa6bfd0,0,4,0,29,8,12)
  box(pavilion,0x142935,0,3.8,6.1,16,7.5,.4)
  for(const x of [-12,0,12]){
   const size=x?4.6:10,base=x?7:10
   cyl(pavilion,0xb4c6c9,x,base*.5,0,size*.88,base)
   mesh(pavilion,new T.ConeGeometry(size,base*1.21,8),0x335576,x,base*1.6,0)
   cyl(pavilion,0xede1b0,x,base*2.24,0,.09,3)
   for(let j=0;j<8;j++)cyl(pavilion,0xfff5dc,x+size*.93*sin(j*PI/4),base*.48,size*.93*cos(j*PI/4),.23,base)
  }
  box(pavilion,0x645949,0,-1,0,29,2,12)
}
