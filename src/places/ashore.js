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
 const flights=buildings.filter(b=>b.stairs)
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
  if(!plan.inTown(x,z)||!onLand(x,z))return null
  const terrain=height(x,z)
  for(const b of flights){
   const dx=x-b.x,dz=z-b.z,s=b.stairs
   const u=dx*cos(b.yaw)-dz*sin(b.yaw),l=dx*sin(b.yaw)+dz*cos(b.yaw)
   if(abs(u-s.u)>s.w/2||l<s.z||l>s.end)continue
   return max(terrain,b.y+s.top-(l-s.z)*s.rise/s.run)
  }
  return terrain
 }
 const blocked=(x,z)=>buildings.some(b=>plan.nearBuilding(b,x,z,.45))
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
 for(let i=0;i<n;i++){
  if(feet.follow)p=feet.follow(p,controls,dt/n)
  if(!p.arrived)p=step(p,controls,dt/n,feet)
 }
 return p
}
function step(p,controls,dt,{ground,blocked,ramp}){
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
  if(next!==null){x=p.x+u;z=p.z+v;y=next;moved=hypot(u,v)>1e-7;break}
 }
 const stopped=!!step&&!moved
 return {...p,x,z,a,y:ramp?.(x,z)?y:p.y+(y-p.y)*min(1,dt*12),stopped}
}
// What she is standing by, using the same street paths and walls as the map.
export function whereabouts(plan,town,p){
 const pier=ground(plan,p)
 if(pier)return pier
 let best=null
 for(const b of town.landmarks)if(plan.nearBuilding(b,p.x,p.z,b.kind==='steeple'?25:16)){
  const d=hypot(b.x-p.x,b.z-p.z)
  if(!best||d<best.d)best={d,name:b.name}
 }
 return best?.name||plan.streetAt(town.roads,p.x,p.z)
}
function ground(plan,p){
 for(const {name,from,to,width} of plan.piers)if(off(from,to,p.x,p.z)[0]<=width/2)return 'City Dock'
 for(const {from,to} of plan.floats)if(off(from,to,p.x,p.z)[0]<=2)return 'Marina'
 return null
}

// Step across the street to fit the towers and corner bays in the view.
// Offsets in chart metres, then compass bearing and upward angle in radians.
const elevation={library:.31,shed:.076,booth:.063}
const viewpoints={
 mansion:[15,24,328,.22],
 inn:[29,2,282,.146],
 station:[20.4,-5.9,273,.14],
 chapel:[23,9,296,.41],
 courthouse:[-7,23.7,24,.365],
 steeple:[-37,15,58,.344]
}
// A tap on a landmark takes the visitor to a clear spot facing it. No teleport
// through the boundary, into a building or out onto the water.
export function visit(plan,town,feet,x,z,a,building){
 const stand=(u,v)=>{
  const y=feet.ground(u,v)
  if(y===null||feet.blocked(u,v))return null
  return {x:u,z:v,y,a,pitch:0}
 }
 const b=building||town.landmarks.find(b=>plan.nearBuilding(b,x,z,1))
 if(!b)return stand(x,z)
 if(viewpoints[b.kind]){
  const [dx,dz,bearing,up]=viewpoints[b.kind],p=stand(b.x+dx,b.z+dz)
  if(p)return {...p,a:bearing,pitch:-up}
 }
 const front=b.yaw
 for(const turn of [0,PI/2,-PI/2,PI])for(const gap of [14,10,6]){
  const dx=sin(front+turn),dz=cos(front+turn)
  const p=stand(b.x+dx*(b.w/2+gap),b.z+dz*(b.d/2+gap))
  if(!p||!plan.nearBuilding(b,p.x,p.z,16))continue
  if([.25,.5,.75].some(t=>feet.blocked(p.x-dx*gap*t,p.z-dz*gap*t)))continue
  return {...p,a:(Math.atan2(-dx,dz)/rad+360)%360,pitch:-(elevation[b.kind]??.22)}
 }
 return null
}

// A short flyover back to the boat. Climb before crossing the town, then
// descend over the water. Duration is in real time, independent of warp.
export function flyback(p,x,z,seconds){
 const d=hypot(x-p.x,z-p.z)
 const t=min(1,seconds/min(1.85,1.05+d/950))
 const ease=(a,b)=>{
  const u=max(0,min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
 }
 const u=ease(.17,.96),lift=ease(0,.27),settle=ease(.76,1)
 const y=(p.y+eye)*(1-u)+min(240,max(38,d*.26))*lift*(1-ease(.56,1))
 return {x:p.x+(x-p.x)*u,z:p.z+(z-p.z)*u,y,a:Math.atan2(x-p.x,p.z-z)/rad,lift,settle}
}
