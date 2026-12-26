// Old Rittenhouse Inn, see the exterior references in CHARTS.md. The veranda
// turns the southeast corner above Rittenhouse Avenue and North 3rd Street.
export function rittenhouse(b,{frame,boxes,ends,slopes,pane,random,height}){
 const put=frame(b),red=0x9e3631,cream=0xffefd0,ochre=0xe2b46b,stone=0x8e5547
 const slate=0x474043,dark=0x55312b
 const block=(tint,x,y,z,w,h,d,yaw=0)=>put(boxes,tint,x,y,z,w,h,d,yaw)
 const paneAt=(x,z,y,yaw=0,w=1.12,h=1.82)=>{
  const add=(list,color,u,v,l,width,high)=>put(list,color,x+Math.cos(yaw)*u+Math.sin(yaw)*l,y+v,z-Math.sin(yaw)*u+Math.cos(yaw)*l,width,high,.065,yaw)
  add(boxes,cream,0,0,.03,w+.22,h+.21)
  add(pane(),0x31454e,0,0,.079,w,h)
  add(boxes,cream,0,.03,.13,w,.075)
  add(boxes,cream,0,-h/2-.14,.12,w+.39,.09)
 }
 // Stone base, honey-colored parlor and a shingled upper storey.
 block(stone,-.5,-.9,-2.7,22.7,4.2,17.4)
 block(0xb27e51,-.5,2.86,-2.7,21.9,3.46,17.4)
 block(red,-.5,6.44,-2.7,21.9,3.75,17.4)
 for(let i=0;i<17;i++)block(0x822f2c,-.5,4.65+i*.21,-2.7,21.95,.032,17.46)
 function gable(x,y,z,w,d,r,yaw=0){
  put(ends,red,x,y,z,w,r,d,yaw)
  put(slopes,slate,x,y,z,w+.72,r*1.03,d+.8,yaw)
  block(cream,x,y-.05,z,w+.62,.24,d+.65,yaw)
  block(dark,x,y+.12,z,w+.84,.11,d+.84,yaw)
 }
 const side=Math.PI/2
 gable(-.5,8.35,-2.7,22,17.45,6.22)
 // A tall central dormer, small balcony and matching dormers either side.
 for(const x of [-7.15,-.75,5.78]){
  const wide=x===-.75,w=wide?5.1:2.68
  block(red,x,9.26,4.39,w,2.06,3.48)
  gable(x,10.38,4.39,3.6,w,wide?2.72:1.52,side)
  if(wide){
   for(const u of [-1.08,1.08])paneAt(x+u,6.18,9.34,0,1.17,1.4)
   block(cream,x,8.83,7.03,4.48,.09,.1)
   for(let k=-10;k<=10;k++)block(cream,x+k*.215,8.54,7.03,.048,.56,.048)
  }else paneAt(x,6.18,9.36,0,.94,1.58)
 }
 // Chamfered bays and the high window in the east gable.
 block(red,-.75,6.43,6.6,4.22,3.68,1.22)
 block(cream,-.75,8.15,6.81,4.38,.23,1.4)
 for(const x of [-8.2,-5.5,-1.8,.32,3.2,5.83])paneAt(x,x>=-2&&x<=1?7.22:6.04,6.42)
 block(red,9.36,6.4,4.9,3.9,3.68,3.9,Math.PI/4)
 paneAt(10.74,6.28,6.4,Math.PI/4)
 for(const z of [2.02,-1.3,-5.5,-8.37])paneAt(10.48,z,6.42,side)
 paneAt(10.55,-2.7,10.23,side,1.65,1.5)
 for(const x of [-8,-5.5,-3,3.7,6.43])paneAt(x,6.05,2.95,0,1.43,2.11)
 for(const z of [2,-1,-4,-7,-9.7])paneAt(10.46,z,2.96,side)
 block(dark,-.45,2.61,6.09,1.78,2.95,.19)
 paneAt(-.45,6.19,3,0,1.02,1.48)

 // Veranda, corner rail, stone piers, paired posts and hanging flower baskets.
 function porch(x,z,yaw,length,n){
  const p=frame({x:b.x+x,z:b.z+z,y:b.y,yaw})
  const part=(c,u,v,l,w,h,d)=>p(boxes,c,u,v,l,w,h,d)
  part(stone,0,-1,-1.43,length,4.26,3.23)
  part(cream,0,1.16,-1.43,length+.12,.2,3.37)
  part(slate,0,4.64,-1.43,length+.32,.16,3.75)
  part(cream,0,4.47,-1.43,length+.26,.2,3.6)
  part(dark,0,4.33,.18,length+.32,.087,.15)
  for(let i=0;i<=n;i++){
   const t=(i/n-.5)*length
   part(stone,t,1.55,0,.45,.98,.45)
   part(0xb88b66,t,2.05,0,.55,.12,.57)
   part(ochre,t,3.17,0,.165,2.36,.165)
   part(cream,t,4.25,0,.32,.19,.32)
   if(i===n)continue
   const pitch=length/n,mid=t+pitch/2
   if(yaw===0&&Math.abs(mid)<1.55)continue
   for(const v of [1.34,2.14])part(cream,mid,v,0,pitch,.092,.11)
   for(let j=1;j<13;j++)part(cream,t+j*pitch/13,1.73,0,.048,.77,.056)
   part(dark,mid,4,.09,.026,.73,.026)
   part(0x6b3727,mid,3.56,.09,.36,.24,.36)
   part(0x345022,mid,3.76,.09,.64,.32,.52)
   for(let k=0;k<7;k++)part(k%3?0xd33c41:0xffc85a,mid+random()*.62-.31,3.45+random()*.44,.37,.09,.12,.09)
  }
 }
 porch(-.68,9.55,0,16.2,7)
 porch(9.53,7.46,Math.PI/4,5.92,2)
 porch(11.62,-2.57,side,15.9,6)
 for(let i=0;i<10;i++){
  const z=9.86+i*.34,y=1.08-.218*i
  block(stone,-.68,y,z,2.55,.33,.42)
  block(0xc3a286,-.68,y+.16,z,2.63,.045,.42)
  for(const side of [-1,1])block(cream,-.68+1.17*side,y+.61,z,.065,.97,.065)
 }
 for(const s of [-1,1])put(boxes,cream,-.68+s*1.17,1.2,11.4,.1,.1,3.92,0,.57)
 for(let i=0;i<5;i++)for(const s of [-1,1]){
  const u=s===1?4.1:-5.44
  block(0x723f32,u,.64-.34*i,9.75,6.55,.016,.03)
 }
 // Brackets articulate the overhang above the second floor.
 for(let i=0;i<31;i++)block(cream,-11.1+i*.69,8.11,6.12,.115,.25,.33)
 // Tall buff chimney with narrow dark courses.
 block(0xd5ab7c,2.02,12.52,1.49,1.36,6.37,1.28)
 for(const y of [11.1,12.6,14.1,15.57])block(y>15?slate:stone,2.02,y,1.49,1.51,.16,1.42)
 // Low beds on the rising lawn.
 for(let i=0;i<105;i++){
  const x=random()*22-11,z=12+random()*4
  if(Math.abs(x+.68)<2)continue
  const y=height(b.x+x,b.z+z)-b.y
  block(0x517332,x,y+.15,z,.56,.38,.58)
  block([0xf2cc4c,0xfff3d3,0xdb4446,0xb07ab9][i%4],x,y+.39,z,.18,.17,.2)
 }
}
