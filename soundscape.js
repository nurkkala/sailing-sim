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
 const lap=tone(370,'lowpass'),wash=tone(1800,'bandpass'),impact=tone(170,'bandpass'),flap=tone(690,'bandpass')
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
 return {
  enable(on){master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.035)},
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
