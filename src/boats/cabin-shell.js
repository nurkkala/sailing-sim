import * as T from 'three'

// The coachroof and the inside liners share the same centres and clear radius.
export const portlights=[-2.46,-1.62,-.78,.06,.9]
export const portRadius=.126
export const hatches=[-2.15,-.28,.94]
const {PI}=Math
const hull=[[-4.5,.68],[-3.32,1.07],[-2.9,1.24],[-1.29,1.58],[.7,1.64],[2.24,1.52],[4.87,1.2]]
const house=[...hull.slice(0,3),[2.24,1.24],hull.at(-1)]

// Name, bulkhead position and yaw, half span, jambs, lintel and swing.
const heads=[
 ['Forward head',0,-3.32,0,1.09,-.765,.008,1.82,1],
 ['Aft head',-.543,1.48,PI/2,.76,-.395,.395,1.84,-1]
]

// Mount each door separately, after baking the stationary cabin's shadows.
// Swing out toward the lockers forward and clear of the stairs aft.
export function headDoors(p,j){
 const {timber,teak,edge,brass,dark,group,box,pin,finish}=j
 const leaves=heads.map(([name,x,z,angle,,lo,hi,h,s])=>{
  const jamb=group(p,x,0,z,angle)
  const hinge=group(jamb,s>0?lo+.027:hi-.027,0,.02)
  const w=hi-lo-.054,c=s*w/2
  box(hinge,edge,c,h/2+.024,0,w,h-.102,.036)
  for(const u of [-1,1])box(hinge,teak,c+u*(w/2-.039),h/2+.024,.022,.076,h-.108,.021,.006)
  for(const y of [.142,.878,h-.087])box(hinge,teak,c,y,.022,w-.152,.093,.022,.005)
  for(const [y,d] of [[.51,.598],[1.29,.664]]){
   box(hinge,timber,c,y,.018,w-.188,d,.022,.009)
   const panel=box(hinge,teak,c,y,.031,w-.238,d-.061,.014,.005)
   if(y>1)panel.name=name+' door'
  }
  // A backed vent keeps the slats opaque even at a low viewing angle.
  box(hinge,dark,c,.497,.041,w-.287,.292,.009)
  for(let i=0;i<9;i++)box(hinge,timber,c,.369+i*.032,.052,w-.285,.032,.019).rotation.x=.54
  for(const y of [.29,1.52])pin(hinge,brass,0,y,.029,.009,.092)
  for(const side of [-1,1]){
   pin(hinge,brass,s*(w-.066),.906,.034*side,.035,.035).rotation.x=PI/2
   pin(hinge,brass,s*(w-.066),.906,.057*side,.015,.062).rotation.x=PI/2
   box(hinge,brass,s*(w-.11),.906,.088*side,.123,.023,.026,.01)
  }
  finish(hinge)
  for(const o of hinge.children)o.castShadow=o.receiveShadow=true
  return [name,hinge,-s*PI/2]
 })
 return view=>{
  for(const [name,hinge,open] of leaves)hinge.rotation.y=view===name?open:0
 }
}

