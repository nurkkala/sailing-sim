import * as T from 'three'
import {cabinShade} from './cabin-light.js'
import {shell,headDoors} from './cabin-shell.js'
import {joinery,texture} from './joinery.js'
import {furniture} from './accommodation.js'

// Island Packet 38, owner's manual p. 22. Positive X is starboard, -Z forward.
// Eye and aim above the cabin sole. The user can look around from every stop.
export const stations=[
 ['Saloon',[.034,1.348,1.278],[-.034,.976,-1.35]],
 ['V-berth',[-.514,1.526,-1.458],[.266,.997,-2.534]],
 ['Forward head',[-.115,1.443,-3.34],[-.079,.742,-4.115]],
 ['Portholes',[-.397,1.694,.06],[-1.21,1.67,.06]],
 ['Chart table',[.073,1.422,.559],[1.092,1.106,1.058]],
 ['Galley',[.091,1.572,1.25],[1.017,1.037,2.479]],
 ['Aft head',[.041,1.42,1.48],[-1.187,.716,1.398]],
 ['Aft cabin',[-.692,1.227,2.334],[-.617,.779,3.928]]
]

// A fixed enamel face and three moving hands on the port bulkhead.
function shipsClock(p,{group,pin,rim,add,brass,dark,box,mat}){
 const body=group(p,-.994,1.68,-1.263)
 pin(body,brass,0,0,.022,.157,.052,.141).rotation.x=Math.PI/2
 rim(body,brass,0,0,.058,.138,.012)
 rim(body,dark,0,0,.049,.128,.003)
 const face=texture(512,512,g=>{
  g.translate(256,256)
  g.fillStyle='#fff8df';g.fillRect(-256,-256,512,512)
  g.fillStyle='#112035';g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<60;i++){
   g.rotate(Math.PI/30)
   g.fillRect(i%5?-2:-5,-242,i%5?4:10,i%5?14:26)
  }
  g.font='bold 66px Georgia,serif'
  for(let h=1;h<=12;h++)g.fillText(h,176*Math.sin(h*Math.PI/6),-176*Math.cos(h*Math.PI/6)+4)
  g.font='bold 28px Georgia,serif';g.fillText('JOY',0,-87)
 })
 add(body,mat(0xffffff,{map:face}),new T.CircleGeometry(.13,64),0,0,.05).name='Ship clock'
 const hand=(length,width,depth,m,name)=>{
  const pivot=group(body,0,0,depth)
  pivot.name=name
  box(pivot,m,0,(length-.018)/2,0,width,length+.018,.002)
  return pivot
 }
 const hour=hand(.078,.011,.054,dark,'Hour hand')
 const minute=hand(.113,.007,.057,dark,'Minute hand')
 const second=hand(.12,.003,.06,mat(0xbc2619),'Second hand')
 pin(body,brass,0,0,.063,.009,.009).rotation.x=Math.PI/2
 return seconds=>{
  hour.rotation.z=-seconds*Math.PI/21600
  minute.rotation.z=-(seconds%3600)*Math.PI/1800
  second.rotation.z=-(seconds%60)*Math.PI/30
 }
}

