const {PI}=Math

// Two independent shop windows, a central door and a cornice above the
// upper sashes. Colors and lettering follow the storefront on Rittenhouse.
export function booksellers({box,face,post,sign,orb,gable,pane,siding,random}){
 const cream=0xfff1d5,teal=0x487579,green=0x20444b,claret=0x67272e
 const front=face(0,6.711)
 box(cream,0,3.145,0,7.244,9.14,13.423,0,siding)
 for(const s of [-1,1]){
  const side=face(3.622*s,0,PI/2*s)
  for(const x of [-4.574,0,4.574])side.sash(x,5.847,1.242,1.98,teal)
  front.slab(teal,3.547*s,4.068,.074,.166,7.569,.187)
  front.slab(claret,s*1.974,2.194,.086,2.526,2.913,.18)
  front.slab(green,s*1.974,2.216,.177,2.302,2.689,.12)
  front.slab(0xd2dddb,s*1.974,2.232,.239,2.164,2.56,.081,pane)
  for(const y of [.853,1.419,1.982])front.slab(teal,1.974*s,y,.352,2.113,.061,.204)
  const colors=[0xdca762,0x496d66,0xf2d395,0xad474e,0x348499,0xc4d7d0]
  for(let i=0;i<2;i++)for(let k=-2;k<=2;k++){
   const u=s*1.974+k*.404,h=.379+random()*.119
   const y=.88+h/2+i*.557
   front.slab(colors[Math.floor(random()*colors.length)],u,y,.321,.336,h,.076)
   front.slab(cream,u,y+.085,.364,.242,.039,.016)
   front.slab(cream,u,y+.026,.364,.184,.023,.016)
  }
  sign(s*1.974,2.832,7.047,2.039,1.17,0,g=>{
   g.strokeStyle='#d5e8e5';g.lineWidth=7;g.beginPath()
   g.moveTo(19,475);g.lineTo(19,131);g.lineTo(99,131);g.quadraticCurveTo(121,21,256,26)
   g.quadraticCurveTo(392,21,414,131);g.lineTo(493,131);g.lineTo(493,475);g.stroke()
   g.fillStyle='#fff8df';g.textAlign='center'
   g.font='bold 54px Georgia,serif';g.fillText('Apostle Islands',256,239,418)
   g.font='bold 63px Georgia,serif';g.fillText('Booksellers',256,323,411)
  })
  const x=s*.925
  post(green,x,.51,7.297,.185,.468,.273)
  orb(0x658e32,x,.793,7.297,.334,.236,.336,1)
  for(let i=-2;i<3;i++)orb(i%2?0xffed86:0xe44238,x+i*.123,.974,7.41,.075)
 }
 for(const x of [-2.23,0,2.23])front.sash(x,5.865,1.244,1.976,teal)
 front.slab(green,0,1.816,.129,1.359,2.919,.268)
 front.slab(0xf7f7dd,0,2.013,.286,1.069,2.128,.104,pane)
 front.slab(claret,0,.241,.472,2.319,.274,.964)
 front.slab(claret,0,.153,.939,2.364,.129,.42)
 front.slab(teal,0,3.962,.187,7.496,.218,.697)
 gable(teal,green,0,4.032,6.959,2.174,.668,.472)
 post(claret,0,4.127,7.226,.259,.091,.259,24).rotation.x=PI/2
 for(const z of [4.024,7.593])box(green,0,z,0,7.572,.109,13.755)
 box(teal,0,7.914,0,7.307,.567,13.481)
 box(green,0,8.277,0,7.752,.212,13.93)
 for(let i=-1.5;i<=1.5;i++)front.slab(green,i*2.204,7.962,.152,.139,.529,.343)
 // Swing sign perpendicular to the street, readable from both directions.
 const x=-3.38
 box(green,x,3.442,7.712,.106,.133,2.179)
 for(const s of [-1,1])post(green,x,3.246,7.951+s*.519,.016,.372)
 for(const s of [-1,1])sign(x+s*.012,2.904,7.961,1.73,.99,s*PI/2,g=>{
  g.fillStyle='#fff1cc';g.strokeStyle='#19404a';g.lineWidth=11
  g.beginPath();g.ellipse(256,256,244,243,0,0,2*PI);g.fill();g.stroke()
  g.textAlign='center';g.fillStyle='#173543';g.font='bold 45px Georgia,serif'
  g.fillText('APOSTLE ISLANDS',256,172,391);g.fillText('BOOKSELLERS',256,372,346)
  g.font='bold 94px Georgia,serif';g.fillText('BOOKS',256,287,359)
 })
}

export function social({box,face,sign,bar,orb,pane,siding}){
 const cream=0xfff9ec,black=0x222326,brass=0xe6b579
 box(cream,-2.692,3.269,0,13.351,9.319,21.768,0,siding)
 box(cream,6.614,2.319,-5.859,5.553,7.671,10.087,0,siding)
 box(cream,5.084,2.387,6.218,2.341,7.828,4.505,0,siding)
 const f=face(-2.692,10.884)
 box(black,-2.692,8.037,0,14.048,.274,22.48)
 box(cream,-2.692,7.942,0,14.082,.192,22.691)
 for(let i=-4;i<=4;i++)for(const s of [-1,1])f.slab(black,i*1.551+s*.12,7.678,.135,.083,.389,.299)
 for(const x of [-5.28,-2.97,-.732,2.414,5.16]){
  f.sash(x,5.922,1.071,2.167,black)
  f.slab(black,x,5.922,.156,.045,2.144,.045)
  f.slab(cream,x,7.228,.082,1.433,.126,.344)
 }
 for(const s of [-1,1]){
  const side=face(-2.692+6.675*s,0,s*PI/2)
  for(let i=-3;i<=3;i++)side.sash(i*2.918,5.907,1.11,2.199,black)
  for(let i=0;i<3;i++)f.slab(0xf2f0e8,s*(1.975+i*1.688),2.162,.149,1.558,2.473,.116,pane)
  f.slab(0xfffbf2,s*.489,2.126,.191,.858,2.124,.08,pane)
  f.slab(brass,s*.131,1.853,.278,.059,.609,.099)
 }
 f.slab(black,0,1.811,.036,13.186,3.969,.104)
 f.slab(black,0,3.814,.482,13.582,.229,1.226)
 f.slab(black,0,3.634,1.022,13.576,.269,.139)
 f.slab(black,0,.519,.739,2.708,.298,1.411)
 sign(-2.692,3.729,12.004,5.72,.412,0,g=>{
  g.fillStyle='#f6eddd';g.textAlign='center';g.font='bold 392px Georgia,serif'
  g.fillText('ST. JAMES SOCIAL',256,397,501)
 })
 for(const x of [-7.439,-2.694,2.05]){
  bar(black,[x,4.429,10.984],[x,4.583,11.675],.046)
  box(black,x,4.469,11.684,.377,.146,.274)
  orb(0xffdd9b,x,4.34,11.684,.105,.097,.112)
 }
}
