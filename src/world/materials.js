// Physically based finishes for the boats: metal, varnish, gelcoat and cloth that the sun shines through.
import * as T from 'three'
// Sails take light on the side facing the sun and glow with part of it on the other.
export function sunCloth(map){
 const cloth=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.82,envMapIntensity:.55})
 cloth.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
  #include <lights_fragment_end>
  #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=pow(max(0.,-dot(normal,directionalLights[0].direction)),.8)*directionalLights[0].color*diffuseColor.rgb*vec3(.27,.25,.21);
  #endif`)
 }
 cloth.userData.sail=true
 return cloth
}
let grain
// Fine streaks along the wood, light enough to tint any timber colour.
function timber(){
 if(grain)return grain
 const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=256
 g.fillStyle='#e8e0d6';g.fillRect(0,0,256,256)
 let s=91;const r=()=>(s=(s*16807)%2147483647)/2147483647
 for(let i=0;i<900;i++){
  g.fillStyle=r()<.7?'rgba(70,32,10,'+(.03+r()*.1)+')':'rgba(255,240,215,'+r()*.13+')'
  g.fillRect(0,r()*256,256,1+r()*2)
 }
 grain=new T.CanvasTexture(c);grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
 return grain
}
// Swap the models' plain Phong finishes for physical ones, sharing each between the parts that use it.
export function refinish(boat){
 const made=new Map(),ports=new Set(boat.userData.ports),panes=[]
 boat.traverse(o=>{
  const old=o.material
  if(!o.isMesh||Array.isArray(old))return
  const lit=!old.isMeshBasicMaterial&&!old.transparent
  o.castShadow=lit;o.receiveShadow=!old.isMeshBasicMaterial
  if(!old.isMeshPhongMaterial)return
  const {r,g,b}=old.color,hsl=old.color.getHSL({})
  const key=[old.color.getHex(),old.map?.uuid,old.side,old.vertexColors,old.opacity,old.specular.getHex(),ports.has(old)&&old.uuid].join()
  let next=made.get(key)
  if(!next){
   const metal=!old.map&&hsl.s<.16&&hsl.l>.2&&hsl.l<.75
   const wood=!old.map&&r>g&&g>b&&r>b*2.4&&hsl.s>.2&&hsl.l<.45&&g>b*1.25
   next=new T.MeshPhysicalMaterial({color:old.color.clone().multiplyScalar(wood?1.25:1),map:old.map||(wood?timber():null),side:old.side,vertexColors:old.vertexColors,transparent:old.transparent,opacity:old.opacity,
    metalness:metal?.4:0,roughness:metal?.3:wood?.5:old.map?.5:.42,envMapIntensity:metal?1.1:.7})
   // Varnish and gelcoat carry a thin gloss over the colour beneath.
   if(metal)next.color.lerp(new T.Color(hsl.l,hsl.l,hsl.l),.7)
   if(!metal&&!old.transparent){next.clearcoat=wood?.5:.3;next.clearcoatRoughness=.16}
   if(ports.has(old)){panes.push(next);next.roughness=.07;next.envMapIntensity=1.3}
   if(old.transparent)next.roughness=.05
   made.set(key,next)
  }
  o.material=next
 })
 if(panes.length)boat.userData.ports=panes
}