function navigation(p,j){
 const {mat,timber,teak,edge,brass,dark,navy,ivory,group,add,box,pin,panel}=j
 // The navigator sits facing outboard, just aft of the starboard settee.
 const table=group(p,1.162,0,1.097,-1.965)
 box(table,timber,0,.437,-.098,.775,.857,.436)
 box(table,teak,0,.85,0,.927,.082,.675,.023)
 for(const s of [-1,1])box(table,edge,s*.445,.899,0,.033,.066,.661)
 box(table,timber,0,.888,.319,.896,.044,.029)
 const console=group(table,0,1.103,-.074)
 console.rotation.x=-.32
 box(console,navy,0,0,0,.846,.409,.082,.032)
 for(const s of [-1,1])for(const y of [-.102,.102])pin(console,brass,s*.388,y,.048,.019,.025).rotation.x=Math.PI/2
 const screen=texture(960,440,()=>{})
 const g=screen.image.getContext('2d')
 panel(console,new T.MeshBasicMaterial({map:screen,toneMapped:false}),0,0,.045,.72,.33).name='Chart table'
 // Switch panel beside the navigator.
 const breakers=group(p,1.236,1.219,.495,-Math.PI/2)
 box(breakers,edge,0,0,0,.49,.331,.106)
 box(breakers,mat(0x303b44),0,0,.056,.451,.311,.019)
 for(let i=0;i<3;i++)for(let k=0;k<5;k++){
  const x=i*.145-.143,y=k*.054-.107
  box(breakers,ivory,x-.023,y,.067,.073,.014,.006)
  pin(breakers,brass,x+.038,y,.073,.016,.016).rotation.x=Math.PI/2
  box(breakers,dark,x+.038,y,.091,.018,.028,.02).rotation.x=.43
 }
 let last=-Infinity
 return (now,map,readings)=>{
  if(now-last<150)return
  last=now
  g.fillStyle='#061f2b';g.fillRect(0,0,960,440)
  if(map)g.drawImage(map,0,0,440,440)
  readings.forEach(([name,value],i)=>{
   g.fillStyle='#87cdd7';g.font='bold 34px sans-serif';g.fillText(name,490,46+i*140)
   g.fillStyle='#fff8dc';g.font='bold 76px monospace';g.fillText(value,490,126+i*140,441)
  })
  screen.needsUpdate=true
 }
}

export function saloon(scene,{scale=1,offset=0}={}){
 const room=new T.Scene()
 room.name='Saloon'
 scene.add(room)
 room.scale.setScalar(scale)
 room.visible=false
 const sole=new T.Group()
 sole.position.y=-.26
 room.add(sole)
 const j=joinery(sole)
 shell(sole,j)
 furniture(sole,j)
 const paint=navigation(sole,j)
 j.finish()
 const setClock=shipsClock(sole,j)
 const shade=cabinShade(sole)
 const doors=headDoors(sole,j)
 const sky=new T.HemisphereLight(0xfff6e4,0xecd2b7,1.13)
 room.add(sky)
 for(const z of [-3.63,-2.17,-.29,1.38,2.78]){
  const lamp=new T.PointLight(0xfff0da,2.9*scale*scale,2.95*scale)
  lamp.position.set(z>2?.19:-.182,2.019,z)
  sole.add(lamp)
 }
 const beam=new T.DirectionalLight(0xffffff)
 room.add(beam,beam.target)
 Object.assign(beam.shadow.camera,{left:-5.4,right:5.4,top:5.4,bottom:-5.4,near:.3,far:24})
 beam.shadow.mapSize.set(1024,1024)
 beam.shadow.normalBias=.012;beam.shadow.bias=-.0003;beam.shadow.radius=3
 const eye=new T.Vector3(),aim=new T.Vector3(),inverse=new T.Quaternion()
 return {
  room,paint,setClock,
  view(boat,cam,yaw,elev,at=0){
   const [name,from,to]=stations[at]
   doors(name)
   room.quaternion.copy(boat.quaternion)
   room.position.copy(boat.position).add(eye.set(0,0,offset).applyQuaternion(boat.quaternion))
   aim.fromArray(to).sub(eye.fromArray(from))
   cam.position.copy(sole.localToWorld(eye))
   cam.quaternion.copy(room.quaternion)
   cam.rotateY(Math.atan2(-aim.x,-aim.z)+yaw)
   cam.rotateX(Math.atan2(aim.y,Math.hypot(aim.x,aim.z))+elev)
  },
  // Draw the interior over the world. Waves cannot break through the sole
  // when heeled, and real scenery remains visible through every opening.
  render(renderer,cam,brightness,sun){
   const {autoClear,toneMappingExposure}=renderer
   room.visible=true
   shade()
   room.environment=scene.environment
   room.environmentIntensity=.37
   sky.intensity=.51+.812*brightness
   // Direct light can reach the sole through the actual ports and deck hatches.
   beam.castShadow=sun.castShadow
   beam.intensity=beam.castShadow?sun.intensity:0
   beam.color.copy(sun.color)
   beam.position.subVectors(sun.position,sun.target.position).applyQuaternion(inverse.copy(room.quaternion).invert()).setLength(12)
   renderer.autoClear=false
   renderer.toneMappingExposure=1
   try{
    renderer.clearDepth()
    renderer.render(room,cam)
   }finally{
    renderer.autoClear=autoClear
    renderer.toneMappingExposure=toneMappingExposure
   }
  }
 }
}
