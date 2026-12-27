// Chart metres relative to the surveyed light. Station plan adapted from
// the NPS cultural landscape report, figs. 52 and 65–67 (see CHARTS.md).
const {abs,sin,cos,hypot,min,max,PI}=Math,rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
export const raspberry={name:'Raspberry Island Light',x:-5829,z:12136,base:14.74,height:27.1}
export const at=(x,z)=>[raspberry.x+x,raspberry.z+z]
export const nearby=(x,z)=>abs(x-raspberry.x)<130&&abs(z-raspberry.z)<145
export const deck=1.36,top=raspberry.base,steps=76,run=24.32,up=51,heading=195
export const halfWidth=2.3,tramSide=1.98,cleatSide=halfWidth-.4
const foot=at(-17.1,48.45),s=sin(up*rad),c=cos(up*rad)
export const climb=(u,v=0)=>[foot[0]+s*u+c*v,foot[1]-c*u+s*v]
export const along=(x,z)=>[(x-foot[0])*s-(z-foot[1])*c,(x-foot[0])*c+(z-foot[1])*s]
const bend=climb(-18),dx=sin(heading*rad),dz=-cos(heading*rad)
export const quay=(t,v=0)=>[bend[0]+dx*t-dz*v,bend[1]+dz*t+dx*v]
export const dockSide=(x,z)=>-(x-bend[0])*dz+(z-bend[1])*dx
export const berthAt=(x,z)=>(x-bend[0])*dx+(z-bend[1])*dz
export const cleats=[2,6,10,14,18,22].map(t=>({at:quay(t,cleatSide),yaw:PI-heading*rad,y:deck}))
export const docks=[[...quay(0,1),...quay(23,1)]]
export const hazards=[...docks,[...quay(0,-1),...quay(23,-1)],[...bend,...foot],
 [...climb(-14,5.6),...climb(-1,5.6)],[...climb(-12,8.9),...climb(-1,8.9)]]
// The chart interpolation falls below Joy's draft at the pier. Approximate
// the NPS west-face range (5–6 ft), tapering back to the chart off the dock.
export function pierSounding(x,z){
 if(!nearby(x,z))return 0
 const t=berthAt(x,z),v=dockSide(x,z)
 if(t<0||t>57||v<0||v>18)return 0
 const depth=1.56+.26*clamp(t/23)
 return depth*clamp(t/5)*clamp((57-t)/12)*clamp(v/2)*clamp((18-v)/7)
}

export const paths=[
 [quay(23),bend,2*halfWidth],[bend,climb(1),4.8],[climb(-14,5.6),climb(.5,5.6),7],
 [climb(-12,8.9),climb(-18,8.9),2.25],[climb(0),climb(run),2.2],[climb(0,tramSide),climb(run,tramSide),1.5]
]
// The west walk leaves the stair landing and bends around the fog signal house.
export const westWalk=[climb(run+1.25),at(-2.2,26.4),at(-6.15,17.7),at(-9.71,10.4),at(-3.95,-1.22)]
export const walks=[
 westWalk,[at(-6.52,3.96),at(-3.97,4.96),at(-1.55,3.94)],[at(-2.2,26.4),at(1.04,23.45),at(3.41,28.85),at(4.78,28.1)],[at(-6.15,17.7),at(2.95,11.83),at(10.7,4.2),at(25.6,-2.12)],
 [at(9.2,-4.71),at(23.42,-11.51),at(33.1,8.9),at(37,16)],
 [at(13.7,26.51),at(16.8,31.57)]
]
export const stepHeight=u=>deck+(top-deck)*clamp(u/run)
export const landing=(x,z)=>{
 const t=clamp(berthAt(x,z),0,23),[u,v]=quay(t)
 if(hypot(x-u,z-v)>10)return null
 return {x:u,z:v,y:deck,a:heading-180,pitch:-.16,guide:0}
}

