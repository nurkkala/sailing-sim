// Shallow-water alarm. Depths in metres, times in seconds. No DOM or audio, so it runs under Node.
// States: 'clear' deep enough, 'alarm' shoaling and not yet acknowledged, 'silenced' acknowledged and still shallow,
// 'unknown' no sounding here (unsurveyed water is not the same as shallow water).
export function depthAlarm(){
 let state='clear',since=0,lost=0
 return {
  get state(){return state},
  // limit is the alarm depth. Returns the state after this reading.
  update(t,depth,limit){
   if(!(limit>0)){state='clear';return state}
   if(depth===null||depth===undefined){
    // A brief gap between soundings keeps the present state. A lasting one is reported on its own.
    if(!lost)lost=t
    if(t-lost>1.5&&state!=='unknown')state='unknown'
    return state
   }
   lost=0
   if(state==='unknown')state='clear'
   if(depth<limit){
    if(state==='clear'){state='alarm';since=t}
    else since=t
   }else if(state!=='clear'&&depth>limit*1.1+.15&&t-since>2){
    // Re-arm only once clearly deeper for a couple of seconds, so a bottom hovering at the limit does not chatter.
    state='clear'
   }
   return state
  },
  acknowledge(){
   if(state!=='alarm')return false
   state='silenced';return true
  },
  reset(){state='clear';since=lost=0}
 }
}
// Water under the keel in feet, to one decimal. Negative means aground.
export const clearance=(depth,draft)=>Math.round((depth-draft)/.3048*10)/10
