import {soundscape} from './soundscape.js'
import {thunderQueue,halyards,sheets} from './acoustics.js'
const {abs}=Math,rad=Math.PI/180
export function audioMixer({vessel,small,lakeId,lights}){
const sailsCount=vessel.drive.length
const storm=thunderQueue(),rigging=halyards()
// Sheets hiss as they run. Only the cutter has winches to click.
const sheetWatch=sheets(vessel.drive.map(()=>!small))
let sheetAt=0
let audio,volume,engine,ambience,enabled=false
function volumeUpdate(paused,underway,motor,throttle){
 if(audio){
  ambience.enable(enabled&&!paused,enabled&&(!paused||underway))
  volume.gain.setTargetAtTime(enabled&&!paused?.32:0,audio.currentTime,.12)
  engine.gain.setTargetAtTime(enabled&&motor&&!paused?.035+.05*abs(throttle):0,audio.currentTime,.12)
 }
}
function toggle(){
 if(!audio){
 audio=new AudioContext()
 volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination)
 // A low two-tone hum while the motor runs.
 engine=audio.createGain();engine.gain.value=0;engine.connect(audio.destination)
 for(const [pitch,shape] of [[46,'sawtooth'],[92,'triangle']]){
  const tone=audio.createOscillator(),muffle=audio.createBiquadFilter()
  tone.type=shape;tone.frequency.value=pitch;muffle.type='lowpass';muffle.frequency.value=210
  tone.connect(muffle).connect(engine);tone.start()
 }
 let buffer=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
 let data=buffer.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 ambience=soundscape(audio,buffer,lakeId,lights)
 for(let [freq,rate,gain] of [[250,.19,1.35],[1200,.27,.23],[4600,.36,.05]]){
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain(),o=audio.createOscillator(),depth=audio.createGain()
 src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=freq
 level.gain.value=gain;o.frequency.value=rate;depth.gain.value=gain*.54
 o.connect(depth).connect(level.gain);o.start()
 src.connect(filter).connect(level).connect(volume);src.start(0,Math.random()*6)
 }
 }
 audio.resume();enabled=!enabled
}
function frame({wx,t,speed,loose,x,z,a,wind,heel,wave,hoist,trims,motor,throttle,paused}){
 if(wx.strike)storm.strike(t,wx.strike.id,wx.strike.distance)
 if(audio){
  if(enabled)ambience.mix(t,speed,wx.local.waves,Math.max(...loose),x,z,a*rad,wx.visibility)
  // Thunder follows its flash by the time sound takes to cover the distance. Unheard peals are dropped while muted.
  for(const peal of storm.due(t))if(enabled&&!paused)ambience.thunder(peal)
  // Slack halyards tap when she is at rest or under bare poles, less once the sails are drawing.
  const tap=rigging(t,wind,heel*rad+wave.roll)
  const slack=Math.max(1-Math.max(...vessel.drive.map((_,i)=>hoist[i])),.3*Math.max(0,1-abs(speed)/3))
  if(tap&&enabled&&slack>.05)ambience.slap({...tap,level:tap.level*slack})
  // Each sheet is heard only while it travels, and a winch only while it grinds one in.
  const lines=sheetWatch(trims.slice(0,sailsCount),t-sheetAt)
  sheetAt=t
  const heard=enabled&&!paused
  ambience.sheet(heard?Math.max(...lines.map((line,i)=>line.run*hoist[i])):0)
  if(heard)for(let i=Math.min(3,lines.reduce((n,line,i)=>n+(hoist[i]>.5?line.clicks:0),0));i>0;i--)ambience.click()
  volume.gain.setTargetAtTime(enabled&&!paused?.15+wind*.012+wx.wet*.21:0,audio.currentTime,.25)
  engine.gain.setTargetAtTime(enabled&&motor&&!paused?.035+.05*abs(throttle):0,audio.currentTime,.3)
 }
}
return {frame,volumeUpdate,toggle,get enabled(){return enabled},pips:()=>ambience.pips(),reset(){storm.clear();ambience?.hush()}}
}
