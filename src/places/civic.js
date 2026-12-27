import * as T from 'three'
const {PI,sin,cos}=Math

// Five bays of brownstone. The original courthouse has a raised basement,
// a projecting centre gable and an arch above the doors.
export function courthouse({box,face,post,mesh,bar,gable,stone,brick,stairs}){
 const rock=0xc58065,band=0xc08a75,trim=0x533b33,roof=0x483b34
 for(const [x,z,w,d,h] of [[0,0,22.34,18.2,10.3],[-.12,0,10.8,19.1,10.57]]){
  box(rock,x,(h-3.6)/2,z,w,h+3.6,d,0,stone)
  for(const y of [1,5.58,9.83])box(band,x,y,z,w+.15,.193,d+.18)
  box(roof,x,h,z,w+.51,.265,d+.58)
 }
 gable(rock,roof,0,10.409,0,18.32,2.582,22.63,PI/2)
 gable(rock,roof,-.12,10.694,0,10.97,2.716,19.59,0,stone)
 for(const s of [-1,1]){
  const f=face(-.12,9.56*s,s>0?0:PI)
  for(const u of [-8.478,-3.596,0,3.596,8.478]){
   const wall=Math.abs(u)>6?face(-.12,9.104*s,s>0?0:PI):f
   wall.arch(u,6.118,1.479,3.027,trim)
   if(u||s<0){
    wall.arch(u,1.91,1.462,2.807,trim)
    wall.arch(u,-.772,1.399,1.247,trim)
   }else{
    wall.arch(0,1.122,1.8,3.749,trim,true)
    wall.slab(0x243b41,0,2.633,.16,1.61,2.484,.07)
    wall.slab(band,0,2.6,.213,.098,2.91,.064)
    wall.slab(band,0,5.027,.278,2.994,.181,.592)
    for(const x of [-1.29,1.29])wall.slab(band,x,3.074,.174,.274,3.819,.276)
   }
   for(const k of [-1,1])wall.slab(band,u+k*1.57,7.881,.075,.142,3.606,.126)
  }
  const side=face(s*11.17,0,s*PI/2)
  for(const x of [-7.1,-3.55,0,3.55,7.1]){
   side.arch(x,1.91,1.47,2.87,trim)
   side.arch(x,6.127,1.473,3.039,trim)
  }
  post(trim,-.12,11.587,s*9.827,.435,.131,.435,24).rotation.x=PI/2
  mesh(new T.TorusGeometry(.491,.111,6,28),band,-.12,11.587,s*9.912)
  for(const x of [-4.46,4.46]){
   box(0xd58c63,x,12.83,s*3.2,.884,3.27,1.124,0,brick)
   for(const y of [13.98,14.47])box(band,x,y,s*3.2,1.046,.186,1.337)
  }
 }
 const {w,n,z,run,top,rise,end}=stairs
 box(rock,0,top-.14,9.963,w+.16,.28,.837,0,stone)
 for(let i=0;i<n;i++){
  const l=z+(i+.5)*run,y=top-rise*(i+1)
  box(0xc1b2a4,0,y-.129,l,w,.259,run+.014)
  for(const s of [-1,1])post(trim,s*1.377,y+.428,l,.023,.938)
 }
 for(const s of [-1,1]){
  const x=s*1.377
  bar(trim,[x,top+.83,z],[x,top+.83-rise*n,end],.055)
  box(rock,x,top-.385-n*rise/2,(end+z)/2,.303,.529,n*Math.hypot(run,rise)+.201,0,stone).rotation.x=Math.atan2(rise,run)
  box(rock,x,top-.826,z,.319,1.65,.368,0,stone)
 }
}

function cross({box},x,y,z,r){
 box(0xffefce,x,y,z,.081*r,1.58*r,.116*r)
 box(0xffefce,x,y+.254*r,z,.937*r,.077*r,.121*r)
}

