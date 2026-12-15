// Navigation lights as glowing sprites on a vessel, each shown only from the bearings it can be seen from.
import * as T from 'three'
import {canvasMap} from './world.js'
import {lamps,carried,visible,bearingFrom} from './lights.js'
const glow=canvasMap(64,64,g=>{
 const fill=g.createRadialGradient(32,32,1,32,32,31)
 fill.addColorStop(0,'#fff');fill.addColorStop(.22,'#ffffffcc');fill.addColorStop(1,'#fff0')
 g.fillStyle=fill;g.fillRect(0,0,64,64)
})
const tint={red:0xff2a1e,green:0x25ff8a,white:0xfff3d6}
const material=Object.fromEntries(Object.entries(tint).map(([name,color])=>[name,new T.SpriteMaterial({map:glow,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false})]))
// Add a set of lights to a vessel of this length whose bow points along −z. mast is the height of the masthead light.
export function fitLamps(vessel,length,mast){
 const at={port:[-.11*length,.13*length,-.36*length],starboard:[.11*length,.13*length,-.36*length],stern:[0,.14*length,.48*length],masthead:[0,mast*.72,-.05*length],anchor:[0,mast,0]}
 const set={}
 for(const name in lamps){
  const lamp=new T.Sprite(material[lamps[name].colour])
  lamp.position.set(...at[name]);lamp.visible=false;lamp.userData.lamp=name
  vessel.add(lamp);set[name]=lamp
 }
 vessel.userData.lamps=set
 return set
}
// Show the lights this vessel carries that the eye can see. heading in degrees true, positions in world metres.
export function showLamps(vessel,on,state,heading,eye){
 const set=vessel.userData.lamps
 if(!set)return []
 const show=on?carried(state):[],bearing=bearingFrom(vessel.position.x,vessel.position.z,heading,eye.x,eye.z)
 const range=Math.hypot(eye.x-vessel.position.x,eye.y-vessel.position.y,eye.z-vessel.position.z),scale=vessel.scale.x||1
 const lit=[]
 for(const name in set){
  const lamp=set[name]
  lamp.visible=show.includes(name)&&visible(name,bearing)
  if(!lamp.visible)continue
  lit.push(name)
  // A light stays a visible point far off instead of shrinking to nothing.
  lamp.scale.setScalar(Math.max(.55,range*.012)/scale)
 }
 return lit
}
