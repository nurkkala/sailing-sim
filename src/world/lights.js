// Navigation lights: which a vessel shows in each state, and from which bearings each can be seen. No DOM or WebGL.
// Bearings are of the observer from the vessel, relative to her bow: 0 ahead, positive to starboard, ±180 astern.
// Sectors follow the collision regulations: sidelights from ahead to 22.5° abaft the beam, the sternlight across
// the 135° astern, the masthead light across the 225° ahead.
export const lamps={
 port:{colour:'red',from:-112.5,to:0},
 starboard:{colour:'green',from:0,to:112.5},
 stern:{colour:'white',from:112.5,to:247.5},
 masthead:{colour:'white',from:-112.5,to:112.5},
 anchor:{colour:'white',from:-180,to:180}
}
// The lights carried. state: 'sail' under sail, 'power' with the engine driving her, 'anchor', 'alongside', or
// 'unknown' for a vessel whose heading is not reported, which cannot be given sectors honestly.
export function carried(state){
 return state==='sail'?['port','starboard','stern']:state==='power'?['port','starboard','stern','masthead']:state==='anchor'?['anchor']:[]
}
const wrap=a=>((a%360)+360)%360
export function visible(name,bearing){
 const {from,to}=lamps[name]
 if(to-from>=360)return true
 // Measured clockwise from the start of the sector, so the sternlight's arc across ±180 needs no special case.
 return wrap(bearing-from)<=to-from
}
// The lights an observer on this bearing sees, as lamp names.
export const seen=(state,bearing)=>carried(state).filter(name=>visible(name,bearing))
// Lights are shown from sunset to sunrise and in restricted visibility. day runs 0 to 1, visibility in nautical miles.
export const lit=(day,visibility=10)=>day<.22||visibility<1
// Bearing of an observer at (ox,oz) from a vessel at (x,z) heading that many degrees true, relative to her bow, −180 to 180.
export function bearingFrom(x,z,heading,ox,oz){
 const true_=Math.atan2(ox-x,z-oz)*180/Math.PI
 return wrap(true_-heading+180)-180
}
