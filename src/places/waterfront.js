import * as T from 'three'
const {PI,sin,cos}=Math

// The Bayfield Inn is seen broadside from the dock. Its dining room
// projects toward the park. The terrace is just above the dining room.
export function hotel({box,bar,mesh,face,post,bush,ground,sign,pane,brick}){
 const red=0x9b513e,white=0xfff8ec,blue=0x0861ae,rail=0xe2eaeb,iron=0x26363c
 // South guest wing, two storeys and a continuous balcony.
 box(red,-8.12,2.889,3.118,20.58,8.463,17.601,0,brick)
 box(white,-8.12,7.118,3.118,21.16,.376,18.116)
 box(0x4c4642,-8.12,7.346,3.118,21.19,.103,18.156)
 const rooms=face(-8.12,11.922)
 for(const s of [-1,1]){
  const y=3.574+1.661*s
  for(let i=-2.5;i<=2.5;i++){
   rooms.sash(i*3.374,y,1.841,1.808,white)
   rooms.slab(white,i*3.374,y,.168,.059,1.81,.066)
  }
 }
 rooms.slab(white,0,3.577,.563,20.85,.219,1.473)
 for(let i=-3;i<=3;i++)rooms.slab(white,i*3.375,5.172,1.087,.105,3.506,.112)
 rooms.slab(white,0,4.655,1.133,20.73,.081,.087)
 for(let i=-51;i<=51;i++)rooms.slab(rail,i*.201,4.146,1.133,.038,.902,.036)
 // Rear wing and entrance facing Rittenhouse.
 box(red,13.048,3.135,-.724,21.974,7.904,17.162,0,brick)
 box(white,13.048,7.182,-.724,22.247,.277,17.667)
 box(0x423b37,13.048,7.376,-.724,22.401,.177,17.718)
 box(red,7.09,2.016,-11.626,7.715,6.491,4.838,0,brick)
 box(red,-19.952,1.41,-.4,3.758,5.266,9.362,0,brick)
 box(red,-22.847,1.372,.011,2.731,5.202,6.412,0,brick)
 const avenue=face(24.044,-.747,PI/2)
 for(let i=-2;i<=2;i++){
  avenue.sash(i*3.313,5.382,1.674,1.776,white)
  if(i)avenue.sash(i*3.313,2.149,2.313,2.116,white)
 }
 avenue.slab(iron,0,1.863,.069,2.96,2.719,.137)
 for(const s of [-1,1])avenue.slab(white,.71*s,1.928,.185,1.279,2.108,.089,pane)
 avenue.slab(white,0,3.748,.35,17.374,.201,1.26)
 avenue.slab(0x224474,0,3.582,1.016,6.426,.754,.147)
 sign(25.172,3.612,-.747,5.996,.627,PI/2,g=>{
  g.textAlign='center';g.fillStyle='#fff6d3';g.font='bold 379px Georgia,serif'
  g.fillText('THE BAYFIELD INN',256,391,494)
 })
 // Glassed-in dining room and a view up to the open deck.
 box(white,13.022,1.277,10.918,21.958,5.232,6.114)
 box(white,13.032,4.012,10.937,22.348,.276,6.542)
 // Decking sits on the fascia. An overlap flashes from City Dock.
 box(0xb99774,13.04,4.19,10.951,22.105,.08,6.21)
 const dining=face(13.032,13.976)
 for(const s of [-1,1]){
  const end=face(13.022+s*10.979,10.918,s*PI/2)
  for(const x of [-1.879,0,1.879]){
   end.slab(0xe1f1ff,x,1.864,.092,1.725,2.353,.114,pane)
   end.slab(white,x,2.511,.18,1.784,.084,.073)
  }
 }
 for(let i=-5;i<=5;i++){
  const x=i*1.978
  dining.slab(0xe1f1ff,x,1.673,.089,1.809,2.76,.096,pane)
  dining.slab(white,x,2.618,.182,1.865,.093,.076)
  dining.slab(white,x,1.649,.178,.065,2.74,.075)
 }
 for(let i=-2;i<=2;i++)face(13.029,7.871).sash(i*4.2,5.614,2.8,1.67,white)
 for(let i=0;i<17;i++)post(white,2.227+1.345*i,4.77,14.015,.055,1.155)
 box(white,13.031,5.311,14.015,21.838,.096,.115)
 for(const s of [-1,1]){
  const x=13.03+10.813*s
  box(white,x,5.311,11.015,.095,.096,6.11)
  for(let i=0;i<=4;i++)post(white,x,4.77,8.015+1.385*i,.055,1.155)
 }
 for(let i=0;i<4;i++){
  const x=5.281+5.11*i,z=11.816
  post(iron,x,5.67,z,.049,2.933)
  post(iron,x,5.01,z,.745,.092,.745,18)
  const shade=mesh(new T.ConeGeometry(2.229,.826,8),blue,x,6.979,z)
  shade.rotation.y=i*.75
  post(blue,x,6.536,z,2.229,.117,2.229,8).rotation.y=i*.75
  post(iron,x,7.424,z,.066,.19)
  for(let k=0;k<4;k++){
   const a=k*PI/2,u=x+sin(a),l=z+cos(a)
   post(iron,u,4.508,l,.06,.56)
   box(iron,u,4.748,l,.576,.081,.549,a)
   box(iron,u+sin(a)*.217,5.047,l+cos(a)*.217,.596,.514,.074,a)
  }
 }
 for(let i=0;i<22;i++){
  const x=-15+i*1.748,l=x>1?15.21:13.391
  if(x>-.8&&x<5)continue
  bush(x,ground(x,l)+.279,l,.734,0x59742a,i%3?0xffde73:0xdc5241)
 }
 // Park benches look out toward the City Dock.
 for(const x of [-9.2,12.32]){
  const z=22.1,y=ground(x,z)
  for(const l of [-.187,0,.187])box(0x886146,x,y+.476,z+l,2.018,.066,.161)
  for(const v of [.724,.914])box(0x886146,x,y+v,z-.216,2.015,.153,.062)
  for(const s of [-1,1]){
   bar(iron,[x+s*.831,y-.122,z-.188],[x+s*.831,y+1.03,z-.217],.032)
   post(iron,x+s*.831,y+.257,z+.18,.036,.724)
  }
 }
}