const west=-65*rad
// Local X follows the front wall. Local +Z faces out from the front door.
function house(kind,name,[x,z],w,d,yaw=west,y=top){
 return {kind,name,x,z,y,w,d,yaw}
}
export const buildings=[
 house('light',raspberry.name,at(4.3,-2),13.4,9.7),
 house('fog','Fog signal building',at(7.46,25.61),12.6,6.9),
 house('boat','Boathouse',climb(-6.35,4.98),3.8,10.7,-up*rad,deck),
 house('barn','Barn',at(39.5,10.2),7.8,5.4),
 house('oil','Oil house',at(14.3,29.4),2.5,2.1),
 house('kitchen','Summer kitchen',at(34,-1.4),4.3,5.65,west+PI/2),
 house('shed','Garden shed',at(23.2,-14.1),4.6,3.3),
 house('privy','Keeper’s privy',at(29.1,-9.9),1.5,1.8),
 house('privy','Assistants’ privy',at(21.1,-24.5),1.6,2.4),
 house('tank','Water tank',at(44.3,7),1.7,2.15)
]
export const landmarks=buildings.slice(0,7)
export const local=(b,u,v)=>[b.x+cos(b.yaw)*u+sin(b.yaw)*v,b.z-sin(b.yaw)*u+cos(b.yaw)*v]
export function nearBuilding(b,x,z,r){
 const dx=x-b.x,dz=z-b.z,u=abs(dx*cos(b.yaw)-dz*sin(b.yaw)),v=dx*sin(b.yaw)+dz*cos(b.yaw)
 if(b.kind==='light'&&(u<10.8+r&&abs(v+.4)<2.6+r||u<1.9+r&&abs(v-4.74)<1.92+r))return true
 return u<b.w/2+r&&abs(v)<b.d/2+r
}

// Fit a grassy bench to the existing chart ring and grade the bluff under
// the inclined railway. Outside the station, retain the island's own relief.
export function bluff(x,z,original=2){
 const X=x-raspberry.x,Z=z-raspberry.z
 if(abs(X)>120||abs(Z)>120)return original
 const [u,v]=along(x,z)
 const bank=min(48.72+X*.139-Z,47.98+X*.51-Z,117+1.62*X-Z,X+72+.26*Z)
 const slope=min(bank/14,(X-.41*Z+47)/28,(u+max(0,abs(v)-4)*.59)/run)
 const grade=deck+(top-deck)*clamp(slope)
 const trough=clamp((abs(v-.85)-2.65)/2.2)
 const y=min(grade,stepHeight(u)-.52*clamp((run-u)/1.2)+trough*top)
 const weight=clamp((120-hypot(X,Z))/45)
 return original+(y-original)*weight
}
export function treeScale(x,z){
 const X=x-raspberry.x,Z=z-raspberry.z
 return clamp((hypot((X-2)*.83,(Z-4)*.86)-51)/17)
}

// The landings are wide enough to turn. Visitors walk up the left lane,
// clear of the moving supply car on the adjacent track.
function ground(x,z){
 if(!nearby(x,z))return null
 const [u,v]=along(x,z),t=berthAt(x,z)
 if(t>=-1&&t<=22.8&&abs(dockSide(x,z))<=halfWidth-.17)return deck
 if(u>=-18.9&&u<=0&&v>=-2.15&&v<=2.1)return deck
 if(u>=-13.8&&u<=0&&v>=1.6&&v<=8.82)return deck
 if(u>=-17.85&&u<=-12&&abs(v-8.9)<.94)return deck
 if(u>=0&&u<run&&abs(v)<1)return stepHeight(u)
 if(u<run&&v>-2.4&&v<4.2)return null
 if(hypot(x-raspberry.x-5,z-raspberry.z)>51||bluff(x,z)<top-.06)return null
 return top
}
function blocked(x,z){
 return buildings.some(b=>nearBuilding(b,x,z,.38))
}
export const walkable={ground,blocked,follow,ramp:(x,z)=>{const [u,v]=along(x,z);return u>=0&&u<=run&&abs(v)<1}}
export function location(p){
 const [u,v]=along(p.x,p.z)
 if(u>=0&&u<run&&abs(v)<1.3)return 'Tramway steps'
 if(p.y<top-1)return nearBuilding(buildings[2],p.x,p.z,4.5)?'Boathouse':'Raspberry Island pier'
 let best=21,label='Raspberry Island'
 for(const b of landmarks){
  const d=hypot(p.x-b.x,p.z-b.z)-b.w*.12
  if(d<best){best=d;label=b.name}
 }
 return label
}

