import * as T from 'three'
import {sailFlow} from './yarn.js'
import {surface,canvasMap} from '../world/world.js'

// Asymmetric kite, tacked forward of the forestay with the clew led aft.
export function spinnaker(boat,small){
 const group=new T.Group()
 group.name='Asymmetric spinnaker'
 boat.add(group)
 group.visible=false
 const map=canvasMap(256,256,g=>{
  g.fillStyle='#ea442a'
  g.fillRect(0,0,256,256)
  for(const [i,color] of ['#ff9b28','#fff0bc','#0c6d89'].entries()){
   g.fillStyle=color
   g.beginPath()
   g.moveTo(0,30+i*52)
   g.quadraticCurveTo(122,112+i*50,256,48+i*56)
   g.lineTo(256,83+i*56)
   g.quadraticCurveTo(122,145+i*50,0,64+i*52)
   g.fill()
  }
 })
 const cloth=surface(group,28,36,(s,v)=>[0,0,0,s,v,.75+.24*Math.sin(Math.PI*s)-.09*Math.cos(s*8)],new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true}))
 cloth.frustumCulled=false
 const pos=cloth.geometry.attributes.position
 const span=small?2.25:7.8,stream=sailFlow(cloth,span,false,true)
 const tack=small?-.51-1.36:-7,deck=small?.5:1.65,mast=small?-.51:-1.5,rise=small?4.7:14.9
 const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xf1e5bd}))
 line.frustumCulled=false
 group.add(line)
 return (time,state,air)=>{
  group.visible=state?.hoist>.02
  if(!group.visible)return
  const {turn,hoist,flow,loose,error}=state
  const side=Math.tanh(turn*5)
  for(let j=0;j<=36;j++)for(let i=0;i<=28;i++){
   const s=i/28,v=j/36
   const width=span*(1-v**1.7)*hoist
   const belly=span*flow*Math.sin(v*Math.PI)*.37
   const chord=s*width*(.3+.7*flow)
   const x=Math.sin(turn)*chord+side*(belly*.6+Math.sin(s*Math.PI)*width*flow*.23)
   const y=deck+(rise*v+span*.24*s*(1-v))*hoist
   const z=tack+(mast-tack)*v*hoist+Math.cos(turn)*chord-belly*(1.3-s)-Math.sin(Math.PI*s)*width*flow*.24
   pos.setXYZ(j*29+i,x,y,z)
  }
  pos.needsUpdate=true
  stream(time,turn,loose,air.angle,error,flow,air.speed,hoist)
  const rope=line.geometry.attributes.position
  rope.setXYZ(0,pos.getX(28),pos.getY(28),pos.getZ(28))
  rope.setXYZ(1,side*(small?.6:1.6),deck-.15,small?1.1:3.5)
  rope.needsUpdate=true
 }
}
