// Going ashore: where a person can stand in Bayfield, and how they walk. No rendering here.
const {sin,cos,hypot,abs,PI,min,max}=Math,rad=PI/180
// pace: metres a second, a steady jog, so the town is minutes across and not a quarter of an hour.
export const deckHeight=1.87,floatHeight=.53,eye=1.68,pace=5
// Distance from a point to a segment, and how far along it (0 to 1) the nearest point lies.
function off([a,b],[c,d],x,z){
 const u=c-a,v=d-b,l=u*u+v*v,f=max(0,min(1,((x-a)*u+(z-b)*v)/l))
 return [hypot(x-a-u*f,z-b-v*f),f]
}
// The ground a walker has under them. plan is bayfield.js; onLand and height come from the chart.
export function footing(plan,buildings,onLand,height){
 // A gangway runs 8 m from each float back to the shore.
 const ramps=plan.floats.map(({from,to})=>{
  const l=hypot(to[0]-from[0],to[1]-from[1])
  return {from:[from[0]-(to[0]-from[0])/l*8,from[1]-(to[1]-from[1])/l*8],to:from}
 })
 // Height of whatever is underfoot at a spot, or null where there is only water or the edge of town.
 function ground(x,z){
  for(const {from,to,width} of plan.piers)if(off(from,to,x,z)[0]<=width/2-.15)return deckHeight
  for(const {from,to} of plan.floats)if(off(from,to,x,z)[0]<=1.1)return floatHeight
  for(const {from,to} of ramps){
   const [d,f]=off(from,to,x,z)
   // The gangway climbs from the float to the bank.
   if(d<=.9)return max(floatHeight+(height(...from)-floatHeight)*(1-f),onLand(x,z)?height(x,z):0)
  }
  for(const {from,to} of plan.fingers)if(off(from,to,x,z)[0]<=.5)return floatHeight-.04
  return onLand(x,z)&&plan.inTown(x,z)?height(x,z):null
 }
 // Buildings are solid. Each is a rectangle turned to its own yaw.
 function blocked(x,z){
  for(const b of buildings){
   const dx=x-b.x,dz=z-b.z
   if(abs(dx)>40||abs(dz)>40)continue
   // Churches and the shed are built a quarter turn round, long side down the hill.
   const turned=['steeple','chapel','shed'].includes(b.kind),w=turned?b.d:b.w,d=turned?b.w:b.d,yaw=b.yaw+(turned?PI/2:0)
   const u=dx*cos(yaw)-dz*sin(yaw),l=dx*sin(yaw)+dz*cos(yaw)
   if(abs(u)<w/2+.45&&abs(l)<d/2+.45)return true
  }
  return false
 }
 return {ground,blocked,ramps}
}
// Where a crew steps off: the nearest spot on a pier's deck to the boat, facing the way to town:
// up the dock from its stem, or along its head toward the stem.
export function landing(plan,x,z){
 let best=null
 for(const {from,to,width} of plan.piers){
  const [d,f]=off(from,to,x,z)
  if(!best||d<best.d)best={d,x:from[0]+(to[0]-from[0])*f,z:from[1]+(to[1]-from[1])*f,width,stem:from===plan.piers[0].from}
 }
 // Too far to step across.
 if(!best||best.d>best.width/2+14)return null
 const [jx,jz]=plan.piers[0].to,far=hypot(jx-best.x,jz-best.z)>3
 const [dx,dz]=best.stem||!far?[-plan.out[0],-plan.out[1]]:[jx-best.x,jz-best.z]
 return {x:best.x,z:best.z,y:deckHeight,a:(Math.atan2(dx,-dz)/rad+360)%360,pitch:0}
}
// One step. controls.ahead and controls.turn run -1 to 1; a is the heading in degrees, 0 north.
// A blocked step slides along whatever is in the way instead of stopping dead.
export function stride(p,controls,dt,feet){
 // Short steps keep a sprint from skipping over a wall or a strip of water.
 const n=max(1,Math.ceil(abs(controls.ahead||0)*pace*(controls.speed||1)*dt/.4))
 for(let i=0;i<n;i++)p=step(p,controls,dt/n,feet)
 return p
}
function step(p,controls,dt,{ground,blocked}){
 const a=(p.a+(controls.turn||0)*95*dt+360)%360,h=a*rad
 const step=(controls.ahead||0)*pace*(controls.speed||1)*(controls.ahead<0?.6:1)*dt
 const dx=sin(h)*step,dz=-cos(h)*step
 const open=(x,z)=>{
  const y=ground(x,z)
  // No stepping up or down more than a kerb, which keeps her off the water and off the dock's edge.
  return y!==null&&!blocked(x,z)&&abs(y-p.y)<max(.9,abs(step)*2.2)?y:null
 }
 let x=p.x,z=p.z,y=p.y,moved=false
 for(const [u,v] of [[dx,dz],[dx,0],[0,dz]]){
  const next=open(p.x+u,p.z+v)
  if(next!==null){x=p.x+u;z=p.z+v;y=next;moved=true;break}
 }
 const stopped=!!step&&!moved
 return {...p,x,z,a,y:p.y+(y-p.y)*min(1,dt*12),stopped}
}
// What she is standing by: a named building within a few steps, or one of the avenues known by name.
const named={0:'Rittenhouse Avenue',[-112]:'Manypenny Avenue',112:'Washington Avenue'}
export function whereabouts(plan,buildings,p){
 let best=null
 for(const b of buildings)if(b.name){
  const d=hypot(b.x-p.x,b.z-p.z)-max(b.w,b.d)/2
  if(d<16&&(!best||d<best.d))best={d,name:b.name}
 }
 if(best)return best.name
 if(ground(plan,p))return ground(plan,p)
 const [s,v]=plan.place(p.x,p.z)
 if(s<0)for(const avenue of plan.avenues)if(named[avenue]&&abs(v-avenue)<7)return named[avenue]
 return null
}
function ground(plan,p){
 for(const {name,from,to,width} of plan.piers)if(off(from,to,p.x,p.z)[0]<=width/2)return 'City Dock'
 for(const {from,to} of plan.floats)if(off(from,to,p.x,p.z)[0]<=2)return 'Marina'
 return null
}