// Keep walking straight from the boat to follow the narrow boardwalk.
// A turn, drag, reverse or map jump gives the visitor full control.
const route=[bend,foot,...westWalk.slice(0,-1)]
function follow(p,controls,dt){
 if(p.guide==null)return p
 if(controls.turn||controls.ahead<0)return {...p,guide:null,arrived:false}
 if(!controls.ahead)return p.arrived?{...p,guide:null,arrived:false}:p
 let guide=p.guide
 if(!p.arrived){
  const [x,z]=route[guide]
  if(hypot(x-p.x,z-p.z)<(guide===2?.85:1.56))guide++
 }
 const arrived=guide===route.length
 const [x,z]=arrived?at(0,0):route[guide]
 const bearing=Math.atan2(x-p.x,p.z-z)/rad
 const delta=(bearing-p.a+540)%360-180
 const speed=controls.speed||1
 const tilt=arrived?-.31:guide===2?-.34:guide>2?-.084:-.16
 const change=clamp(delta,-dt*speed*174,dt*speed*174)
 return {...p,guide,arrived,a:(p.a+change+360)%360,pitch:p.pitch+(tilt-p.pitch)*min(1,dt*speed*3)}
}

// Face the front of the selected building, leaving room to see its roof.
const views={light:[-12.6,11.8,.268],fog:[-4,21,.22],boat:[-27.1,56.5,.09],barn:[28.7,16.2,.2],
 oil:[13.12,35.04,.11],kitchen:[26.5,4.1,.16],shed:[15.1,-10,.15]}
export function visit(x,z,a,b){
 let pitch=0
 if(b){
  const [u,v,tilt]=views[b.kind]
  ;[x,z]=at(u,v)
  a=(Math.atan2(b.x-x,z-b.z)/rad+360)%360
  pitch=-tilt
 }
 const y=ground(x,z)
 return y===null||blocked(x,z)?null:{x,z,y,a,pitch}
}

// A slow haul uphill with crates, a pause to unload, then the empty descent.
export function haul(t){
 const time=(t+3)%50
 const ease=v=>{const f=clamp(v);return f*f*(3-2*f)}
 const u=1+(run-2)*(ease((time-3)/22)-ease((time-31)/16))
 return {u,loaded:time<28||time>=49}
}

// Subdivide only triangles near the station. All new points stay on the
// chart triangle, so the walking surface never extends the shoreline.
export function grade(verts,faces){
 const points=[],triangles=[]
 for(let k=0;k<faces.length;k+=3){
  const [a,b,c]=faces.slice(k,k+3).map(i=>verts[i])
  const n=[a,b,c].some(([x,z])=>nearby(x,z))?40:1
  for(let i=0;i<=n;i++){
   for(let j=0;j<=n-i;j++){
    const [x,z,y]=a.map((v,k)=>v+(b[k]-v)*i/n+(c[k]-v)*j/n)
    const v=points.length,next=v+n-i+1
    points.push([x,z,bluff(x,z,y)])
    if(i+j<n)triangles.push(v,next,v+1)
    if(i+j+1<n)triangles.push(v+1,next,next+1)
   }
  }
 }
 return {verts:points,faces:triangles}
}
