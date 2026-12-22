// The look of the water: wind ripples, reflection, glitter, whitecaps and the colour of each lake. The wave trains
// that move the hull live in world.js. The ripples here are drawn and never felt.
import {Vector4} from 'three'
const {sin,cos,sqrt,PI,max,min}=Math
// Light scattered back out of deep water, as linear colour.
export const seaColor={apostles:[.0045,.025,.046],portage:[.014,.034,.034],harriet:[.008,.026,.032],dowling:[.017,.028,.015]}
// Mean square slope of wind-driven water (Cox and Munk). wind in metres a second.
export const slopeVariance=wind=>.0025+.0046*wind
export const rippleCount=12
export const ripples=Array.from({length:rippleCount},()=>new Vector4())
// A fixed scatter of directions and wavelengths, so the pattern never repeats in step.
const fan=[.08,-.42,.66,-.17,1.02,-.88,.36,-1.24,.55,-.3,1.45,-.66]
const lengths=ripples.map((_,i)=>7.3*.735**i*(1+.09*sin(i*2.4)))
export function mirrorTrains(dt,dx,dz,wind,from,length){
 const total=slopeVariance(wind)*.8,fresh=min(1,wind/3)
 ripples.forEach((w,i)=>{
  const d=from+fan[i],l=lengths[i]*max(.35,min(1.25,length/9)),k=2*PI/l
  // Phase speed of gravity waves with surface tension.
  const omega=sqrt(9.81*k+7.3e-5*k**3)
  w.set(-sin(d)*k,cos(d)*k,(w.z+dx*w.x+dz*w.y-dt*omega)%(2*PI),sqrt(2*total/rippleCount)*(.35+.65*fresh))
 })
}
export const waterVertex=`
uniform mat4 textureMatrix;uniform vec4 trains[3];uniform vec3 origin;
varying vec4 worldPosition;varying float lift;
#include <common>
#include <fog_pars_vertex>
void main(){
 vec3 p=position;
 vec2 q=(modelMatrix*vec4(p,1.)).xz-origin.xz;
 lift=0.;
 for(int i=0;i<3;i++)lift+=trains[i].w*sin(dot(q,trains[i].xy)+trains[i].z);
 p.z+=lift;
 worldPosition=modelMatrix*vec4(p,1.);
 vec4 mvPosition=viewMatrix*worldPosition;
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
export const waterFragment=({size,cut})=>`
uniform sampler2D mirrorSampler,normalSampler,bottomMap,grain;
uniform mat4 textureMatrix;
uniform vec4 trains[3],ripples[${rippleCount}];
uniform vec3 origin,eye,sunColor,sunDirection,bottomArea,boat,deep,skyLow,skyHigh;
uniform vec2 anchor,blow;
uniform bool plain;uniform int waves;
uniform float time,rough,gray,daylight,speed,spread,gale;
varying vec4 worldPosition;varying float lift;
#include <common>
#include <fog_pars_fragment>
float n(vec2 p){return texture2D(grain,p/256.).r;}
// The mirror pass drew the scene from below. Look it up where this ray would meet it, and use plain sky past its edges.
vec3 mirrored(vec3 p,vec3 r,float reach){
 vec4 m=textureMatrix*vec4(p+r*reach,1.);
 vec2 uv=m.xy/m.w,rim=smoothstep(vec2(0.),vec2(.05),uv)*smoothstep(vec2(0.),vec2(.05),1.-uv);
 vec3 open=mix(skyLow,skyHigh,pow(clamp(r.y,0.,1.),.45));
 float inside=m.w>0.?rim.x*rim.y:0.;
 return mix(open,texture2D(mirrorSampler,clamp(uv,.002,.998)).rgb,inside);
}
void main(){
 vec2 d=worldPosition.xz-boat.xy;
 vec2 q=vec2(dot(d,vec2(cos(boat.z),sin(boat.z))),dot(d,vec2(-sin(boat.z),cos(boat.z))));
 // Keep the water plane out of the recessed dinghy cockpit.
 ${cut}
 vec2 rel=worldPosition.xz-origin.xz,at=rel+anchor;
 vec3 toEye=eye-worldPosition.xyz;
 float dist=length(toEye);
 vec3 V=toEye/dist;
 vec2 ax=dFdx(rel),ay=dFdy(rel);
 float px=max(length(ax),length(ay));
 // Cat's-paws: gusts roughen the surface in drifting patches.
 float gust=n((at-blow*time*2.)*.55)*.6+n((at-blow*time*1.2)*1.7+40.)*.4;
 gust=mix(.62,1.35,smoothstep(.3,.7,gust));
 vec2 slope=vec2(0.);
 float unseen=0.;
 // Slopes of every wave, dropping those too small for this pixel but keeping their roughness.
 for(int i=0;i<3;i++){
  vec4 w=trains[i];float k=length(w.xy),a=w.w*k,keep=1.-smoothstep(.12,.45,max(abs(dot(w.xy,ax)),abs(dot(w.xy,ay)))*.159);
  slope+=w.xy/k*a*keep*cos(dot(rel,w.xy)+w.z);unseen+=.5*a*a*(1.-keep*keep);
 }
 float share=sqrt(${rippleCount}./float(waves));
 for(int i=0;i<waves;i++){
  // Fewer ripples still run from the longest to the shortest.
  vec4 w=ripples[i*${rippleCount}/waves];float k=length(w.xy),a=w.w*gust*share,keep=1.-smoothstep(.12,.45,max(abs(dot(w.xy,ax)),abs(dot(w.xy,ay)))*.159);
  if(keep>0.)slope+=w.xy/k*a*keep*cos(dot(rel,w.xy)+w.z+1.7*slope.x);unseen+=.5*a*a*(1.-keep*keep);
 }
 vec2 drift=blow*time;
 vec2 fine=texture2D(normalSampler,at/6.-drift*.11).xy+texture2D(normalSampler,at.yx/2.-drift.yx*.31+.37).xy-1.;
 float small=sqrt(spread)*.8*gust,near=1.-smoothstep(.02,.4,px);
 vec2 broad=slope+fine*small*near*.45;
 slope+=fine*small*near;
 unseen+=.0008+small*small*(.05+.12*(1.-near));
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
 float facing=max(dot(N,V),.012);
 // Fresnel for a surface with roughness finer than a pixel (Bruneton and others, 2010).
 float s=sqrt(unseen);
 float F=.02+.98*pow(1.-facing,5.*exp(-2.69*s))/(1.+22.7*pow(s,1.5));
 // Images break up on the larger waves. The finest ripples only blur them.
 vec3 R=reflect(-V,normalize(vec3(-broad.x,1.,-broad.y)));
 R.y=abs(R.y)+.9*s*(1.-V.y);
 R=normalize(R);
 float reach=4.+dist*.4;
 vec3 up=vec3(0.,.55*s+.004,0.);
 vec3 mirror=mirrored(worldPosition.xyz,R,reach);
 // Roughness too fine to see smears the image up and down.
 if(!plain)mirror=.5*mirror+.25*mirrored(worldPosition.xyz,normalize(R+up),reach)+.25*mirrored(worldPosition.xyz,normalize(R+vec3(0.,max(-.8*up.y,.004-R.y),0.)),reach);
 // Light that went in and came back: deep water, greener where sun shines through a crest.
 float sunUp=smoothstep(-.02,.12,sunDirection.y);
 float height=0.;for(int i=0;i<3;i++)height+=abs(trains[i].w);
 float crest=clamp(lift/max(.05,height)*.5+.5,0.,1.);
 vec3 body=deep*(.55*daylight+.2*sunColor*sunUp)*(.75+.5*crest);
 float through=pow(max(0.,dot(normalize(vec3(sunDirection.x,.0,sunDirection.z)+1e-4),-V)),3.);
 body+=vec3(.01,.07,.065)*sunColor*sunUp*(.03+.35*through)*crest*crest*clamp(length(slope)*2.2,0.,1.)*min(1.,height*2.);
 vec2 bedUV=(worldPosition.xz-bottomArea.xy)/bottomArea.z;
 float seen=texture2D(bottomMap,bedUV+.5).r*(1.-smoothstep(.33,.48,length(bedUV)));
 if(seen>.004){
 float sand=n(at*3.1)*.6+n(at*11.+slope*9.)*.4;
 vec3 bed=mix(vec3(.05,.12,.075),vec3(.3,.26,.15),sand)*(.35*daylight+.25*sunColor*sunUp);
 body=mix(body,bed,seen*.86);
 }
 vec3 color=mix(body,mirror,F);
 // Sun glitter from the same slopes.
 vec3 H=normalize(V+sunDirection);
 float a2=2.*unseen+.0006,nh=max(dot(N,H),0.),t=nh*nh*(a2-1.)+1.;
 float shine=a2/(PI*t*t)*(.02+.98*pow(1.-max(dot(V,H),0.),5.))/(4.*max(facing,.12));
 color+=min(shine*sunUp,7.)*sunColor;
 // The hull shades the water beside it.
 q/=${size.toFixed(3)};
 color*=.5+.5*smoothstep(1.3,3.1,length(q*vec2(1.,.39)));
 // Whitecaps from about force 4, broken along the crests.
 float foam=0.,cover=smoothstep(6.,19.,gale)*.1;
 if(gale>5.5){
 float cap=n(at*2.3-drift*1.4)*.5+n(at*vec2(6.1,5.3)-drift*2.)*.3+n(at*17.)*.2;
 foam=smoothstep(.80-cover,.88-cover,cap*.75+crest*.3)*smoothstep(5.5,9.,gale);
 float lace=n(at*31.+slope*6.)*.6+n(at*73.)*.4;
 foam*=smoothstep(.25,.7,lace+foam*.3)*(1.-smoothstep(300.,1400.,dist));
 }
 // Bow wave and quarter wave alongside the moving hull.
 if(speed<0.)q.y=-q.y;
 q.x+=sin(q.y*.7+time)*.12;
 float x=abs(q.x),z=q.y+5.;
 float wake=smoothstep(0.,3.,z)*exp(-abs(x-1.1-z*.17)*3./(1.+max(0.,z)*.07))*exp(-max(z,0.)*.045);
 wake+=smoothstep(8.,11.,z)*exp(-abs(x-1.1)*1.1)*exp(-abs(z-11.)*.09);
 wake*=(1.-smoothstep(6.,12.,z))*(.74+.36*min(rough,1.6))*abs(speed);
 if(wake>.03){
 vec2 run=q*vec2(9.,5.)+vec2(0.,-time*22.*speed);
 float churn=n(run)*.45+n(run*2.3+17.)*.33+n(run*5.1)*.22;
 float froth=smoothstep(.62-.5*min(wake,1.),.95-.42*min(wake,1.),churn)*smoothstep(.03,.3,wake);
 foam=clamp(foam+froth*.92,0.,1.);
 }
 vec3 white=vec3(.72,.78,.8)*(.42*skyHigh+.5*skyLow+.26*sunColor*sunUp+.004);
 color=mix(color,white,foam);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
