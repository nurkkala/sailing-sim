// Heights in metres and geographic coordinates from the table linked in CHARTS.md.
// The broad forms and roof treatments are modeled for views across Lake Harriet.
import * as T from 'three'
import {grid} from './sky.js'
const towers=[
 [44.975975,-93.272499,241.4], // IDS Center
 [44.976311,-93.268585,236.5], // Capella Tower
 [44.976795,-93.270966,236.3], // Wells Fargo Center
 [44.978111,-93.27282,203.6], // 33 South Sixth
 [44.973743,-93.270004,177.2], // Two22
 [44.977222,-93.267609,171], // US Bank Plaza I
 [44.977261,-93.249863,166.7], // Eleven on the River
 [44.977985,-93.270721,164.1], // 60 South Sixth
 [44.981483,-93.269318,159.3], // RBC Gateway
 [44.978176,-93.268028,153.5], // Fifth Street Towers II
 [44.97517,-93.269165,151.6], // 707 2nd Avenue South
 [44.97369,-93.276237,149.9], // Target Plaza South
 [44.977123,-93.273529,144.6], // PwC Plaza
 [44.981792,-93.263023,142.9], // The Carlyle
 [44.975662,-93.273842,142.5], // US Bancorp Center
 [44.973839,-93.272522,142.3], // 901 Marquette
 [44.974232,-93.267555,138.5], // SPS Tower
 [44.974468,-93.271515,136.6], // Foshay Tower
 [44.98304,-93.27680,127.4], // North Loop Green
 [44.977425,-93.266708,126.8], // CenturyLink Building
 [44.975819,-93.26664,123.2], // Hennepin County Government Center
 [44.978439,-93.271957,123.1], // 50 South Sixth
 [44.977753,-93.27343,119.4], // Minneapolis Marriott City Center Hotel
 [44.976341,-93.275162,117.6], // LaSalle Plaza
 [44.977222,-93.268753,114.8], // Canadian Pacific Plaza
 [44.969086,-93.280228,114.1], // LPM Apartments
 [44.969215,-93.248299,111.1], // McKnight Tower Apartments
 [44.978443,-93.268669,108.4], // Fifth Street Towers I
 [44.977608,-93.265188,103.9], // Minneapolis City Hall
 [44.981194,-93.26577,103.8], // 100 Washington Square
 [44.979885,-93.269112,101.7], // 365 Nicollet
 [44.970135,-93.276619,99.8], // Marquette Place Apartments
 [44.976667,-93.26764,97.9], // US Bank Plaza II
 [44.975567,-93.272957,97], // RSM Plaza
 [44.982704,-93.265114,96.2], // Churchill Apartments
 [44.979076,-93.268959,95], // 4Marq
 [44.98595,-93.257431,95], // La Rive Condominiums
 [44.97744,-93.269722,94.7], // Rand Tower
 [44.97073,-93.280334,94.2], // 110 Grant Apartments
 [44.971493,-93.272614,91.9], // IVY Hotel + Residences
 [44.985939,-93.253258,91.4], // The Expo
]
export const downtown=grid(...towers[2])
export function addSkyline(scene){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const g=canvas.getContext('2d')
 g.fillStyle='#96a5b2';g.fillRect(0,0,256,512)
 for(let y=0;y<512;y+=10)for(let x=0;x<256;x+=16){
  g.fillStyle=(x*7+y*13)%29<12?'#fafcff':'#e3ecf6'
  g.fillRect(x,y,14,8)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const blocks=[]
 function block(x,z,base,top,w,d,color){
  blocks.push([x,(top+base)*.5,z,w,top-base,d,color])
 }
 const glass=[0x344e68,0x68849b,0xe6c697,0x887d72,0x6e7987,0x466480,0x8a969b]
 towers.forEach(([lat,lon,h],i)=>{
  const [x,z]=grid(lat,lon)
  // Downtown grades are slightly higher than lake level.
  const base=6,top=base+h,color=glass[i%glass.length]
  const w=30+(i*13)%19,d=34+(i*7)%21
  if(i===0){ // IDS Center, chamfered profile and rooftop antennas
   block(x,z,base,top,52,40,color);block(x,z,base,top,40,52,color)
   for(const offset of [-9,9])block(x+offset,z,top,top+29,1.8,1.8,0x445767)
  }else if(i===1){ // Capella Tower's curved crown
   block(x,z,base,top-20,49,42,color)
   const crown=new T.Mesh(new T.CylinderGeometry(25,25,22,30,1,true,-2,4.7),
    new T.MeshLambertMaterial({color:0xb4c8d1,side:T.DoubleSide}))
   crown.position.set(x,top-11,z);scene.add(crown)
  }else if(i===2){ // Wells Fargo Center's terraced top
   block(x,z,base,top-36,50,55,color)
   for(let k=0;k<4;k++)block(x,z,top-36+9*k,top-27+9*k,42-9*k,47-9*k,color)
  }else{
   block(x,z,base,top,w,d,color)
   if(i%3===1)block(x,z,top,top+4,w*.46,d*.55,0x858481)
  }
 })
 const city=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({map}),blocks.length)
 const o=new T.Object3D()
 blocks.forEach(([x,y,z,w,h,d,color],i)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=.53;o.updateMatrix()
  city.setMatrixAt(i,o.matrix);city.setColorAt(i,new T.Color(color))
 })
 scene.add(city)
}
