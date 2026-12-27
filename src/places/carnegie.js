import * as T from 'three'
const {PI}=Math

// North Broad Street elevation, looking west. The reading room runs
// across the hill, with the entrance and portico projecting to the east.
export function carnegie({stairs,box,mesh,bar,orb,post,face,sign,gable,ground,bush,brick,stone,pane}){
 const buff=0xe2b480,red=0xac6b55,block=0x985a49,sill=0xa56b55,cap=0xddb494
 const roof=0x403531,dark=0x392b27,iron=0x282728,trim=0x562f23
 function wing(x,z,w,d,h){
  box(block,x,-.51,z,w+.14,4.54,d+.14,0,stone)
  box(sill,x,1.81,z,w+.36,.23,d+.36)
  box(buff,x,(1.89+h)/2,z,w,h-1.89,d,0,brick)
  box(trim,x,h-.12,z,w+.45,.21,d+.45)
  box(roof,x,h+.09,z,w+.84,.25,d+.84)
 }
 wing(0,-.32,20.5,8.56,7.25)
 wing(-.18,-6.94,12.3,4.82,7.19)
 wing(-.06,5.44,8.32,3.02,7.86)
 // Low roof, paired chimneys and alternating quoins.
 gable(buff,roof,0,7.45,-.33,8.82,1.35,20.78,PI/2)
 gable(buff,roof,-.18,7.4,-6.45,12.45,1.13,6.13)
 for(const s of [-1,1]){
  const x=s*9.05
  box(buff,x,8.27,-.54,.84,2.53,.95,0,brick)
  box(sill,x,9.55,-.54,1.01,.17,1.13)
  box(roof,x,9.66,-.54,1.13,.095,1.19)
  for(const [u,z] of [[s*10.04,3.96],[s*3.89-.06,6.95]]){
   for(let i=0;i<11;i++)box(i%2?block:red,u,2.18+.48*i,z,i%2?.49:.73,.43,.17)
  }
  for(const u of [5.65,8.42]){
   const f=face(u*s,3.96)
   f.sash(0,4.44,1.15,3.52,trim,sill,true)
   f.slab(sill,0,6.33,.08,1.56,.19,.25)
   f.slab(0x312927,0,1.01,.106,1.04,.71,.15)
  }
  const side=face(10.25*s,-.32,PI/2*s)
  for(const u of [-2.6,0,2.6])side.sash(u,4.44,1.16,3.52,trim,sill,true)
  face(-.06+s*2.82,6.95).sash(0,4.44,1.01,3.52,trim,sill,true)
 }
 for(const u of [-4.82,-2.41,0,2.41,4.82])face(-.18,-9.35,PI).sash(u,4.44,1.16,3.52,trim,sill,true)
 // Double oak doors beneath a broad transom.
 box(dark,0,4.02,7.023,2.22,4.5,.18)
 for(const s of [-1,1]){
  box(0x9a592e,s*.476,3.28,7.14,.926,2.83,.107)
  for(let i=0;i<5;i++)box(0xc08247,s*.476,2.263+i*.512,7.209,.756,.419,.063)
  bar(cap,[s*.155,2.88,7.266],[s*.155,3.33,7.266],.032)
 }
 box(0xb6b2a3,0,5.47,7.133,1.86,1.28,.084,0,pane)
 box(trim,0,5.48,7.19,1.89,.072,.066)
 box(trim,0,5.48,7.19,.071,1.29,.066)
 // Brownstone plinth, sandstone treads and split black railings.
 box(block,0,-.57,8.14,8.4,4.58,2.5,0,stone)
 box(cap,0,1.776,8.17,8.48,.166,2.61)
 const {n,run,rise,z:start,top,w}=stairs
 for(let i=0;i<n;i++){
  const z=start+run*(i+.5),y=top-rise*(i+1)
  box(0xc9b39a,0,y-1,z,w,2,run)
  box(0xead2b7,0,y-.047,z+.029,3.99,.092,run+.043)
  for(const s of [-1,1])box(sill,s*2.16,y-.969,z,.42,2.12,run,0,stone)
 }
 for(const s of [-1,1]){
  const x=s*2.16
  box(cap,x,2.048-rise*n/2,start+run*n/2,.48,.145,Math.hypot(run,rise)*n+.13).rotation.x=Math.atan2(rise,run)
  for(const y of [2.06,2.72])box(iron,s*3.1,y,9.32,2.07,.048,.05)
  for(let k=0;k<12;k++)post(iron,s*(2.12+.18*k),2.28,9.32,.024,.872)
 }
 for(const y of [2.009,2.59,2.72])bar(iron,[0,y,start],[0,y-rise*n,start+run*n],.036)
 for(let i=0;i<=n*2;i++)post(iron,0,2.23-rise*i/2,start+run*i/2,i%6?.019:.043,.98)
 // Four tapered Ionic shafts. Pairs of spiral volutes face the street.
 for(const x of [-3.63,-1.55,1.55,3.63]){
  const z=8.778
  box(red,x,1.956,z,.925,.21,.925)
  const profile=[[.448,2.05],[.448,2.121],[.38,2.18],[.368,2.24],[.4,2.29],[.345,2.34],
   [.299,6.915],[.332,6.95],[.333,7.03],[.403,7.058],[.432,7.197],[.396,7.28]]
  mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32),0xb67560,x,0,z)
  box(red,x,7.351,z,.956,.169,.873)
  for(const s of [-1,1]){
   const u=x+.338*s
   post(red,u,7.21,z,.18,.798,.18,20).rotation.x=PI/2
   mesh(new T.TorusGeometry(.144,.031,6,18),0xe0a88a,u,7.203,z+.401)
   orb(0xd69778,u,7.196,z+.415,.073,.077,.035,1)
  }
  for(let i=-3;i<=3;i++)orb(0xd89774,x+.083*i,7.123,z+.31,.036,.081,.038)
 }
 box(dark,0,7.637,8.025,8.79,.427,3.083)
 box(roof,0,7.957,8.083,9.015,.243,3.139)
 box(0x251e20,0,8.16,7.998,9.39,.182,3.53)
 for(let k=-22;k<=22;k++)box(0x805444,k*.193,8.05,9.696,.09,.139,.137)
 gable(buff,roof,0,8.238,6.67,9.17,2.143,5.92,0,brick)
 gable(red,trim,0,8.576,9.649,4.774,1.009,.095)
 post(iron,0,7.284,8.467,.145,.269)
 orb(0xffefba,0,7.09,8.467,.229,.2,.229,1)
 // Weathered board on the uphill edge of the lawn.
 const x=6.83,z=13.49,y=ground(x,z)
 for(const s of [-1,1]){
  const u=x+1.11*s
  box(0x514133,u,y+1.32,z,.168,3.51,.17)
  post(0x382e29,u,y+3.114,z,.11,.13)
  orb(0x524337,u,y+3.227,z,.102,.107,.102,1)
 }
 box(0x3d3633,x,y+1.747,z,2.15,2.309,.109)
 sign(x,y+1.75,z+.07,2.04,2.178,0,g=>{
  g.fillStyle='#27303a';g.fillRect(0,0,512,512)
  g.strokeStyle='#999080';g.lineWidth=4;g.strokeRect(9,9,494,494)
  g.fillStyle='#f7ebcf';g.textAlign='center'
  for(const [i,ch] of [...'BAYFIELD'].entries()){
   g.save();g.translate(256,309);g.rotate((i-3.5)*.226)
   g.font='bold 71px Georgia, serif';g.fillText(ch,0,-191);g.restore()
  }
  for(const [str,h,y] of [['CARNEGIE',62,253],['LIBRARY',83,338],['EST. 1897',36,436]]){
   g.font='bold '+h+'px Georgia,serif';g.fillText(str,256,y,468)
  }
 })
 for(const [u,l,r] of [[-7.9,6,1.26],[-5.74,6,.99],[-4.38,8.87,1.02],[5.84,6.25,.85],[9,6.41,1.37],[7.47,7.54,.91]])
  bush(u,ground(u,l)+r*.4,l,r)
}
