import * as T from 'three'
import {texture} from './joinery.js'

const {PI}=Math
export function furniture(p,j){
 const {mat,timber,teak,edge,ivory,white,linen,blue,navy,wine,dark,brass,steel,glow,group,add,box,pin,rim,panel,locker}=j
 function light(o,x,y,z){
  pin(o,brass,x,y,z,.058,.025).rotation.x=PI/2
  pin(o,brass,x,y,z+.057,.012,.107).rotation.x=PI/2
  pin(o,brass,x,y-.015,z+.118,.057,.084,.036).rotation.x=-.39
  pin(o,glow,x,y-.051,z+.132,.049,.009).rotation.x=-.39
 }
 function pillow(o,m,x,y,z,w,h,d,tilt,angle=0){
  const a=group(o,x,y,z,angle)
  a.rotation.x=tilt
  // Stuffed centre and tapered seams.
  const g=new T.BoxGeometry(2,2,2,20,16,3),v=g.attributes.position
  for(let i=0;i<v.count;i++){
   const u=v.getX(i),b=v.getY(i),depth=v.getZ(i)
   const fill=(1-u*u)*(1-b*b)
   const crease=.032*Math.sin(b*19+u*2)*u**6
   v.setXYZ(i,u*w*.5*(.949+.051*b*b),b*h*.5*(.932+.068*u*u),d*depth*(.051+.472*Math.sqrt(fill)+crease))
  }
  g.computeVertexNormals()
  add(a,m,g,0,0,0)
 }
 // Two settees. The starboard one turns inboard beside the folded table.
 for(const s of [-1,1]){
  const row=group(p,s*1.18,0,-.287,-s*PI/2)
  box(row,edge,0,.21,0,1.94,.406,.78)
  for(const t of [-1,1]){
   const x=t*.475
   box(row,timber,x,.244,.391,.924,.29,.022)
   box(row,teak,x,.26,.409,.837,.183,.024,.01)
   pin(row,brass,x,.269,.431,.021,.028).rotation.x=PI/2
   box(row,linen,x,.485,.057,.946,.172,.754,.05).name='Berth'
   box(row,linen,x,.753,-.212,.948,.51,.165,.059).rotation.x=-.18
   box(row,linen,x,.969,-.167,.946,.117,.15,.031).rotation.x=-.18
  }
  box(row,teak,0,1.064,-.25,1.952,.054,.43)
  box(row,edge,0,1.099,-.042,1.95,.055,.028)
  box(row,edge,0,1.224,-.354,1.91,.23,.059)
  for(const x of [-.94,-.42,.42,.94])box(row,teak,x,1.216,-.218,.038,.253,.327)
  for(const x of [-.68,.68])locker(row,x,1.22,-.102,.464,.23)
  for(let k=0;k<8;k++){
   const h=.134+.061*Math.sin(k*4)**2
   box(row,[blue,wine,ivory,navy][k%4],k*.058-.312,1.093+h/2,-.221,.05,h,.194)
   box(row,brass,k*.058-.312,1.132,-.122,.05,.008,.004)
  }
  light(row,-s*.642,1.56,.014)
  pillow(row,s===1?blue:white,-s*.674,.737,.073,.355,.345,.19,-.32,s*.35)
 }
 box(p,edge,.652,.207,-.966,.34,.41,.53)
 box(p,linen,.65,.484,-.966,.39,.17,.538,.049)
 box(p,linen,.77,.776,-1.145,.685,.46,.176,.067)
 box(p,blue,0,.026,-.195,.81,.018,1.67)
 for(const s of [-1,1])for(const a of [.69,.72,.783])box(p,linen,0,.037,-.195+s*a,.811,.005,.009)
 box(p,edge,.413,1.08,-1.228,.77,1.62,.067,.03)
 box(p,teak,.413,1.092,-1.182,.707,1.493,.043,.021)
 box(p,timber,.413,1.098,-1.147,.099,.81,.044,.019)
 box(p,timber,.413,1.488,-1.143,.363,.081,.052,.022)
 for(const x of [.172,.668])pin(p,brass,x,.358,-1.132,.014,.111).rotation.z=PI/2
 const name=texture(512,120,g=>{
  g.fillStyle='#142f3e';g.fillRect(0,0,512,120)
  g.strokeStyle='#debb7e';g.lineWidth=5;g.strokeRect(8,8,496,104)
  g.fillStyle='#ffdfae';g.font='74px Georgia, serif';g.textAlign='center';g.fillText('J O Y',256,86)
  for(const x of [69,443]){g.beginPath();g.arc(x,60,9,0,PI*2);g.fill()}
 })
 panel(p,mat(0xffffff,{map:name}),.413,1.667,-1.158,.424,.099)
 // Forward cabin. The starboard double follows the narrowing bow, with
 // enough space on its port side to reach the forward head.
 function wedge(m,y,h,points,r){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelSegments:3,bevelSize:r,bevelThickness:r})
  const o=add(p,m,geo,0,y,0)
  o.rotation.x=-PI/2
  return o
 }
 const berth=[[.085,-3.236],[.997,-3.236],[1.459,-1.381],[.164,-1.381],[-.063,-2.801]]
 wedge(timber,.025,.486,berth,.015)
 wedge(white,.571,.125,berth,.051)
 wedge(wine,.77,.059,[[-.002,-2.714],[1.124,-2.714],[1.469,-1.39],[.126,-1.39]],.037).name='V-berth'
 box(p,wine,.567,.853,-2.636,1.2,.072,.237,.033)
 for(const z of [-2.55,-2.597])box(p,linen,.566,.891,z,1.152,.006,.014)
 pillow(p,white,.32,.841,-3.007,.438,.347,.194,-1.17)
 pillow(p,white,.794,.841,-3.007,.461,.357,.194,-1.17,.06)
 for(const x of [.18,.887])light(p,x,1.269,-3.269)
 // Mast and locker faces stand just inside the forward doorway.
 pin(p,steel,.136,1.372,-1.459,.068,1.252)
 pin(p,brass,.136,.837,-1.459,.082,.046)
 box(p,timber,-1.135,.438,-2.28,.532,.862,1.9)
 box(p,teak,-1.115,.875,-2.28,.569,.055,1.916,.018)
 for(const z of [-1.615,-2.235,-2.855])locker(p,-.866,.475,z,.553,.611,PI/2)
 // Port aft double tucked beneath the cockpit.
 box(p,timber,-.451,.211,3.954,1.468,.396,1.698)
 box(p,linen,-.451,.506,3.954,1.479,.21,1.698,.061)
 box(p,blue,-.451,.653,3.629,1.483,.089,1.052,.042).name='Aft berth'
 for(const z of [4.031,4.074])box(p,linen,-.451,.698,z,1.462,.006,.017)
 for(const x of [-.803,-.121])pillow(p,white,x,.705,4.492,.628,.434,.191,-1.35)
 box(p,ivory,-.786,1.39,3.98,1.14,.238,1.715)
 box(p,timber,-.964,1.67,3.163,1.141,.64,.053)
 box(p,teak,-.763,1.285,3.12,1.196,.066,.065,.013)
 box(p,timber,-1.262,.523,2.643,.391,1.012,.739)
 locker(p,-1.074,.541,2.643,.546,.801,PI/2)
 light(group(p,-1.178,0,3.287,PI/2),0,1.105,0)

 function turned(o,m,x,y,z,profile){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40)
  return add(o,m,g,x,y,z)
 }
 function counter(o,x,y,z,w,d,centres){
  const edge=new T.Shape()
  edge.moveTo(-w/2,-d/2);edge.lineTo(w/2,-d/2);edge.lineTo(w/2,d/2);edge.lineTo(-w/2,d/2)
  for(const u of centres){
   const hole=new T.Path()
   hole.absarc(u-x,0,.169,0,PI*2,true)
   edge.holes.push(hole)
  }
  const g=new T.ExtrudeGeometry(edge,{depth:.045,bevelThickness:.008,bevelSize:.008,bevelSegments:2})
  add(o,ivory,g,x,y-.05,z).rotation.x=-PI/2
 }
 function basin(o,x,y,z,r){
  turned(o,steel,x,y,z,[[.186,.001],[.178,.012],[.161,.008],[.148,-.057],[.111,-.107],[.039,-.133],[.001,-.134]])
  pin(o,dark,x,y-.131,z,.024,.008)
  rim(o,steel,x,y-.125,z,.028,.004).rotation.x=PI/2
  const arc=new T.TorusGeometry(r*.534,.012,8,16,PI)
  add(o,steel,arc,x,y+.116,z-r*.531).rotation.y=PI/2
  pin(o,steel,x,y+.069,z-r*1.065,.012,.116)
  pin(o,steel,x,y+.103,z,.016,.054)
  for(const s of [-1,1]){
   pin(o,steel,x+s*.088,y+.036,z-r,.026,.078)
   pin(o,s===1?blue:wine,x+s*.088,y+.076,z-r,.009,.004)
  }
 }
 function head(o,name){
  box(o,ivory,0,.051,.48,1.19,.083,.935,.029)
  box(o,timber,.296,.419,.212,.53,.657,.413)
  counter(o,.296,.959,.223,.541,.469,[.296])
  locker(o,.296,.527,.423,.46,.646)
  box(o,timber,.296,.856,.414,.521,.146,.019)
  for(const s of [-1,1])box(o,timber,.296+s*.252,.821,.227,.026,.198,.383)
  basin(o,.296,.959,.223,.174)
  box(o,teak,.296,1.438,.027,.529,.626,.041,.02)
  box(o,steel,.296,1.398,.051,.47,.51,.012)
  box(o,teak,.296,1.107,.082,.52,.028,.172)
  box(o,ivory,-.268,.279,.118,.42,.368,.196,.052)
  turned(o,white,-.268,.09,.44,[[.142,0],[.135,.055],[.098,.123],[.103,.201],[.176,.301],[.195,.376],[.169,.39],[.133,.347],[.07,.184],[0,.174]]).scale.z=1.17
  pin(o,blue,-.268,.303,.44,.078,.008).scale.z=1.15
  const seat=rim(o,white,-.268,.494,.44,.159,.029)
  seat.rotation.x=PI/2;seat.scale.set(1,1.206,.567);seat.name=name
  const lid=pin(o,white,-.268,.708,.203,.184,.031)
  lid.scale.z=1.14;lid.rotation.x=PI/2-.129
  for(const s of [-1,1])pin(o,steel,-.268+s*.082,.496,.228,.016,.077).rotation.z=PI/2
  pin(o,steel,-.496,.406,.306,.016,.397)
  pin(o,dark,-.496,.602,.306,.022,.156).rotation.z=PI/2
  box(o,timber,-.268,1.114,.072,.477,.41,.125)
  locker(o,-.268,1.112,.136,.425,.372)
  const towel=group(o,-.58,0,.492,PI/2)
  pin(towel,brass,0,1.31,.042,.013,.42).rotation.z=PI/2
  box(towel,blue,0,1.131,.062,.269,.383,.042,.018)
  for(const y of [.983,1.016])box(towel,ivory,0,y,.084,.267,.012,.005)
  box(o,wine,0,.102,.81,.604,.017,.275)
 }
 head(group(p,0,0,-4.44),'Forward head')
 head(group(p,-1.483,0,1.471,PI/2),'Aft head')
 // U-shaped galley, looking aft. Two sinks and a gimballed stove.
 const galley=group(p,.95,0,3.66,PI)
 box(galley,timber,0,.49,.275,1.116,.945,.539)
 box(galley,ivory,0,.969,.275,1.132,.058,.559,.018)
 box(galley,teak,0,1.011,.539,1.12,.089,.03)
 locker(galley,.29,.506,.551,.476,.757)
 box(galley,timber,-.33,.5,1.006,.503,.955,.979)
 box(galley,ivory,-.33,.959,1.006,.539,.064,1.035)
 box(galley,timber,-.08,.402,1.828,1.023,.752,.535)
 box(galley,timber,-.08,.834,2.062,1.023,.223,.053)
 box(galley,timber,.395,.844,1.823,.048,.235,.527)
 counter(galley,-.08,.984,1.808,1.074,.56,[-.308,.15])
 for(const x of [-.308,.15])basin(galley,x,.984,1.808,.174)
 box(galley,teak,0,1.094,2.09,1.129,.28,.064)
 box(galley,steel,-.064,.688,.95,.054,.552,.696,.021)
 box(galley,dark,-.03,.652,.95,.025,.329,.592,.01)
 box(galley,steel,.026,.855,.95,.038,.03,.612)
 box(galley,dark,-.33,.993,.95,.461,.045,.661).name='Stove'
 for(const z of [.796,1.109]){
  rim(galley,steel,-.323,1.018,z,.127,.014).rotation.x=PI/2
  for(const s of [-1,1])box(galley,steel,-.323,1.024,z,.28,.018,.015).rotation.y=s*.704
  pin(galley,dark,-.021,.91,z,.031,.042).rotation.z=PI/2
 }
 box(galley,wine,.035,.71,.892,.027,.342,.243,.012)
 for(const x of [-.239,.229])locker(galley,x,1.503,.049,.454,.528)
}