export function shell(p,j){
 const {mat,timber,teak,edge,ivory,brass,dark,steel,glow,group,add,box,pin,rim,span}=j
 function outline(stations){
  const pts=stations.map(([z,w])=>new T.Vector2(w,z))
  return new T.Shape([...pts,...pts.slice().reverse().map(({x,y})=>new T.Vector2(-x,y))])
 }
 // Keep the hatch openings clear right through the headliner.
 const roof=outline(house)
 for(const z of hatches){
  const hole=new T.Path()
  hole.moveTo(-.32,z-.29);hole.lineTo(.32,z-.29);hole.lineTo(.32,z+.29);hole.lineTo(-.32,z+.29)
  roof.holes.push(hole)
  for(const s of [-1,1]){
   box(p,teak,s*.346,1.975,z,.06,.08,.68)
   box(p,timber,0,1.975,z+s*.315,.64,.08,.055)
   box(p,brass,.19*s,1.932,z+.31,.096,.018,.026)
  }
 }
 const liner=mat(ivory.color,{side:T.DoubleSide})
 add(p,liner,new T.ShapeGeometry(roof),0,2.0,0).rotation.x=PI/2
 // Teak sole with narrow holly inlays down the passage.
 add(p,mat(edge.color,{side:T.DoubleSide}),new T.ShapeGeometry(outline(hull)),0,-.012,0).rotation.x=-PI/2
 for(let i=-8;i<=8;i++){
  const z0=Math.abs(i)>5?-3.3:-4.47
  box(p,i%2?timber:edge,i*.127,0,(z0+4.82)/2,.124,.022,4.82-z0)
  box(p,teak,i*.127-.064,.006,(z0+4.82)/2,.005,.017,4.82-z0)
 }
 for(const [z,w] of [[-3.3,2.12],[-2.68,2.4],[-1.28,2.5],[.32,2.5],[1.68,2.5],[2.24,2.5],[3.51,2.44]]){
  box(p,timber,0,1.975,z,w,.066,.064)
  for(const s of [-1,1]){
   pin(p,brass,.92*s,1.934,z,.066,.025)
   pin(p,glow,.92*s,1.918,z,.052,.013)
  }
 }
 for(const s of [-1,1]){
  for(const [stations,y,h,m] of [[hull,.659,1.365,timber],[house,1.67,.67,ivory]]){
   for(let i=1;i<stations.length;i++){
    if(stations===house&&i===3)continue
    const [z,x]=stations[i-1],[v,u]=stations[i]
    span(p,m,[s*x,z],[s*u,v],y,h,stations===hull?.055:.058)
   }
  }
  box(p,ivory,1.41*s,1.346,-.3,.44,.042,5.1)
  box(p,teak,s*1.19,1.355,-.32,.09,.058,5.14)
  box(p,teak,s*1.21,1.968,-.32,.092,.063,5.16)
  box(p,teak,s*.67,1.891,-.4,.048,.045,4.35,.018)
  for(const z of [-2.36,-1.29,.32,1.67])box(p,timber,s*.67,1.94,z,.05,.076,.075)
  const side=group(p,s*1.215,0,0,-s*PI/2)
  const wall=new T.Shape()
  wall.moveTo(-2.9*s,1.36);wall.lineTo(2.24*s,1.36);wall.lineTo(2.24*s,2);wall.lineTo(-2.9*s,2)
  for(const z of portlights){
   const hole=new T.Path()
   hole.absarc(z*s,1.73,portRadius,0,2*PI,true)
   wall.holes.push(hole)
   const port=group(side,z*s,1.73,0)
   add(port,brass,new T.RingGeometry(portRadius,.18,48),0,0,.004)
   rim(port,brass,0,0,.01,.173,.009)
   rim(port,dark,0,0,.017,.132,.009)
   rim(port,brass,0,0,.026,.148,.012)
   const reveal=add(port,brass,new T.CylinderGeometry(portRadius,portRadius,.046,48,1,true),0,0,-.016)
   reveal.rotation.x=PI/2
   reveal.name='Portlight'
   for(let i=0;i<8;i++){
    const a=i*PI/4
    pin(port,steel,.164*Math.cos(a),.164*Math.sin(a),.01,.005,.008).rotation.x=PI/2
   }
   for(const a of [-1,1]){
    pin(port,brass,a*.073,.151,.025,.018,.061).rotation.z=PI/2
    pin(port,brass,a*.092,-.126,.033,.012,.063).rotation.x=PI/2
    box(port,brass,a*.092,-.126,.067,.018,.086,.018,.008).rotation.z=.57*a
   }
  }
  add(side,liner,new T.ShapeGeometry(wall,24),0,0,0)
 }
 box(p,timber,0,1,-4.48,1.4,2,.064)
 box(p,timber,0,.55,4.84,2.46,1.1,.073)
 for(const s of [-1,1])box(p,timber,.796*s,1.55,4.84,.85,.9,.073)
 // The passage to the forward cabin runs to port of the mast.
 function bulkhead(o,left,right,lo,hi,height){
  for(const [a,b] of [[left,lo],[hi,right]])if(b>a)box(o,timber,(a+b)/2,1,0,b-a,2,.055)
  box(o,timber,(hi+lo)/2,(height+2)/2,0,hi-lo,2-height,.058)
  for(const x of [lo,hi])box(o,teak,x,height/2,0,.062,height,.092,.014)
  for(const y of [.055,height])box(o,teak,(hi+lo)/2,y,0,hi-lo,.079,.092,.012)
 }
 bulkhead(group(p,0,0,-1.29),-1.216,1.216,-.81,-.014,1.88)
 for(const s of [-1,1])box(p,timber,1.395*s,.661,-1.29,.371,1.361,.055)
 for(const [,x,z,angle,span,lo,hi,h] of heads)bulkhead(group(p,x,0,z,angle),-span,span,lo,hi,h)
 for(const z of [.737,2.22]){
  box(p,timber,-.87,1,z,.697,2,.055)
  box(p,timber,-1.403,.661,z,.386,1.361,.055)
 }
 // From the foot of the companionway you can see the sky and horizon astern.
 for(const s of [-1,1]){
  box(p,teak,.38*s,1.01,2.22,.059,2,.121)
  box(p,timber,.383*s,.63,1.979,.062,1.44,.092).rotation.x=.44
  pin(p,brass,.386*s,1.22,1.87,.018,.99).rotation.x=.36
 }
 for(let i=0;i<5;i++){
  const z=1.749+i*.113,y=.24+i*.224
  box(p,teak,0,y,z,.735,.062,.184,.014)
  for(const b of [-1,0,1])box(p,edge,0,y+.032,z+b*.036,.64,.005,.012)
 }
 box(p,timber,0,.56,2.24,.75,1.13,.048)
 box(p,timber,.91,1,3.72,1.06,2,.08)
 for(const s of [-1,1])box(p,timber,.389*s,1.55,3.54,.05,.92,2.64)
 box(p,ivory,0,1.12,4.29,.77,.04,1.18)
 box(p,ivory,0,1.12,2.98,.77,.04,1.5)
 for(const s of [-1,1]){
  box(p,teak,s*.37,1.57,2.451,.044,.89,.057)
  box(p,teak,s*.333,1.137,3.536,.054,.052,2.57)
 }
 box(p,timber,0,1.166,4.64,.784,.127,.117)
}
