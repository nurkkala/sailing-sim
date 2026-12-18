// Original Web Audio synthesis. No recordings or network requests.
export function soundscape(ctx,buffer,lake,lights){
 const master=ctx.createGain()
 master.gain.value=0;master.connect(ctx.destination)
 const tone=(freq,type)=>{
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  source.buffer=buffer;source.loop=true
  filter.type=type;filter.frequency.value=freq;gain.gain.value=0
  source.connect(filter).connect(gain).connect(master)
  source.start(0,Math.random()*buffer.duration)
  return gain.gain
 }
 const lap=tone(370,'lowpass'),wash=tone(1800,'bandpass'),impact=tone(170,'bandpass'),flap=tone(690,'bandpass'),rope=tone(1150,'bandpass')
 let next=5,horn=9
 function call(hz,seconds,level,pan,kind){
  const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner()
  const now=ctx.currentTime
  p.pan.value=pan
  o.type=kind==='horn'?'triangle':'sine'
  o.frequency.setValueAtTime(hz,now)
  if(kind!=='horn'){
   o.frequency.exponentialRampToValueAtTime(hz*(kind==='loon'?1.48:1.32),now+seconds*.32)
   o.frequency.exponentialRampToValueAtTime(hz*(kind==='loon'?1.38:.67),now+seconds)
  }
  g.gain.setValueAtTime(0,now)
  g.gain.linearRampToValueAtTime(level,now+seconds*.2)
  g.gain.linearRampToValueAtTime(level*.8,now+seconds*.65)
  g.gain.linearRampToValueAtTime(0,now+seconds)
  o.connect(g).connect(p).connect(master);o.start();o.stop(now+seconds)
 }
 let rolling=[]
 // Filtered noise shaped into a peal. Close strikes open with a crack. Distant ones are a long low rumble.
 function thunder({level,cutoff,seconds,crack}){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),p=ctx.createStereoPanner()
  const now=ctx.currentTime
  source.buffer=buffer;source.loop=true
  filter.type='lowpass';filter.frequency.setValueAtTime(cutoff*(1+2*crack),now)
  filter.frequency.exponentialRampToValueAtTime(Math.max(70,cutoff*.35),now+seconds)
  p.pan.value=Math.random()*1.4-.7
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(level*(1+crack),now+.03+.5*(1-crack))
  // A few uneven swells on the way down, as the sound arrives from along the channel.
  let at=now+.25+.5*(1-crack),left=level
  while(at<now+seconds-.4){
   left*=.5+.35*Math.random()
   gain.gain.linearRampToValueAtTime(left*(.55+.6*Math.random()),at)
   at+=.3+.7*Math.random()
  }
  gain.gain.linearRampToValueAtTime(0,now+seconds)
  source.connect(filter).connect(gain).connect(p).connect(master)
  source.start(0,Math.random()*buffer.duration);source.stop(now+seconds+.05)
  rolling.push(gain)
  source.onended=()=>{rolling=rolling.filter(g=>g!==gain)}
 }
 // A short bright knock with a ring to it, like rope on an aluminium mast.
 function slap({level,pitch}){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),ring=ctx.createOscillator(),tone=ctx.createGain()
  const now=ctx.currentTime
  source.buffer=buffer
  filter.type='bandpass';filter.frequency.value=2300*pitch;filter.Q.value=7
  gain.gain.setValueAtTime(.2*level,now);gain.gain.exponentialRampToValueAtTime(.0004,now+.06)
  ring.frequency.value=1480*pitch
  tone.gain.setValueAtTime(.016*level,now);tone.gain.exponentialRampToValueAtTime(.0002,now+.19)
  source.connect(filter).connect(gain).connect(master)
  ring.connect(tone).connect(master)
  source.start(now,Math.random()*(buffer.duration-.2),.08);ring.start(now);ring.stop(now+.2)
 }
 // The chart can run with the depth alarm active and the other sounds paused.
 const alarm=ctx.createGain()
 alarm.gain.value=0;alarm.connect(ctx.destination)
 return {
  enable(on,warn=on){
   master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.035)
   alarm.gain.setTargetAtTime(warn?1:0,ctx.currentTime,.01)
  },
  thunder,slap,
  // A sheet running through its blocks: a rough hiss that follows how fast the line moves.
  sheet(level){rope.setTargetAtTime(.11*level,ctx.currentTime,.03)},
  // One pawl of a winch dropping into its ratchet.
  click(){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime
   source.buffer=buffer
   filter.type='bandpass';filter.frequency.value=1700+500*Math.random();filter.Q.value=4
   gain.gain.setValueAtTime(.16,now);gain.gain.exponentialRampToValueAtTime(.0005,now+.028)
   source.connect(filter).connect(gain).connect(master)
   source.start(now,Math.random()*(buffer.duration-.1),.04)
  },
  // Two short pips for the depth alarm.
  pips(){
   for(const delay of [0,.17]){
    const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay
    o.type='square';o.frequency.value=1320
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.035,at+.008);g.gain.setValueAtTime(.035,at+.09);g.gain.linearRampToValueAtTime(0,at+.11)
    o.connect(g).connect(alarm);o.start(at);o.stop(at+.12)
   }
  },
  // Cut thunder short, for a restart.
  hush(){for(const g of rolling){g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.05)};rolling=[]},
  mix(t,speed,waves,flutter,x,z,heading,visibility){
   const v=Math.min(1,Math.abs(speed)/6),now=ctx.currentTime
   const crest=Math.max(0,Math.sin(t*2.7)+.38*Math.sin(t*4.1))
   lap.setTargetAtTime((.11+.14*crest)*(1-.65*v),now,.09)
   wash.setTargetAtTime(v*(.1+.09*crest),now,.07)
   impact.setTargetAtTime(Math.min(.85,waves*(.25+v)*crest**4),now,.05)
   flap.setTargetAtTime(flutter*(.12+.32*Math.max(0,Math.sin(19*t))**3),now,.018)
   if(t<1){next=5;horn=9}
   if(t>=next){
    next=t+22+Math.random()*46
    const pan=Math.random()*1.6-.8
    if(lake==='dowling')call(510,1.8,.045,pan,'loon')
    if(lake==='apostles')call(940,.56,.036,pan,'gull')
   }
   if(lake==='apostles'&&visibility<1.2&&t>=horn){
    horn=t+32
    let nearest=4500,pan=0
    for(const [u,v] of lights){
     const d=Math.hypot(u-x,v-z)
     if(d<nearest){nearest=d;pan=((u-x)*Math.cos(heading)+(v-z)*Math.sin(heading))/Math.max(1,d)}
    }
    if(nearest<4500)call(146,2.7,.09*(1-nearest/4500),Math.max(-1,Math.min(1,pan)),'horn')
   }
  }
 }
}
