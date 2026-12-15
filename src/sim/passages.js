// The captain's logbook: running totals for the sail in progress and the entries kept for finished ones.
// No DOM or storage here, so it runs under Node. Distances in metres, times in seconds, speeds in knots.
const {hypot,max,round}=Math
const number=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi
// Running totals. Only time and distance actually sailed are counted: nothing while paused, moored or relocating.
export function tally(saved){
 let s={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null}
 if(saved&&number(saved.seconds,0,1e9)&&number(saved.metres,0,1e9)&&number(saved.windSum,0,1e12)&&number(saved.topSpeed,0,60)&&number(saved.topWind,0,200))
  s={seconds:saved.seconds,metres:saved.metres,windSum:saved.windSum,topSpeed:saved.topSpeed,topWind:saved.topWind,started:number(saved.started,0,1e14)?saved.started:null}
 let last=null
 return {
  // One simulation step of dt simulated seconds ending at (x,z). when is the simulated clock in ms.
  step(dt,x,z,speed,wind,when){
   if(!(dt>0)){last=[x,z];return}
   if(s.started===null)s.started=when
   // The first step after a jump has no previous position, so the jump itself adds no distance.
   if(last)s.metres+=hypot(x-last[0],z-last[1])
   last=[x,z]
   s.seconds+=dt;s.windSum+=wind*dt
   s.topSpeed=max(s.topSpeed,Math.abs(speed));s.topWind=max(s.topWind,wind)
  },
  // Forget the last position: the boat was moved, or sat moored, and the gap is not sailing.
  jump(){last=null},
  get totals(){return {...s}},
  // Worth an entry once she has gone somewhere.
  get worth(){return s.seconds>=60&&s.metres>=50},
  reset(){s={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null};last=null}
 }
}
// A finished sail as a plain record, with rounded figures.
export function entry(totals,{lake,boat,weather,logged}){
 return {lake,boat,weather,logged,started:totals.started,seconds:round(totals.seconds),metres:round(totals.metres),
  knots:totals.seconds?round(totals.metres/totals.seconds/.514444*10)/10:0,
  wind:totals.seconds?round(totals.windSum/totals.seconds):0,topSpeed:round(totals.topSpeed*10)/10,topWind:round(totals.topWind)}
}
// Entries read back from storage: anything unreadable is dropped, the newest 200 kept.
export function entries(saved){
 if(!Array.isArray(saved))return []
 const text=v=>typeof v==='string'&&v.length>0&&v.length<60
 return saved.filter(e=>e&&typeof e==='object'&&text(e.lake)&&text(e.boat)&&text(e.weather)&&number(e.logged,0,1e14)&&number(e.seconds,0,1e9)&&number(e.metres,0,1e9)&&
  number(e.knots,0,60)&&number(e.wind,0,200)&&number(e.topSpeed,0,60)&&number(e.topWind,0,200)&&(e.started===null||number(e.started,0,1e14)))
  .map(e=>({lake:e.lake,boat:e.boat,weather:e.weather,logged:e.logged,started:e.started,seconds:e.seconds,metres:e.metres,knots:e.knots,wind:e.wind,topSpeed:e.topSpeed,topWind:e.topWind})).slice(0,200)
}
// '1 h 05 min' or '12 min'.
export function duration(seconds){
 const minutes=round(seconds/60)
 return minutes<60?minutes+' min':Math.floor(minutes/60)+' h '+String(minutes%60).padStart(2,'0')+' min'
}
