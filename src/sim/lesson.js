// The guided first sail: a fixed run of steps, each finished by doing the thing rather than by reading about it.
// No DOM here. The page feeds it the boat's state each frame and shows what it returns.
// wind is the angle of the wind off the bow in degrees: 0 dead ahead, positive from starboard, ±180 dead astern.
const {abs,sign,min}=Math
const turn=(a,b)=>abs(((a-b+540)%360)-180)
export const steps=[
 {id:'steer',title:'Steer',text:'Drag the helm, or hold Port or Stbd, and turn the boat a good way off her course.',keys:'A and D steer.',
  start:s=>({from:s.heading}),done:(s,m)=>turn(s.heading,m.from)>=25,hold:0},
 {id:'nogo',title:'Find the no-go zone',text:'Now turn toward the wind, shown by the arrow on the dial, until the sails flap and she slows. No boat sails straight into the wind.',
  done:s=>abs(s.wind)<34,hold:2},
 {id:'reach',title:'Bear away to a reach',text:'Turn away until the wind blows across the boat from the side. Feel her pick up speed.',
  done:s=>abs(s.wind)>60&&abs(s.wind)<125&&s.speed>1.2,hold:3},
 {id:'ease',title:'Ease the mainsail',text:'Let the main right out with Out. Watch the power bar under Main drop and the telltales go limp.',keys:'S eases, W trims in.',
  done:s=>s.power<.5,hold:.5},
 {id:'trim',title:'Trim for power',text:'Bring it back with In until the bar is full and both telltales stream aft. Stop there: too tight loses power too.',
  done:s=>s.power>=.9,hold:2},
 {id:'tack',title:'Tack',text:'Turn toward the wind and keep turning, through the no-go zone, until the wind is on the other side and the sails fill again.',
  start:s=>({side:sign(s.wind)||1,through:false}),
  done(s,m){if(abs(s.wind)<30)m.through=true;return m.through&&sign(s.wind)===-m.side&&abs(s.wind)>42&&abs(s.wind)<140&&s.speed>.8},hold:1.5,
  // Stopped head to wind is the classic first tack. Say how to get out of it.
  tip:s=>abs(s.wind)<34&&s.speed<.4?'Stalled head to wind? Keep the helm hard over and she will fall off. Next time, start the turn with more speed.':''},
 {id:'gybe',title:'Gybe',text:'This time turn away from the wind and keep turning, until the wind passes behind you and the boom swings across.',
  start:s=>({side:sign(s.wind)||1,through:false}),
  done(s,m){if(abs(s.wind)>150)m.through=true;return m.through&&sign(s.wind)===-m.side&&abs(s.wind)<140&&abs(s.wind)>42},hold:1.5}
]
// What stands in the way of the lesson, as a line to show, or ''.
export function obstacle(s){
 return s.moored?'Weigh anchor or cast off to carry on.':!s.sail?'Raise the mainsail: tap Main, or press 1.':s.motor?'Stop the motor so the sails do the work.':s.breeze<4?'There is too little wind. Set at least Force 2 in Settings.':''
}
export function lesson(){
 let index=-1,memo=null,held=0
 const begin=(i,s)=>{index=i;held=0;memo=i<steps.length?steps[i].start?.(s)||{}:null}
 return {
  get active(){return index>=0&&index<steps.length},
  get finished(){return index>=steps.length},
  get index(){return index},
  start(s){begin(0,s)},
  leave(){index=-1;memo=null},
  skip(s){if(this.active)begin(index+1,s)},
  // Advance on what the sailor has done. Returns what to show: step number, text, how far the hold has run, any obstacle.
  update(s,dt){
   if(!this.active)return null
   const step=steps[index],blocked=obstacle(s)
   // A step counts only once it has been held for a moment, so brushing past the mark does not finish it.
   if(!blocked&&step.done(s,memo)){held+=dt;if(held>=step.hold)begin(index+1,s)}
   else held=0
   if(!this.active)return {finished:true}
   const now=steps[index]
   return {id:now.id,number:index+1,of:steps.length,title:now.title,text:now.text,keys:now.keys||'',blocked:blocked||now.tip?.(s)||'',progress:now.hold?min(1,held/now.hold):0}
  }
 }
}
