// Appended by Playwright to the development module only. Step synchronously so
// every device sees the same wind and the same approach speed at the pier.
import {sea} from '/src/world/world.js'
window.checkEffects=()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(vesselId+' '+msg)}
 // Hold the weather between steps while retaining the real local wind field.
 const settings={...frameSettings(),rate:1,auto:true,live:true}
 const step=()=>simulate(.025,settings)
 const breeze=(knots,from)=>{
  wx.wind=knots
  wx.direction=wrap(from)
  resetSea=true
  step()
 }
 const gains=listen()
 const target=AudioParam.prototype.setTargetAtTime
 const levels=new Map()
 const listenFrame=()=>{
  AudioParam.prototype.setTargetAtTime=function(value,...args){
   levels.set(this,value)
   return target.call(this,value,...args)
  }
  try{draw()}finally{AudioParam.prototype.setTargetAtTime=target}
  const gain=hz=>levels.get(gains.get(hz))
  return {lap:gain(370),wash:gain(1800),impact:gain(170),flap:gain(690)}
 }
 const yarns=[],fitted=[]
 boat.traverse(o=>{if(o.name.endsWith('telltale'))fitted.push(o)})
 check(fitted.length===4*(sailsCount+(fly?1:0)),'missing fitted yarns')
 restart()
 if(matchMedia('(pointer: coarse)').matches)check($('reduced').checked,'touch wake default')
 $('reduced').checked=false
 breeze(18,a+90)
 t=.5
 const moving=listenFrame()
 check(!motor&&moving.wash>0&&moving.impact>0,'wash')
 boat.traverseVisible(o=>{if(o.name.endsWith('telltale'))yarns.push(o)})
 check(yarns.length===4*sailsCount,'wrong visible yarn count')
 // Measure actual pixels in the WebGL buffer, including occlusion by the sail.
 const gl=renderer.getContext()
 const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
 gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 const colors=new Set(yarns.map(y=>y.material.color.getHex()))
 let seen=0
 for(let i=0;i<pixels.length;i+=4)if(colors.has(pixels[i]*65536+pixels[i+1]*256+pixels[i+2]))seen++
 check(seen>20,'telltale pixels '+seen)
 const u=sea.material.uniforms
 const spray=scene.children.find(o=>o.isPoints&&o.geometry.attributes.position.count===96)
 check(spray.visible&&u.speed.value>0,'missing spray')
 $('reduced').checked=true
 draw()
 check(!spray.visible,'spray in reduced mode')
 $('reduced').checked=false
 // Two samples draw a strip. Reverse, then relocate, and neither jump
 // should join the hull to the old stern position.
 const strip=scene.children.find(o=>o.geometry?.attributes.color?.itemSize===4&&o.material.vertexColors)
 const wake=(east,knots)=>water(t,east,z,0,knots,false,false)
 wake(x+2,4)
 check(strip.visible,'missing trail')
 wake(x+2,-2)
 check(!strip.visible&&u.speed.value<0,'reverse')
 wake(x+4,-2)
 check(strip.visible,'missing astern trail')
 wake(x+100,-2)
 check(!strip.visible,'wake across jump')
 // Pitch must agree with the slope of the actual shader waves across the hull.
 if(!small){
  a=0
  breeze(28,0)
  draw()
  const trains=u.trains.value
  const surface=z=>trains.reduce((v,w)=>v+w.w*sin(z*w.y+w.z),0)
  check(trains[0].y>0&&abs(trains[0].x)<1e-6,'north wind')
  const pitch=Math.atan2(surface(-4)-surface(4),8)*hullResponse(wx.local.waveLength,11.6)
  check(abs(pitch)>1e-5&&abs(boat.rotation.x-pitch)<1e-6,'pitch '+boat.rotation.x+' vs '+pitch)
  wx.direction=90
  for(let i=0;i<80;i++)step()
  draw()
  check(trains[0].x<0&&trains[0].y>0,'waves did not turn gradually')
 }
 // Check the same deflected local breeze reaches helm, sail trim and HUD.
 speed=0
 a=turn=rudder=0
 breeze(18,90)
 draw()
 check(abs(parseFloat($('wind').textContent)-wx.local.wind)<.06,'wind display')
 check(abs(relative-wx.local.direction)<1e-6&&abs(ideal[0]-(relative-29)*.565)<1e-6,'sail wind '+[relative,wx.local.direction,ideal[0],a])
 // Set the sheets to the optimum at rest on each tack, then ease too far.
 for(const side of [-1,1]){
  speed=0
  breeze(18,90*side)
  speed=0
  for(let i=0;i<sailsCount;i++)trims[i]=ideal[i]
  step()
  check(relative*side>0&&power[0]>.99&&listenFrame().flap===0,'trim '+side)
  speed=0
  trims[0]=85
  step()
  check(power[0]<.5&&listenFrame().flap>0,'eased '+side)
 }
 speed=0
 breeze(14,a)
 const luff=listenFrame()
 check(loose[0]>.8&&luff.flap>0,'no flutter')
 raised.fill(false)
 for(let i=0;i<65;i++)step()
 speed=0
 t=.5
 const still=listenFrame()
 check(still.lap>moving.lap&&still.wash===0&&still.flap===0,'lap or flap '+JSON.stringify(still))
 check(yarns.every(y=>!y.visible),'doused yarn')
 // The cutter starts beside Devils Island Light. Advancing past both
 // timers in fog should start a gull and a horn on Superior only.
 const notes=[]
 const start=AudioParam.prototype.setValueAtTime
 AudioParam.prototype.setValueAtTime=function(...args){
  notes.push(args[0])
  return start.apply(this,args)
 }
 t=12
 wx.visibility=.5
 try{draw()}finally{AudioParam.prototype.setValueAtTime=start}
 const heard=hz=>notes.some(n=>abs(n-hz)<5)
 check(heard(510)===(lakeId==='dowling'),'loon '+notes)
 check(heard(940)===(lakeId==='apostles'),'gull '+notes)
 check(heard(146)===(lakeId==='apostles'),'horn '+notes)
 if(vesselId==='sunfish'){
  // Longest Dowling pier. Start parallel on its north side and sail
  // or motor past the end, checking every simulation step.
  const length=([u,v,U,V])=>Math.hypot(U-u,V-v)
  const pier=piers.reduce((p,q)=>length(p)>length(q)?p:q)
  const [u,v,U,V]=pier,dx=(U-u)/length(pier),dz=(V-v)/length(pier)
  const along=Math.atan2(dx,-dz)/rad
  const approach=(knots,angle)=>{
   restart()
   x=u+(U-u)*.75+4.2*dz
   z=v+(V-v)*.75-4.2*dx
   a=along+angle
   speed=knots
   raised.fill(false)
   hoist.fill(0)
   breeze(18,along+90)
  }
  for(const engine of [false,true]){
   approach(.6,0)
   check(berth().dock&&berth().ok,'no berth')
   secure()
   check(mooring?.dock,'tie up')
   secure()
   if(engine)setMotor(true,5)
   else raised[0]=true
   for(let i=0;i<480;i++){
    step()
    check((x-u)*dz-(z-v)*dx>0,'crossed pier')
   }
   check((x-U)*dx+(z-V)*dz>0&&speed>1,'departure '+engine+' '+notice)
  }
  approach(5,20)
  for(let i=0;i<100&&speed>0;i++)step()
  check(notice.startsWith('Hard contact')&&berth().dock&&!berth().ok,'impact '+notice)
  secure()
  check(!mooring,'tied after impact')
  restart()
  speed=0
  raised.fill(false)
  hoist.fill(0)
  breeze(12,270)
  secure()
  check(mooring?.rode>0,'anchor')
  breeze(40,270)
  draw()
  check($('status').textContent.includes('Anchor dragging'),'drag '+notice)
 }
 restart()
 step()
 draw()
 return seen
}

// Monitor a parallel copy of the actual destination mix, including the hull,
// wind and motor channels. Never replace or mute the browser's output.
function listen(){
 const connect=AudioNode.prototype.connect
 let meter
 const gains=new Map()
 AudioNode.prototype.connect=function(node,...args){
  if(node===this.context.destination){
   meter??=this.context.createAnalyser()
   connect.call(this,meter)
  }
  if(this instanceof BiquadFilterNode&&node instanceof GainNode)gains.set(this.frequency.value,node.gain)
  return connect.call(this,node,...args)
 }
 try{$('sound').click()}finally{AudioNode.prototype.connect=connect}
 const samples=new Float32Array(meter.fftSize)
 window.level=()=>{
  meter.getFloatTimeDomainData(samples)
  return Math.max(...samples.map(Math.abs))
 }
 return gains
}
