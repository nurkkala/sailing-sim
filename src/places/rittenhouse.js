// Old Rittenhouse Inn, viewed from Rittenhouse Avenue and North 3rd.
// The chamfered southeast bay sits under a projecting gable.
export function rittenhouse({box,post,bar,face,gable,ground,bush,orb,sign,random,stone,shake,brick,stairs}){
 const {PI,abs}=Math,side=PI/2
 const red=0xb43b36,cream=0xffedcd,ochre=0xe7b76b,sand=0xab7160
 const slate=0x544b4b,dark=0x552923,copper=0x81543e
 const pane=(x,z,y,yaw=0,w=1.12,h=1.82)=>face(x,z,yaw).sash(0,y,w,h,cream)
 // The parlor, east wing and three front dormers.
 box(sand,-.5,-.97,-2.7,22.04,4.28,17.5,0,stone)
 box(0xc39162,-.5,2.86,-2.7,21.9,3.46,17.4,0,shake)
 box(red,-.5,6.44,-2.7,21.9,3.75,17.4,0,shake)
 function roof(x,y,z,w,d,h,yaw=0){
  gable(red,slate,x,y,z,w,h,d,yaw,shake)
  box(cream,x,y-.087,z,w+.69,.247,d+.65,yaw)
  box(dark,x,y+.08,z,w+.86,.096,d+.82,yaw)
  const beams=Math.floor(w/.54)
  for(let i=0;i<=beams;i++){
   const u=(i/beams-.5)*w
   face(x,z,yaw).slab(cream,u,y-.27,d/2+.16,.11,.205,.29)
  }
 }
 roof(-.5,8.35,-2.7,17.45,22,6.22,side)
 for(const x of [-7.15,-.75,5.78]){
  const wide=x===-.75,w=wide?5.1:2.68
  box(red,x,9.26,4.39,w,2.06,3.48,0,shake)
  roof(x,10.38,4.39,w,3.6,wide?2.72:1.52)
  if(wide){
   for(const u of [-1.08,1.08])pane(x+u,6.14,9.34,0,1.17,1.4)
   box(cream,x,9.11,7.03,4.48,.09,.1)
   for(let k=-10;k<=10;k++)box(cream,x+k*.215,8.73,7.03,.048,.742,.048)
   for(const s of [-1,1]){
    box(cream,x+s*2.2,9.11,6.62,.072,.091,.87)
    box(cream,x+s*2.2,8.811,7.03,.121,.88,.121)
   }
  }else pane(x,6.14,9.36,0,.94,1.51)
 }
 box(red,-.75,6.43,6.6,4.22,3.68,1.22,0,shake)
 box(cream,-.75,8.215,6.81,4.38,.23,1.4)
 for(const x of [-8.2,-5.5,-1.8,.32,3.2,5.83])pane(x,x>=-2&&x<=1?7.21:6.01,6.42)
 for(const s of [-1,1])for(const z of [1.58,-1.3,-5.5,-8.37]){
  const x=s>0?10.46:-11.46
  pane(x,z,6.42,s*side)
  pane(x,z,2.96,s*side)
 }
 for(const x of [-9.33,-6.42,-3.51,-.6,2.31,5.22,8.13]){
  pane(x,-11.41,6.45,PI)
  pane(x,-11.41,2.93,PI)
 }
 // Corner bay, deep eaves and a little attic vent under the east ridge.
 for(const [x,z,a,w] of [[8.22,6.69,0,2.32],[10.26,5.81,PI/4,2.5],[11.14,3.77,side,2.36]]){
  const {slab,sash}=face(x,z,a)
  slab(red,0,6.42,-.54,w,3.66,1.08,shake)
  slab(cream,0,8.188,0,w+.38,.227,.543)
  slab(slate,0,8.356,-.456,w+.35,.123,1.67)
  slab(0xb68655,0,2.86,-.56,w,3.36,1.12,shake)
  sash(0,6.41,1.04,1.92,cream)
  sash(0,2.89,1.56,2.179,dark,cream)
  for(let i=-1;i<=1;i++)slab(cream,i*.46,3.51,.13,.035,.86,.064)
 }
 pane(10.51,-2.7,10.266,side,1.6,1.53)
 for(let i=-1;i<=1;i++)box(cream,10.58,12.74,-2.7+i*.29,.098,.76,.162)
 for(const x of [-8,-5.5,-3,3.7,5.69])pane(x,6.01,2.95,0,1.43,2.11)
 box(dark,-.68,2.61,6.09,1.78,2.95,.19)
 pane(-.68,6.19,3.13,0,1.02,1.38)
 orb(ochre,-.053,2.255,6.265,.07,.07,.09,1)
 // A wraparound veranda with turned posts, stone piers and hanging baskets.
 function porch(x,z,yaw,length,n){
  const {point,slab}=face(x,z,yaw)
  slab(sand,0,-1,-1.43,length,4.26,3.23,stone)
  slab(cream,0,1.16,-1.43,length+.12,.2,3.37)
  slab(slate,0,4.64,-1.43,length+.32,.16,3.75)
  slab(cream,0,4.47,-1.43,length+.26,.2,3.6)
  slab(dark,0,4.33,.18,length+.32,.087,.15)
  slab(copper,0,4.516,.43,length+.29,.072,.069)
  for(let i=0;i<=n;i++){
   if(i===n&&yaw!==side)break
   const t=(i/n-.5)*length
   slab(sand,t,1.55,0,.495,.99,.502,stone)
   slab(0xd5ac7c,t,2.05,0,.55,.12,.57)
   post(ochre,...point(t,3.17,0),.103,2.36,.076)
   for(const v of [2.211,4.107])post(cream,...point(t,v,0),.129,.081)
   slab(cream,t,4.25,0,.32,.19,.32)
   if(i===n)continue
   const pitch=length/n,mid=t+pitch/2
   if(!yaw&&abs(mid)<1.55)continue
   for(const v of [1.34,2.14])slab(cream,mid,v,0,pitch,.092,.11)
   for(let j=1;j<13;j++)slab(cream,t+j*pitch/13,1.73,0,.048,.77,.056)
   for(const s of [-1,1])bar(dark,point(mid,4.32,.09),point(mid+s*.25,3.63,.09),.013)
   post(0x763a28,...point(mid,3.518,.09),.168,.31,.296)
   bush(...point(mid,3.705,.14),.434,0x3e5f28,i%3?0xda2c49:0xf9c763)
  }
 }
 porch(-.68,9.55,0,16.2,7)
 porch(9.52,7.45,PI/4,5.94,2)
 porch(11.62,-2.57,side,15.84,6)
 const {u,z:start,top,w,n,run,rise,end}=stairs
 for(let i=0;i<n;i++){
  const z=start+run*(.5+i),y=top-rise*(i+1)
  box(sand,u,y-.614,z,w,1.178,run,0,stone)
  box(0xe1c29a,u,y-.036,z,w+.075,.072,run+.061)
  for(const s of [-1,1])box(cream,u+1.17*s,y+.482,z,.065,.99,.065)
 }
 for(const s of [-1,1]){
  const x=u+1.17*s
  bar(cream,[x,top+.879,start],[x,top+.879-rise*n,end],.059)
  for(let i=0;i<2;i++)post(ochre,x,top+.423-rise*n*i,i?end:start,.079,1.018)
 }
 // Cornice brackets and the tall buff chimney with dark courses.
 for(let i=0;i<33;i++)box(cream,-11.1+i*.653,8.059,6.12,.106,.276,.329)
 box(0xe8c398,2.02,12.52,1.49,1.36,6.37,1.28,0,brick)
 for(const y of [11.1,12.6,14.1,15.69])box(y>15?slate:sand,2.02,y,1.49,1.51,.16,1.42)
 garden({box,post,orb,ground,bush,sign,stone,random})
}

