import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// A separate interior follows the hull. Its local negative Z points aft through the companionway.
export function saloon(scene,{scale=1,offset=0}={}){
 const room=new T.Group()
 room.name='Saloon'
 scene.add(room)
 room.scale.setScalar(scale)
 room.visible=false
 const {PI}=Math
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.77,side:T.DoubleSide})
 const timber=mat(0x874525),teak=mat(0xb26a39),edge=mat(0x522911),ivory=mat(0xf6ebce)
 const blue=mat(0x215369),navy=mat(0x102536),brass=mat(0xf2ba65)
 const grain=document.createElement('canvas')
 grain.width=512;grain.height=256
 const brush=grain.getContext('2d')
 brush.fillStyle='#fff4ec';brush.fillRect(0,0,512,256)
 for(let j=0;j<340;j++){
  brush.strokeStyle='rgba(79,32,11,'+(.08+.045*Math.sin(37*j))+')'
  brush.beginPath()
  for(let i=0;i<=512;i+=4)brush.lineTo(i,j*.76+2*Math.sin(i*.021+j*.04)+Math.sin(i*.05+j*.9))
  brush.stroke()
 }
 timber.map=teak.map=new T.CanvasTexture(grain)
 const glow=new T.MeshBasicMaterial({color:0xffebbb})
 function add(geo,m,x,y,z,parent=room){
  const o=new T.Mesh(geo,m)
  o.position.set(x,y,z)
  parent.add(o)
  return o
 }
 const block=(m,x,y,z,w,h,d,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const rail=(m,x,y,z,r,len)=>add(new T.CylinderGeometry(r,r,len,16),m,x,y,z)
 const width=1.46,length=4.5
 for(let i=-8;i<=8;i++)block(i%2?timber:teak,i*.17,.08,0,.164,.07,length)
 block(ivory,0,2.08,0,3,.1,length)
 block(timber,0,1,2.23,3,2,.06)
 for(const z of [-1.96,-1.16,-.36,.44,1.24,2.04]){
  block(timber,0,2.01,z,3,.07,.08)
  block(glow,0,1.96,z,.36,.03,.06)
 }
 for(const side of [-1,1]){
  const x=side*width
  block(timber,x,.62,0,.08,1.24,length)
  block(ivory,x,1.88,0,.08,.32,length)
  for(const y of [1.24,1.73])block(teak,x*.97,y,0,.11,.065,length)
  // Gaps between the stiles are open to the actual scene.
  for(let i=0;i<=5;i++){
   const z=-2.25+i*.9
   block(ivory,x,1.48,z,.08,.49,.24)
   for(const end of [-1,1])block(brass,x*.97,1.48,z+.12*end,.09,.45,.026)
  }
  block(timber,side*.94,1.04,-2.25,1.04,2,.1)
  block(teak,side*.45,1.05,-2.18,.08,2,.12)
  block(blue,side*1.04,.54,-.55,.7,.18,2.68,.075).name='Berth'
  block(teak,side*1.04,.29,-.55,.7,.35,2.68)
  block(blue,side*1.33,.85,-.55,.15,.54,2.68,.06).rotation.z=-side*.15
  block(ivory,side*.99,.7,-1.58,.52,.2,.43,.095).rotation.y=side*.2
  for(const z of [-1.35,-.6,.15]){
   block(edge,side*.68,.33,z,.04,.24,.7)
   block(timber,side*.65,.33,z,.03,.21,.66)
   block(brass,side*.62,.35,z,.04,.03,.15)
  }
  rail(brass,side*.36,.96,-1.95,.024,1.55)
 }
 block(teak,0,.54,-2.23,.92,1.07,.06)
 for(let i=0;i<5;i++)block(timber,0,.22+i*.205,-1.3-i*.19,.74,.064,.19)
 // Locker doors and brass latches on the aft bulkhead.
 for(const side of [-1,1]){
  const x=side*.96
  block(edge,x,1.41,-2.18,.64,.7,.05)
  block(teak,x,1.41,-2.14,.59,.65,.04)
  for(let i=0;i<6;i++)block(timber,x,1.32+i*.057,-2.109,.45,.037,.043).rotation.x=.4
  rail(brass,x,1.17,-2.085,.046,.046).rotation.x=PI/2
 }
 const lamp=new T.PointLight(0xffdda7,4,4)
 lamp.position.set(0,1.87,.64)
 room.add(lamp)
 // Chart table with fiddles, a recessed screen and brass controls.
 block(timber,0,.49,-.24,.6,.74,.45)
 block(teak,0,.86,-.24,1.19,.09,.7,.026)
 for(const s of [-1,1])block(edge,s*.573,.93,-.24,.034,.074,.69)
 block(edge,0,.92,.105,1.16,.045,.028)
 const panel=new T.Group()
 panel.position.set(0,1.067,-.18)
 panel.rotation.x=-.32
 room.add(panel)
 add(new RoundedBoxGeometry(.91,.42,.085,2,.032),navy,0,0,0,panel)
 for(const s of [-1,1])for(const y of [-.11,.11])add(new T.CylinderGeometry(.025,.025,.025,18),brass,s*.41,y,.05,panel).rotation.x=PI/2
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=440
 const g=canvas.getContext('2d'),screen=new T.CanvasTexture(canvas)
 screen.colorSpace=T.SRGBColorSpace
 const lcd=add(new T.PlaneGeometry(.72,.33),new T.MeshBasicMaterial({map:screen}),0,0,.045,panel)
 lcd.name='Chart table'
 const eye=new T.Vector3()
 let last=-Infinity
 return {
  room,
  view(boat,cam,yaw,elev){
   room.quaternion.copy(boat.quaternion)
   room.rotateY(PI)
   room.position.copy(boat.position).add(eye.set(0,0,offset).applyQuaternion(boat.quaternion))
   cam.position.copy(room.localToWorld(eye.set(0,1.46,1.03)))
   cam.quaternion.copy(room.quaternion)
   cam.rotateY(yaw);cam.rotateX(elev)
  },
  paint(now,map,readings){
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
}
