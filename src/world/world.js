import {sound} from '../places/sounder.js'
import {bottomGrid} from './clarity.js'
import {season} from './season.js'
import {airlight,sunlight,airShader} from './air.js'
import {seaColor,mirrorTrains,waterVertex,waterFragment,rippleCount,ripples,slopeVariance} from './waves.js'
import {wakeTrail} from './wake.js'
import {shore,addShore,hardwoods,leaves} from './shoreline.js'
import {addSkyline} from './skyline.js'
import {inland,lakeId,small,vessel,vesselId} from '../places/voyage.js'
import {land,lights,segments,distanceTo,onLand} from '../places/geography.js'
import {addHarbor} from '../places/harbor.js'
import {wooded} from '../places/bayfield.js'
import {raspberry,treeScale,grade,bluff} from '../places/raspberry.js'
import * as T from 'three'
import {Water} from 'three/addons/objects/Water.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const {sin,cos,PI,abs}=Math, rad=PI/180
// Haze is light too, so it joins the scene before the film curve and not after it.
// three.js passes the fog colour ready for the screen when it draws there, so it is taken back to light first.
T.ShaderChunk.tonemapping_fragment=`#ifdef USE_FOG
 {
  vec3 air=linearToOutputTexel(vec4(.5)).r>.6?sRGBTransferEOTF(vec4(fogColor,1.)).rgb:fogColor;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,air,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));
 }
#endif
`+T.ShaderChunk.tonemapping_fragment
T.ShaderChunk.fog_fragment=''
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
 field:{value:clouds},randomMap:{value:noiseMap},flow:{value:new T.Vector2()},sunVec:{value:vec(0,1,0)},sunTint:{value:vec(1,1,1)},moonVec:{value:vec()},
 light:{value:1},dim:{value:0},cover:{value:0},mist:{value:0},flash:{value:0},starTime:{value:0},
 // Layers of cloud detail, and whether the sun's way through them is followed.
 octaves:{value:7},steps:{value:3}
}
const dome=mesh(scene,new T.SphereGeometry(17300,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:atmo,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform sampler2D field,randomMap;
 uniform vec2 flow;
 uniform vec3 sunVec,moonVec,sunTint;
 uniform float light,dim,cover,mist,flash,starTime;
 uniform int octaves,steps;
 ${airShader}
 float f(vec2 p){return texture2D(randomMap,p/256.).r;}
 // Each octave is turned a little so the noise grid never lines up with itself.
 const mat2 turn=mat2(1.62,1.21,-1.21,1.62);
 float billow(vec2 p){float a=.5,n=0.;for(int i=0;i<3;i++){n+=a*f(p);p=turn*p;a*=.5;}return n/.875;}
 float cloud(vec2 p){
  p+=1.9*vec2(f(p*.55+31.),f(p*.55+97.));
  float a=.5,n=0.;
  for(int i=0;i<octaves;i++){n+=a*f(p);p=turn*p;a*=.5;}
  return n+a*.5;
 }
 vec3 atmosphere(vec3 d){
  vec2 ray=d.xz*(1200./sqrt(.009+pow(max(d.y,0.),2.)));
  float horizon=smoothstep(.006,.1,d.y);
  float echo=texture2D(field,.5+ray/26000.).r*horizon;
  float glow=clamp(dot(sunVec,d),0.,1.);
  vec3 up=vec3(d.x,max(d.y,.0),d.z);
  vec3 result=airlight(up,sunVec,mist,light);
  result+=vec3(.0026,.0048,.0105);
  // Stars, only once the sky is truly dark.
  float dark=pow(1.-light,6.);
  if(dark>.001){
  vec2 star=vec2(atan(d.x,d.z)+starTime,asin(d.y))*360.;
  float hash=texture2D(randomMap,(floor(star)+.5)/256.).r;
  result+=pow(smoothstep(.982,1.,hash),2.)*1.3*(1.-smoothstep(.04,.42,length(fract(star)-.5)))*dark*.66;
  }
  float clear=1.-.85*mist;
  result+=sunTint*smoothstep(-.02,.01,sunVec.y)*clear*(9.*smoothstep(.0062,.0046,length(d-sunVec))+.5*pow(glow,1800.));
  vec3 disk=(d-moonVec)/.00465;
  float moonDist=length(disk);
  vec3 normal=disk-moonVec*sqrt(max(0.,1.-moonDist*moonDist));
  float phase=smoothstep(-.025,.025,dot(normal,sunVec));
  result+=vec3(.85,.9,1.)*(phase*mix(1.,.35,light)+.03*dark)*(1.-smoothstep(.9,1.15,moonDist));
  result+=vec3(.08,.105,.15)*pow(max(0.,dot(d,moonVec)),2100.)*(1.-light)*(1.-dot(sunVec,moonVec));
  // Fair-weather heaps drifting under a thin high veil.
  // Gentler foreshortening than a flat sheet of cloud, since heaps stand up from their base.
  vec2 p=(d.xz*900./(max(d.y,0.)+.13)+flow)/1500.;
  float amount=.40*cover+.42*echo;
  float n=cloud(p),edge=.6-amount;
  float mass=smoothstep(edge,edge+.17,n);
  float veil=.2*(1.-dim)*smoothstep(.5,.9,billow((ray+flow*.4)*vec2(.0003,.00052)));
  // March a few steps toward the sun to find how much cloud stands in its way.
  vec2 toward=sunVec.xz/max(.35,sunVec.y+.2)*.13;
  float shade=max(0.,n-edge)*.9;
  if(mass>.01)for(int i=1;i<=steps;i++)shade+=max(0.,cloud(p+toward*float(i)*(3./float(steps)))-edge)*1.86/float(steps);
  float lit=exp(-shade*(steps>0?4.6:9.));
  float rim=pow(glow,9.)*(1.-mass*.75);
  vec3 above=airlight(vec3(0.,1.,0.),sunVec,mist,light)+airlight(normalize(vec3(-sunVec.x,.12,-sunVec.z)),sunVec,mist,light);
  vec3 vapor=sunTint*(lit*(.92+1.5*rim)+.05)*light+above*(.27+.25*lit)+vec3(.002,.003,.006);
  vapor*=max(.1,1.-dim*.72-echo*.6);
  float far=smoothstep(.0,.2,d.y);
  vapor=mix(result,vapor,.35+.65*far);
  result=mix(result,sunTint*light*(.6+rim)+above*.3,veil*horizon);
  result=mix(result,vapor,mass*horizon);
  // Under a storm the whole ceiling closes in.
  vec3 ceiling=vec3(.5,.555,.61)*(.012+light)*(1.-.74*dim)*mix(1.,.62+.8*n,far);
  result=mix(result,ceiling,smoothstep(.08,.5,dim));
  vec3 haze=vec3(.5,.555,.61)*(.012+light)*(1.-.74*dim);
  result=mix(result,haze,clamp(mist*.85*exp(-max(d.y,0.)*3.5)+.45*echo*exp(-d.y*5.),0.,1.));
  return result+vec3(.65,.75,1.)*flash;
 }
 void main(){
 gl_FragColor=vec4(atmosphere(normalize(dir)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}))
dome.frustumCulled=false;dome.renderOrder=4
scene.fog=new T.FogExp2(0xacc9e1,.000157)
const ambient=new T.HemisphereLight(0xf2f8ff,0xa3b7cf,1.5);scene.add(ambient)
export const sun=new T.DirectionalLight(0xffeed4,2.12);sun.position.set(80,70,22);scene.add(sun,sun.target)
// Keep the shadow camera tight around the rig until the viewer goes ashore.
const reach=9.6*vessel.size
Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:90})
sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.radius=2.4
export function shadowSize(size){
 sun.castShadow=size>0
 if(size>0&&sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null}
}
let seaGeo=new T.PlaneGeometry(2,2,190,190)
let pos=seaGeo.attributes.position
for(let i=0;i<pos.count;i++)for(let k=0;k<2;k++){
 let t=pos.getComponent(i,k)
 pos.setComponent(i,k,t*54+Math.pow(t,9)*13000)
}
export const sea=new Water(seaGeo,{waterNormals:tex("water.jpg",false),textureWidth:896,textureHeight:560,sunDirection:vec(.14,.42,-.89).normalize(),sunColor:0xfff8e2,waterColor:0x05688a,distortionScale:2.5,fog:true})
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
Object.assign(u,{trains:{value:trains},ripples:{value:ripples},anchor:{value:new T.Vector2()},spread:{value:.01},blow:{value:new T.Vector2(0,1)},gale:{value:0},
 deep:{value:new T.Color(...seaColor[lakeId])},skyLow:{value:vec()},skyHigh:{value:vec()},grain:{value:noiseMap},plain:{value:false},waves:{value:12}})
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
sea.onBeforeRender=function(...a){
 if(mirrorFrame++%mirrorEvery)return
 // Ripples hide the finer cloud, so the reflected sky is drawn more simply.
 const {octaves,steps}=atmo,full=[octaves.value,steps.value]
 octaves.value=4;steps.value=0
 mirror.apply(this,a)
 ;[octaves.value,steps.value]=full
}
// Plain water and sky for devices that need every millisecond.
// detail: 0 plain, 1 the usual look, 2 everything. It sets the layers of cloud, the ripples drawn and the size of the mirror.
export function sceneDetail(detail){
 atmo.octaves.value=[4,5,7][detail];atmo.steps.value=[0,1,3][detail]
 u.plain.value=detail<2;u.waves.value=[5,8,12][detail]
 const [w,h]=detail===2?[896,560]:[640,384],glass=u.mirrorSampler.value.renderTarget
 if(glass&&glass.width!==w)glass.setSize(w,h)
}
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
sm.vertexShader=waterVertex
sm.fragmentShader=waterFragment({size:vessel.size,cut:!small||vesselId==='hobie'?'':vesselId==='sloop'?'if(abs(q.x)<.50 && q.y>-.60 && q.y<1.56)discard;':'if(abs(q.x)<.36 && q.y>-.12 && q.y<1.15)discard;'})
export function water(t,x,z,a,v,reduced,reset){
 const area=bed.update(x,z)
 if(area){
  u.bottomArea.value.set(...area)
  transmission.needsUpdate=true
 }
 trail(t,x,z,a,v,u.rough.value,level,reduced,reset,u.daylight.value)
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
// Tree cards have no shape to shade, so light them by where the sun stands behind the viewer or behind the wood.
const canopy={toSun:{value:vec()},sunny:{value:new T.Color()},shady:{value:new T.Color()}}
function sunlit(material){
 const before=material.onBeforeCompile
 material.onBeforeCompile=(shader,r)=>{
  before?.call(material,shader,r)
  Object.assign(shader.uniforms,canopy)
  shader.vertexShader='varying vec3 stand;\n'+shader.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n stand=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;')
  shader.fragmentShader='varying vec3 stand;uniform vec3 toSun,sunny,shady;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 away=normalize(stand.xz),aim=toSun.xz/max(.001,length(toSun.xz));
  float front=.5-.5*dot(away,aim)*sqrt(max(0.,1.-toSun.y*toSun.y));
  // Bright needles catch the sun and dark gaps stay in shade.
  float leafy=smoothstep(.02,.3,dot(diffuseColor.rgb,vec3(.3,.59,.11)));
  float thin=pow(1.-front,4.)*.55;
  outgoingLight=diffuseColor.rgb*(shady*(.75+.5*leafy)+sunny*(front*(.35+.9*leafy)+thin));
  #include <opaque_fragment>`)
 }
}
let woods=tex("pine.webp"),treeMat=new T.MeshBasicMaterial({map:woods,transparent:false,alphaTest:.37,side:T.DoubleSide,vertexColors:true})
treeMat.color.setRGB(.8,.9,.86)
sunlit(treeMat)
// Lower detail terrain spans the entire chart. Nearby segments get relief and trees.
let soil=new T.MeshLambertMaterial({map:detail,color:0x648750,side:T.DoubleSide})
if(shore)addShore(scene,treeMat)
let treeSeed=103
const broadleaf=hardwoods(()=>((treeSeed=(Math.imul(treeSeed,1664525)+1013904223)>>>0)/4294967296))
sunlit(broadleaf)
if(!inland)addHarbor(scene,treeMat,broadleaf,stone)
for(const area of land){
 const {edge,surround,name}=area
 if(!shore||!surround){
  const {verts,faces}=name==='Raspberry'?grade(area.verts,area.faces):area
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([x,z,y])=>[x,y,z]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(([x,z])=>[x/85,z/85]),2))
  g.setIndex(faces);g.computeVertexNormals();mesh(scene,g,soil).receiveShadow=!inland&&!surround&&(!name||name==='Raspberry')
 }
 surface(scene,edge.length,1,(s,t,i)=>{
  const [x,z,h]=edge[i%edge.length]
  const rim=name==='Raspberry'?bluff(x,z,h):h
  return [x,t?rim:-3,z,i*.4,t,t?.8:.22]
 },inland?soil:rock)
}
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
  if(name==='Raspberry')top=bluff(x+dx*s,z+dz*s,top)-.16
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
  let size=(inland?9+rand()*17:8+rand()*13)*(name==='Long'?.53:1),kind=Math.floor(rand()*5),u0=(cuts[kind]+4)/1774,u1=(cuts[kind+1]-4)/1774,c=.62+rand()*.5
  if(name==='Raspberry'){
   size*=treeScale(X,Z)
   if(size<.6)continue
   Y=bluff(X,Z,Y)-.46
  }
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
    uv.push(p?u1:u0,v);colors.push(c*(v?1:.42),c*(v?1:.46),c*(v?.95:.5))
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
 if(!x&&!z||x===raspberry.x&&z===raspberry.z)continue
 const light=tower.clone()
 light.position.set(x,h,z)
 light.scale.setScalar(.88);scene.add(light)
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
const look=vec(),white1=new T.Color(1,1,1)
// Wind ripples too short to rock the boat. Their phases run on like the wave trains', measured from the boat.
let rippleTime,rippleX=0,rippleZ=0
function ruffle(t,x,z,wind,from,length){
 const dt=rippleTime==null?0:Math.max(0,Math.min(1,t-rippleTime))
 rippleTime=t
 mirrorTrains(dt,x-rippleX,z-rippleZ,wind,from,length)
 rippleX=x;rippleZ=z
 // Texture coordinates stay small, and so exact, by dropping whole repeats of the pattern.
 u.anchor.value.set(((x%768)+768)%768,((z%768)+768)%768)
 u.spread.value=slopeVariance(wind);u.gale.value=wind
 u.blow.value.set(-sin(from),cos(from))
}
// What polished and wet surfaces reflect: the sky as it is now over dark water. Redrawn when the light changes.
const around=new T.Scene(),floor=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,toneMapped:false})
{
 const over=new T.Mesh(dome.geometry,dome.material);over.frustumCulled=false
 const plate=new T.Mesh(new T.CircleGeometry(9000,40).rotateX(-PI/2),floor);plate.position.y=-9
 around.add(over,plate)
}
let bake,baked,bakedAt=vec(),bakedGloom=-1
export function reflectSky(renderer){
 const gloom=u.daylight.value
 if(baked&&bakedAt.distanceTo(atmo.sunVec.value)<.05&&abs(gloom-bakedGloom)<.08)return
 bakedAt.copy(atmo.sunVec.value);bakedGloom=gloom
 const {skyLow:{value:l},skyHigh:{value:h},deep:{value:d}}=u
 floor.color.setRGB(.25*l.x+.1*h.x+d.r*gloom,.25*l.y+.1*h.y+d.g*gloom,.25*l.z+.1*h.z+d.b*gloom)
 // The sun is already a light of its own. Left in, its disk would add speckles.
 const tint=atmo.sunTint.value.clone();atmo.sunTint.value.multiplyScalar(.75)
 const {octaves,steps}=atmo,full=[octaves.value,steps.value]
 octaves.value=3;steps.value=0
 bake||=new T.PMREMGenerator(renderer)
 const next=bake.fromScene(around,.02,1,20000,{size:64})
 ;[octaves.value,steps.value]=full
 atmo.sunTint.value.copy(tint)
 baked?.dispose();baked=next;scene.environment=next.texture
}
export function environment(wx,sky,t,x,z,time,below=false,walker=null){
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
 // One colour for the horizon: what the haze and distant land fade into, taken where the camera looks.
 const s=solar.vector,ahead=cam.getWorldDirection(look),flat=Math.hypot(ahead.x,ahead.z)||1
 const rim=airlight([ahead.x/flat,.012,ahead.z/flat],s,haze,day),zenith=airlight([0,.8,.6],s,haze,day)
 const grey=[.5,.555,.61].map(v=>v*(.012+day)*(1-.74*dark)),shut=Math.min(1,T.MathUtils.smoothstep(dark,.08,.5)+.85*haze)
 const night=[.0026,.0048,.0105]
 const low=rim.map((v,i)=>v+(grey[i]-v)*shut+flash*.6+night[i]),high=zenith.map((v,i)=>v+(grey[i]*.7-v)*shut+night[i])
 scene.fog.color.setRGB(...low)
 scene.fog.density=1.55/(wx.visibility*1852)
 const beam=sunlight(s[1],haze),up=Math.max(0,Math.min(1,(s[1]+.012)*24))
 const through=Math.max(0,1-dark*1.38-haze*.6)
 atmo.sunTint.value.fromArray(beam)
 const shadow=sun.shadow.camera,r=walker?31:reach
 if(shadow.right!==r){
  Object.assign(shadow,{left:-r,right:r,bottom:-r,top:r})
  shadow.updateProjectionMatrix()
 }
 if(walker)sun.target.position.set(walker.x+12*sin(walker.a*rad),walker.y+5,walker.z-12*cos(walker.a*rad))
 else sun.target.position.set(x,4*vessel.size,z)
 sun.position.copy(atmo.sunVec.value).multiplyScalar(45).add(sun.target.position)
 sun.color.setRGB(...beam)
 sun.intensity=4.1*up*through
 // Skylight from above, light off the water from below.
 ambient.color.setRGB(...high.map((v,i)=>.42*v+.58*low[i]+[.012,.018,.032][i]*(1-day))).lerp(white1,.62*day)
 ambient.groundColor.setRGB(...low.map((v,i)=>v*[.24,.36,.42][i]))
 ambient.intensity=1.15+flash
 const bright=Math.max(.055,Math.min(1,gloom*1.16))
 canopy.toSun.value.copy(atmo.sunVec.value)
 canopy.sunny.value.setRGB(...beam.map(v=>v*1.5*up*through))
 canopy.shady.value.setRGB(...high.map((v,i)=>.3*v+.3*low[i]+.006))
 u.sunDirection.value.copy(atmo.sunVec.value)
 u.sunColor.value.setRGB(...beam.map(v=>v*sun.intensity))
 u.skyLow.value.fromArray(low);u.skyHigh.value.fromArray(high)
 u.rough.value=Math.min(small?.88:3.4,wx.local.waves/(inland?.28:.32))
 u.gray.value=Math.min(1,dark+.65*(1-day))
 u.daylight.value=Math.max(.02,gloom)
 ruffle(t,x,z,wx.local.wind*.5144,wx.local.direction*rad,wx.local.waveLength)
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