function garden({box,post,orb,ground,bush,sign,stone,random}){
 // Stepped retaining wall in short runs on the slope. Leave the walk open.
 function wall(x,z,w,a){
  const y=ground(x,z)
  box(0xaa7967,x,y+.156,z,w,.841,.36,a,stone)
  box(0xd2ad8a,x,y+.626,z,w,.107,.438,a)
 }
 for(let i=0;i<5;i++)wall(-3.219-i*2.42,17,2.415,0)
 for(let i=0;i<6;i++)wall(1.996+i*2.51,17,2.505,0)
 for(let i=0;i<9;i++)wall(15.643,14.902-i*2.715,2.71,Math.PI/2)
 wall(15.14,16.46,1.484,Math.PI/4)
 const flowers=[0xffcc36,0xffecd3,0xe3304d,0xa585d4,0xef8946]
 for(let i=0;i<54;i++){
  const x=random()*23.3-10.8,z=11.25+random()*4.35
  if(Math.abs(x+.68)<1.96)continue
  const r=.434+.568*random()
  bush(x,ground(x,z)+r*.468,z,r,i%3?0x466520:0x345629,flowers[i%5])
 }
 for(let i=0;i<18;i++){
  const x=12.61+1.71*random(),z=-8+23*random()
  bush(x,ground(x,z)+.423,z,.68+random()*.39,0x47631f,flowers[i%5])
 }
 // Burgundy sign beside the footpath. Lettering is drawn here for offline use.
 const x=-4.282,z=15.25,y=ground(x,z),turn=.59
 for(const s of [-1,1]){
  const u=x+s*Math.cos(turn)*1.156,l=z-s*Math.sin(turn)*1.156
  post(0x5d2824,u,y+1.52,l,.099,3.39)
  orb(0xbc8948,u,y+3.297,l,.142,.166,.142,1)
 }
 sign(x,y+2.271,z,2.497,2.83,turn,g=>{
  g.beginPath()
  g.moveTo(36,451);g.lineTo(36,192)
  g.bezierCurveTo(36,-31,476,-31,476,192)
  g.lineTo(476,451);g.closePath()
  g.fillStyle='#851824';g.strokeStyle='#f4c682';g.lineWidth=8;g.fill();g.stroke()
  g.fillStyle='#fff0d0';g.textAlign='center'
  for(const [str,font,y] of [['OLD','36px Georgia',108],['Rittenhouse','italic bold 74px Georgia',188],
   ['I N N','42px Georgia',241],['RESTAURANT','bold 46px Georgia',373]]){
   g.font=font;g.fillText(str,256,y,403)
  }
  g.fillStyle='#e4bc84';g.fillRect(59,286,394,5);g.fillRect(127,408,258,3)
 })
}
