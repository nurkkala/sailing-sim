// Graphics quality levels and the watch that steps down when frames run slow. No DOM or WebGL here.
// ratio caps the device pixel ratio. mirror redraws the water's reflection every so many frames.
// trees is the share of shore trees drawn. shadow is the sun's shadow map in pixels, 0 for none.
// few halves spray, wake and lens drops.
export const levels={
 high:{label:'High',ratio:2,mirror:1,trees:1,shadow:2048,few:false},
 balanced:{label:'Balanced',ratio:1.6,mirror:1,trees:1,shadow:1024,few:false},
 low:{label:'Low',ratio:1,mirror:3,trees:.5,shadow:0,few:true}
}
export const lower={high:'balanced',balanced:'low'}
// Feed it each frame's time in seconds. It answers true once, when frames have stayed slow long enough to act on.
// The first seconds are ignored while shaders compile, and so is any gap long enough to be a hidden tab.
export function frameWatch({slow=.045,sustain=4,warmup=3}={}){
 let age=0,average=0,bad=0,frames=0
 return {
  add(dt){
   if(!(dt>0)||dt>1)return false
   age+=dt;frames++
   if(age<warmup)return false
   // A running average over about a second, so one long frame does not count as a slow spell.
   average=average?average+(dt-average)*Math.min(1,dt/1):dt
   bad=average>slow?bad+dt:0
   if(bad<sustain)return false
   bad=0
   return true
  },
  // Start again, after the quality has changed or the view was hidden.
  reset(){age=0;average=0;bad=0},
  get average(){return average}
 }
}