export function holyFamily(parts){
 const {box,face,post,mesh,bar,gable,stone}=parts
 const rock=0xb66c54,base=0x8c4d3f,trim=0xe5d3ab,roof=0x534d45
 box(base,0,-.315,2.838,15.77,5.032,21.239,0,stone)
 box(rock,0,5.292,2.838,15.56,6.331,21.149,0,stone)
 gable(rock,roof,0,8.434,2.84,15.7,6.51,21.31,0,stone)
 box(rock,0,3.57,-10.98,9.63,10.17,6.78,0,stone)
 gable(rock,roof,0,8.594,-10.97,9.68,3.854,7.16,0,stone)
 for(const s of [-1,1]){
  const side=face(7.78*s,2.84,s*PI/2)
  for(let i=-2;i<=2;i++)side.arch(i*3.785,3.17,1.35,3.572,trim)
  side.slab(base,0,2.4,.09,21.323,.205,.284)
  face(5.065*s,13.422).arch(0,5.349,1.156,2.78,trim)
  bar(trim,[s*7.949,8.365,13.667],[0,15.112,13.667],.118)
 }
 // Central tower, rose window and bell louvers on four sides.
 const z=12.072
 box(rock,.346,9.747,z,4.617,21.431,4.654,0,stone)
 for(const y of [9.7,14.242,20.436]){
  box(base,.346,y,z,4.943,.273,4.963,0,stone)
  box(trim,.346,y+.185,z,5.016,.093,5.065)
 }
 for(const s of [-1,1])for(const t of [-1,1])box(rock,.346+2.189*s,9.49,z+2.197*t,.528,21.532,.567,0,stone)
 for(let i=0;i<4;i++){
  const a=i*PI/2,f=face(.346+2.343*sin(a),z+2.343*cos(a),a)
  f.arch(0,10.491,1.152,2.446,trim)
  f.arch(0,15.055,1.84,3.962,trim)
  for(let k=0;k<13;k++)f.slab(trim,0,15.197+k*.233,.203,1.867,.143,.175).rotateX(.351)
  f.slab(trim,0,16.961,.291,.142,3.828,.123)
  for(let k=-5;k<=5;k++)f.slab(base,k*.395,19.981,.193,.188,.637,.289)
 }
 const f=face(.346,14.425)
 f.arch(0,1.739,2.187,4.914,base,true)
 for(const s of [-1,1]){
  f.slab(trim,s*.514,3.342,.191,1.004,3.192,.096)
  f.slab(0x314147,s*.514,3.887,.253,.75,1.694,.055)
  bar(base,[.346,7.433,14.726],[.346+s*1.832,5.851,14.726],.121)
 }
 post(0x334656,.346,8.224,14.518,.922,.195,.922,32).rotation.x=PI/2
 mesh(new T.TorusGeometry(.852,.076,7,32),trim,.346,8.224,14.667)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  const petal=mesh(new T.TorusGeometry(.242,.045,6,18),trim,.346+.478*sin(a),8.224+.478*cos(a),14.708)
  petal.scale.y=1.49;petal.rotation.z=-a
 }
 for(let i=0;i<4;i++)box(base,.346,1.632-.182*i,14.581+.344*i,3.422,.248,.45)
 post(roof,.346,21.74,z,3.853,2.37,2.717,4).rotation.y=PI/4
 post(roof,.346,25.721,z,1.932,6.541,.054,8)
 cross(parts,.346,29.596,z,.99)
}

// Christ Episcopal, white board-and-batten siding and pierced bargeboards.
export function chapel(parts){
 const {box,post,mesh,bar,face,ground,gable,bush,stone}=parts
 const white=0xfffaf0,batten=0xe9e2d6,roof=0x495656,red=0xa02129
 function cottage(x,y,z,w,h,d){
  gable(white,roof,x,y,z,w,h,d)
  const l=z+d/2+.159
  for(const s of [-1,1]){
   bar(white,[x,y+h,l],[x+s*(w/2+.12),y-.11,l],.133)
   const n=Math.round(w*1.13)
   for(let i=1;i<n;i++){
    const u=x+w/2*s*i/n,v=y+h*(1-i/n)
    const trim=mesh(new T.TorusGeometry(.183,.05,6,16),white,u,v-.207,l)
    trim.scale.y=1.3
    if(i%2)post(white,u,v-.335,l,.055,.795)
   }
  }
 }
 box(0xae7257,.1,-.512,.684,10.706,3.096,13.624,0,stone)
 box(white,.1,3.076,.684,10.456,4.266,13.637)
 for(let i=-11;i<=11;i++)box(batten,.1+i*.45,3.141,7.53,.064,4.113,.082)
 cottage(.1,5.209,.684,10.698,5.544,13.856)
 cross(parts,.1,11.31,7.602,.931)
 for(const s of [-1,1]){
  const side=face(.1+s*5.228,.68,PI/2*s)
  for(let i=-2;i<3;i++)side.arch(i*2.53,1.93,.938,2.527,0x958e7e)
 }
 const x=-4.5,z=7.42
 box(white,x,5.58,z,3.342,11.164,3.557)
 for(const y of [1.21,7.3,10.207,11.11])box(batten,x,y,z,3.63,.179,3.822)
 for(let i=0;i<4;i++){
  const a=i*PI/2,f=face(x+sin(a)*1.679,z+cos(a)*1.79,a)
  for(let j=-4;j<=4;j++)f.slab(batten,j*.356,4.261,.023,.057,5.998,.071)
  f.arch(0,7.579,1.263,2.046,batten)
  for(let k=0;k<11;k++)f.slab(white,0,7.659+.15*k,.217,1.252,.102,.124).rotateX(.428)
  for(const s of [-1,1])f.rod(white,[0,10.364,.22],[s*1.046,9.411,.22],.109)
 }
 post(roof,x,11.905,z,2.846,1.531,1.724,4).rotation.y=PI/4
 post(roof,x,14.855,z,1.731,4.489,.06,4).rotation.y=PI/4
 cross(parts,x,17.593,z,.799)
 // Projecting entrance porch.
 box(white,-.12,2.073,8.404,4.114,3.487,1.953)
 cottage(-.12,3.806,8.424,4.204,2.245,2.243)
 face(-.12,9.397).arch(0,.719,1.919,2.719,red,true)
 for(let i=0;i<5;i++)box(0xbf9c85,-.12,.622-i*.186,9.73+.324*i,3.019,.234,.48)
 for(const s of [-1,1]){
  const u=-.12+1.311*s
  bar(0x352831,[u,1.607,9.54],[u,.654,11.169],.041)
  for(const l of [9.637,11.103])post(0x352831,u,1.009-(l-9.637)*.572,l,.035,1.057)
  for(let i=0;i<5;i++){
   const a=s*(2.816+i*1.03),l=9.791+.34*cos(i)
   bush(a,ground(a,l)+.341,l,.772,0x376b31,i%2?0xe89cbb:null)
  }
 }
}
