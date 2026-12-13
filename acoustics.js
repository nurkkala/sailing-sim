// Timing and loudness for sounds that depend on distance and weather. No Web Audio here, so it can be tested in Node.
const {min,max,abs,floor,sin}=Math
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v))
const hash=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}

// Strikes land nearer as the heavy rain core arrives. Returns metres for the numbered strike.
export function strikeDistance(index,dbz){
 const core=clamp((dbz-32)/24)
 return (9000-8200*core)*(.55+.9*hash(index))
}
// How a strike at this distance sounds: later, quieter, duller and longer the farther off it is.
export function rumble(distance){
 const km=distance/1000
 return {delay:distance/343,level:km>24?0:.62/(1+(km/1.6)**1.35),cutoff:clamp(2600/(1+km),90,2600),seconds:clamp(1.6+km*.75,1.6,9),crack:clamp(1-km/1.2)}
}
// Thunder waiting for its sound to arrive, kept on the simulation clock so a pause holds it and a restart drops it.
export function thunderQueue(){
 let waiting=[],last=null
 return {
  strike(t,id,distance){
   if(id===last)return false
   last=id
   const sound=rumble(distance)
   if(sound.level>.004)waiting.push({...sound,at:t+sound.delay,distance})
   return true
  },
  due(t){
   const ready=waiting.filter(s=>s.at<=t)
   waiting=waiting.filter(s=>s.at>t)
   return ready
  },
  clear(){waiting=[];last=null},
  get pending(){return waiting.length}
 }
}
// Slack halyards tapping the mast. Call once a frame. Returns a tap to play or null.
// Taps come faster in more wind and when the boat rolls, fade out below a light breeze and never settle into a beat.
export function halyards(random=Math.random){
 let next=0,echo=null,before=null,rolled=0
 return function(t,wind,roll){
  if(before===null||t<before||t-before>2){next=t+.4+random();echo=null;rolled=roll}
  const dt=before===null?0:max(1e-3,t-before)
  const rate=dt?abs(roll-rolled)/dt:0
  before=t;rolled=roll
  const breeze=clamp((wind-3.5)/6)
  if(echo&&t>=echo.at){const tap=echo;echo=null;return breeze?tap:null}
  if(t<next)return null
  if(!breeze){next=t+1;return null}
  const lively=clamp((wind-4)/22)
  const gap=(1.7-1.4*lively)*(.5+1.25*random())/(1+min(1.6,rate*6))
  next=t+gap
  const level=breeze*(.35+.65*lively)*(.55+.45*random())
  const pitch=.86+.3*random()
  // The rope often bounces once.
  if(random()<.4)echo={at:t+.07+.08*random(),level:level*.45,pitch:pitch*1.04}
  return {level,pitch}
 }
}
// Sheets running and winches turning. Call once a frame with each sail's sheet angle.
// Returns, per sail, how fast its line is moving (0 to 1) and how many winch pawls clicked this frame.
// A sheet makes noise only while it travels, so one held at either end of its travel is silent.
// winches says which sails are sheeted on a winch. The rest are hauled hand over hand and only hiss.
export function sheets(winches,pawl=2.4){
 let before=null,hauled=[]
 return function(trims,dt){
  const out=trims.map(()=>({run:0,clicks:0,easing:false}))
  if(before&&dt>0&&dt<1){
   trims.forEach((trim,i)=>{
    const moved=trim-before[i],rate=abs(moved)/dt
    // Under a degree a second is the sail settling, not a hand on the sheet.
    if(rate<1)return
    out[i].run=min(1,rate/28);out[i].easing=moved>0
    // A winch clicks as it grinds a sheet in. Eased, the line slips round the drum without a sound from the pawls.
    if(winches[i]&&moved<0){
     hauled[i]=(hauled[i]||0)-moved
     out[i].clicks=floor(hauled[i]/pawl);hauled[i]-=out[i].clicks*pawl
    }
   })
  }
  before=[...trims]
  return out
 }
}