// Low corrugated building, red metal roof, mast and radio tower.
export function station({box,post,face,bar,sign,siding}){
 const red=0xac281f,white=0xf2f2e6,gray=0x7a8483
 box(white,0,1.783,0,30.275,4.132,12.534,0,siding)
 box(red,0,4.61,0,30.401,1.692,12.634)
 for(const s of [-1,1]){
  box(red,0,4.077,6.582*s,31.185,1.494,.091).rotation.x=-s*.447
  box(red,15.516*s,4.073,0,.085,1.487,13.812).rotation.z=s*.463
 }
 const f=face(0,6.276)
 for(const x of [-12.94,-9.32,-5.94,-2.74,6.277,9.431,12.96])f.sash(x,1.785,1.213,1.711,gray)
 f.slab(gray,1.458,1.367,.116,2.123,2.726,.133)
 for(const x of [.943,1.97])f.slab(0x2b454d,x,1.917,.208,.762,1.056,.087)
 for(const u of [4.69,11.219])box(0x293032,u,1.367,8.47,.179,2.978,.181)
 box(0x283239,7.95,1.734,8.471,6.596,1.876,.152)
 sign(7.95,1.736,8.569,6.413,1.732,0,g=>{
  g.fillStyle='#fffde8';g.fillRect(0,0,512,512)
  g.fillStyle='#b92e24';g.beginPath();g.moveTo(0,512);g.lineTo(56,0);g.lineTo(103,0);g.lineTo(47,512);g.fill()
  g.fillStyle='#1e3444';g.textAlign='center';g.font='bold 136px sans-serif'
  g.fillText('U.S. COAST GUARD',302,207,386)
  g.font='bold 102px sans-serif';g.fillText('STATION BAYFIELD',297,341,339)
  g.font='bold 61px sans-serif';g.fillText('WISCONSIN',297,441,193)
 })
 post(white,12.02,6.687,8.317,.116,13.416,.057)
 box(white,12.02,11.45,8.317,4.789,.074,.071)
 for(const s of [-1,1]){
  bar(gray,[12.02+s*2.344,11.45,8.317],[12.02,12.968,8.317],.012)
  bar(gray,[-12+s*.739,0,-5],[-12+s*.195,16.988,-5],.047)
  for(let i=0;i<14;i++)bar(gray,[-12+s*(.746-i*.036),i*1.158,-5],[-12-s*(.717-i*.036),i*1.158+1.154,-5],.019)
 }
 post(white,-12,17.056,-5,.493,.558)
}

// The two small landing buildings use the mapped dimensions and a simple
// gable. Their finishes are illustrative.
export function landingHouse({box,face,gable,pane,siding,stone},b){
 const w=b.d,d=b.w,tint=b.kind==='booth'?0xf4e9d2:0x87a8af
 box(0x857365,0,-.79,0,w+.18,1.937,d+.18,0,stone)
 box(tint,0,1.679,0,w,3.286,d,0,siding)
 gable(tint,0x39424a,0,3.322,0,d,1.438,w,PI/2,siding)
 box(0xffedce,0,3.312,0,w+.384,.182,d+.412)
 const front=face(0,d/2)
 front.slab(0x30525c,0,1.294,.098,1.153,2.234,.253)
 front.slab(0xffffff,0,1.661,.247,.871,1.075,.073,pane)
 front.slab(0xc8c3b8,0,.143,.471,1.545,.192,.925)
 for(const s of [-1,1]){
  for(let i=0;i<(w>6?2:1);i++)front.sash(s*(w*(.278+i*.145)),1.811,1.234,1.379,0xfff1e1)
  const side=face(s*w/2,0,s*PI/2)
  for(const u of [-.233,.233])side.sash(u*d,1.628,1.14,1.356,0xfff1e1)
 }
}
