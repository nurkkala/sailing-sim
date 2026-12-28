import {fillKite} from './spinnaker.js'
import {reefScale,helmBias} from './reef.js'
import {obstructed} from './obstacles.js'
// Boat physics with no DOM or globals, so it can be stepped and tested in Node.
// state: {x,z,a,speed,heel,turn,rudder,depth,trims,angles,loose,power,ideal,hoist,notice,relative,rate,auto}
// power is each sail's share of full drive, 0 to 1. ideal is the trim that gives 1.
// hoist runs from 0 for a doused sail to 1 for one fully raised.
// controls: {rudder,manual:[-1|0|1 per sail],auto,rate,raised:[true|false per sail],engine,throttle}
// throttle runs from -1 for full astern through 0 for neutral to 1 for full ahead.
// env: {boat:{drive,draft,limit,small,maxTrim,motor},wind,direction,inland,feetWarning,gap,sound,inBounds,docks,open}
// Sails are raised and the motor is off unless the controls say otherwise.
const {sin,cos,abs}=Math,rad=Math.PI/180
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),wrap=a=>((a%360)+360)%360
// Guidance uses the same no-go angle and first angle of full flow as the sails.
export function sailLimits(boat){
 const start=31+(boat.cat?.close??0)
 return {start,noGo:start+3,full:start+21}
}
// Wind coming from starboard is positive. Add forward boat velocity
// to the bow component of the incoming wind, in knots.
export function apparentWind(relative,wind,speed){
 const across=wind*sin(relative*rad),ahead=wind*cos(relative*rad)+speed
 return {angle:Math.atan2(across,ahead)/rad,speed:Math.hypot(across,ahead)}
}
const throttleFor=(boat,c)=>boat.motor&&c.engine?clamp(c.throttle||0,-1,1):0
const copy=s=>({...s,trims:[...s.trims],angles:[...s.angles],loose:[...s.loose],power:[...(s.power||[0,0,0])],ideal:[...(s.ideal||[0,0,0])],hoist:[...(s.hoist||[1,1,1])]})
// Rudder, turn and heading, then the passage rate, which the weather needs
// before the sails are worked out.
export function steer(state,controls,env,dt){
 const s=copy(state),{small}=env.boat
 s.rudder+=(controls.rudder-s.rudder)*dt*8
 // Signed water flow gives zero helm authority at rest and continuous
 // reversal through neutral. Ahead prop wash helps the cutter at low speed.
 const wash=small?0:Math.max(0,throttleFor(env.boat,controls))*1.4
 const flow=s.speed+wash
 // Hard aground there is no flow over the rudder, but a boat can still be worked round on her keel:
 // a dinghy by a push off the bottom, a keelboat more slowly. Enough to point her at deeper water.
 const pivot=state.notice?.startsWith('Aground')?(small?14:5):0
 const water=(env.boat.cat?25:small?36:21)*Math.tanh(flow/(small?3.6:4)),bite=Math.abs(water)<pivot?pivot:water
 s.turn+=(s.rudder*bite+helmBias(env.boat,s)-s.turn)*dt*(small?5:3)
 s.a=wrap(s.a+s.turn*dt)
 s.rate=abs(s.rudder)>.02||env.gap(s.x,s.z)<55||(s.depth!==null&&s.depth<env.feetWarning*.3048)?1:Math.min(env.inland?5:60,controls.rate)
 return s
}
// Trim, drive, speed, heel and movement at the rate steer chose.
export function sail(state,controls,env,dt){
 const s=copy(state),{boat,feetWarning,gap}=env,{small}=boat,wind=env.wind,rate=s.rate
 let auto=controls.auto
 s.relative=wrap(env.direction-s.a+180)-180
 const relative=s.relative
 const angle=abs(relative)
 // True wind sets the performance envelope. Trim and heel respond
 // to the apparent wind experienced on deck.
 const apparent=apparentWind(relative,wind,s.speed)
 const reach=clamp((abs(apparent.angle)-29)*.565,6,85)
 // A catamaran will not point as high as a boat with a keel or board.
 const cat=boat.cat,{start,noGo,full}=sailLimits(boat)
 const flow=clamp((angle-start)/(full-start),0,1)*Math.min(1,wind,apparent.speed)
 // Reef selection survives a douse. Keep trim efficiency separate from area
 // so telltales and the trim bar still read full flow with less canvas.
 const previous=s.reef??0
 s.reef=previous+clamp(Number(controls.reef||0)-previous,-dt/2,dt/2)
 const area=s.jibArea??1
 s.jibArea=area+clamp((controls.jibArea??1)-area,-dt/3,dt/3)
 const scale=reefScale(s.reef)
 let drive=0,heeling=0,err=0,canvas=0
 s.notice=''
 for(let i=0;i<boat.drive.length;i++){
  const opt=clamp(reach*[1,.72,.58][i],4,boat.maxTrim[i])
  const manual=controls.manual[i]
  // Hauling a sheet by hand takes over from auto trim, for this sail and the rest.
  if(manual)auto=false
  s.trims[i]=clamp(s.trims[i]+dt*(auto?(opt-s.trims[i])*2:manual*28),4,boat.maxTrim[i])
  const error=(s.trims[i]-opt)/[38,30,24][i]
  // A sail takes a second and a half to go up or come down, and draws in proportion.
  const up=!controls.raised||controls.raised[i]?1:0
  s.hoist[i]=clamp(s.hoist[i]+clamp(up-s.hoist[i],-dt/1.5,dt/1.5),0,1)
  canvas+=s.hoist[i]
  const power=flow*Math.exp(-error*error)*s.hoist[i]
  s.power[i]=power;s.ideal[i]=opt
  const force=power*boat.drive[i]*(i===0?scale**2:i===1?s.jibArea:1)
  drive+=force
  heeling+=force*(i===0?scale:1)
  // A doused sail is sheeted amidships and cannot flog, so its boom stays put
  // when the wind shifts from one bow to the other.
  s.loose[i]=(1-flow*clamp(1.16-error,0,1))*s.hoist[i]*Math.min(1,apparent.speed/8)
  s.angles[i]+=(-Math.sign(relative)*Math.min(s.trims[i],abs(apparent.angle))*s.hoist[i]-s.angles[i])*dt*2.8
  if(s.hoist[i]>.5&&abs(error)>Math.max(.8,err)){
   err=abs(error)
   s.notice=['Main','Jib','Staysail'][i]+(error>0?' · Trim in':' · Ease out')
  }
 }
 if(controls.kite){
  const k=s.kite=fillKite(s.kite,controls.kite,dt,angle,apparent,wind)
  drive+=k.drive
  heeling+=k.drive
  canvas+=k.hoist
  if(k.hoist>.5&&k.collapsed)s.notice='Spinnaker collapsed · Bear away or douse'
 }
 s.auto=auto
 const throttle=throttleFor(boat,controls),motoring=throttle!==0
 if(angle<noGo&&canvas>.5&&!motoring)s.notice='In irons · Turn away from the wind'
 if(angle<start&&canvas>.5&&!motoring&&abs(s.speed)<.15&&boat.motor)s.notice='In irons · Use the motor to regain steerage'
 if(!wind)s.notice=canvas>.5&&!motoring?'Calm · Start the motor or increase wind':''
 if(canvas<.5&&!motoring&&abs(s.speed)<1)s.notice=controls.engine&&boat.motor?'Motor in neutral · Choose Ahead or Astern':'Sails down · Raise a sail or start the motor'
 // The windward hull lifts when the wind's load on the sails outweighs the boat and her crew.
 // Load goes with apparent wind squared, broadside on, and with how much the sails are drawing.
 // Crew weight further out resists it: 0 sitting in, .5 hiked on the hull, 1 out on the trapeze.
 let lift=0
 if(cat){
  const load=apparent.speed**2*sin(abs(apparent.angle)*rad)*drive
  const righting=cat.stiff*(1+cat.crew*(controls.crew??.5))
  lift=clamp((load/righting-1)*24,0,34)
  if(lift>18&&!motoring)s.notice='Hull flying high · Ease the main or get the crew out'
 }
 // Flying a hull frees her a little. Too high and the sails spill their wind and she slows.
 const flying=cat?(1+.05*clamp(lift/6,0,1))*(1-.55*clamp((lift-20)/14,0,1)):1
 const sailing=Math.min(boat.limit,wind*(cat?cat.pace:small?.48:.51))*(.72+.28*sin((angle-26)*1.26*rad))*drive*flying
 // Ahead, the motor holds the speed its throttle asks for and sails add to it only once they
 // would go faster. Astern it has half the push and works against whatever the sails give.
 const target=throttle>0?Math.max(sailing,boat.motor*throttle):throttle<0?sailing+boat.motor*.5*throttle:sailing
 // The hull coasts longer than it accelerates. A hard turn dissipates
 // momentum, but a boat entering a tack with way on can carry through.
 const coasting=abs(target)<abs(s.speed)&&target*s.speed>=0
 // A light catamaran gathers way fast and, with two hulls to drag, loses it fast.
 const response=coasting?(cat?.3:small?.20:.13):(small?.59:.27)
 s.speed+=(target-s.speed)*(1-Math.exp(-response*dt))
 // Two hulls scrub off more speed in a turn than one, which is why a catamaran is slow through a tack.
 s.speed*=Math.exp(-abs(s.turn)*rad*abs(s.rudder)*(cat?.3:.16)*dt)
 if(!target&&abs(s.speed)<.001)s.speed=0
 // A catamaran sails flat until a hull lifts. Other boats heel with the wind.
 const heel=Math.sign(relative)*(cat?lift:Math.min(small?25:29,apparent.speed*(small?1.31:.95))*sin(abs(apparent.angle)*rad)*heeling)
 s.heel+=(heel-s.heel)*dt*(cat?1.6:1)
 // Approximate downwind slip as a fraction of forward way. Include it
 // in the candidate position so dock, shore and depth checks see it too.
 const distance=s.speed*.51444*dt*rate
 const drift=-abs(distance)*(small?.105:.07)*sin(relative*rad)*drive
 const x=s.x,z=s.z,h=s.a*rad
 const X=x+sin(h)*distance+cos(h)*drift,Z=z-cos(h)*distance+sin(h)*drift
 const next=gap(X,Z),current=gap(x,z)
 if(env.bridge&&obstructed(env.bridge,small?3:7,x,z,X,Z)){
  s.speed=0;s.notice=env.bridge.length>6?'Bridge · Wait for green':'Bridge pier · Steer between towers';return s
 }
 // Inland docks stand at the shore. A harbor's piers stand out in open water, so there they are always checked.
 if((next<40||env.open)&&obstructed(env.docks,small?3:7,x,z,X,Z)){
  s.speed=0;s.notice='Dock · Steer clear';return s
 }
 const below=env.sound(X,Z)
 if(next<40&&next<current)s.notice='Close to shore · Turn away'
 if(below!==null&&below<feetWarning*.3048)s.notice='Shoal water · Under '+feetWarning+' ft'
 if(!env.inBounds(X,Z)){s.notice='Chart limit · Turn back';s.speed=0}
 else if((next<(small?3.6:10)&&next<current)||(below!==null&&below<boat.draft&&s.depth!==null&&below<s.depth)){
  s.speed=0;s.notice='Aground · Hold the helm over to turn her, or motor astern'
 }else{s.x=X;s.z=Z;s.depth=below}
 return s
}
// One whole step in steady weather. A caller whose weather moves with the
// passage rate calls steer, updates env, then sail.
export const step=(state,controls,env,dt)=>sail(steer(state,controls,env,dt),controls,env,dt)
