import assert from 'node:assert/strict'
import {joint,boomEnd,yardEnd,mastLength,halyard,clew,tack,peak,sailPoint} from '../src/boats/sunfish.js'
const inch=.0254
const gap=([z,y],[u,v])=>Math.hypot(z-u,y-v)
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6)
for(const end of [boomEnd,yardEnd])near(gap(joint,end),164*inch)
near(mastLength,120.25*inch)
near(halyard[0],0)
assert.ok(halyard[1]<mastLength-.06)
const [a,b]=tack,[u,v]=peak,[x,y]=clew
near(Math.abs((u-a)*(y-b)-(v-b)*(x-a))/2,75*.3048**2)
for(const [s,t,corner] of [[0,0,tack],[0,1,peak],[1,0,clew]]){
 const [draft,Y,Z]=sailPoint(s,t)
 near(draft,0);near(gap([Z,Y],corner),0)
}
for(let i=0;i<=20;i++){
 const f=i/20
 for(const [s,t] of [[f,0],[0,f],[1,f]])near(sailPoint(s,t)[0],0)
}
console.log('Sunfish spars, mast, halyard, sail area and edges passed')
