const $=id=>document.getElementById(id)
// Replacing the text under a held pointer can cancel the click in WebKit.
export function buttonText(id,text){
 const button=$(id)
 if(button.textContent!==text)button.textContent=text
}
const {abs,PI}=Math,rad=PI/180
const wrap=a=>((a%360)+360)%360
const dirs=['N','NE','E','SE','S','SW','W','NW']
export function ctx(id){
 const el=$(id),g=el.getContext('2d')
 g.resetTransform();g.clearRect(0,0,el.width,el.height)
 g.translate(el.width/2,el.height/2);g.textAlign='center';g.textBaseline='middle'
 return g
}
export function path(g,pts,stroke,width,fill){
 g.beginPath();for(let [x,y] of pts)g.lineTo(x,y)
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
// The heading tape. Ashore it reads the way she is facing, not the way the boat lies.
function tape(a){
 let g=ctx('tape')
 for(let i=Math.floor(a/5)*5-50;i<a+53;i+=5){
 let pos=(i-a)*8.1,j=wrap(i)
 if(abs(pos)<Math.max(96,96*400/$("tape").clientWidth))continue
 path(g,[[pos,21],[pos,j%15?10:1]],'#fff',j%15?2:3)
 if(j%15===0){
 g.fillStyle='white';g.font=j%45?'500 26px Inter Variable':'bold 30px Inter Variable';g.fillText(j%45?j:dirs[j/45],pos,-23)
 }
 }
 $('course').textContent=String(wrap(Math.round(a))).padStart(3,'0')+'°'
}
// Reserve separate rings for the two sources, even when stopped or head to wind.
function windMarks(g,d,cues){
 const ink='#071d30'
 g.lineJoin='round'
 if(d.twa!==null){
  g.save();g.rotate(d.twa*rad)
  path(g,[[0,-102],[-16,-72],[0,-79],[16,-72],[0,-102]],ink,4,'#ffac49')
  g.restore()
  for(const [angle,stbd] of [[d.port,false],[d.starboard,true]]){
   g.save();g.rotate((angle-d.heading)*rad)
   const v=[[-12,-194],[0,-179],[12,-194]]
   path(g,v,ink,13);path(g,v,stbd?'#77f1d4':'#ff9789',7)
   if(cues&&stbd)path(g,[[-10,-205],[0,-193],[10,-205]],'#77f1d4',5)
   g.restore()
  }
 }
 if(d.awa!==null){
  g.save();g.rotate(d.awa*rad)
  const outline=[[0,-135],[-17,-105],[17,-105],[0,-135]]
  path(g,outline,ink,11,ink)
  path(g,outline,'#8bebff',6)
  g.restore()
 }
 if(d.target!==null){
  g.save();g.rotate((d.target-d.heading)*rad)
  const diamond=[[0,-205],[15,-190],[0,-175],[-15,-190],[0,-205]]
  path(g,diamond,ink,10)
  path(g,diamond,'#ffe8f7',4,'#d83395')
  g.restore()
 }
}
export function compass({a,dial,noGo,angles,small,rudder,walker}){
 tape(walker?walker.a:a)
 const g=ctx('windDial')
 g.save();g.rotate(-a*rad)
 for(let i=0;i<360;i+=3){
 path(g,[[0,-193],[0,i%15?-186:-175]],i%15?'#b9cfde99':'white',i%15?1.8:3)
 if(i%45===0){
 g.save();g.translate(0,-152);g.rotate((a-i)*rad)
 g.fillStyle=i===0?'#ffb358':'#eef6ff';g.font=i%90?'500 20px Inter Variable':'600 29px Inter Variable'
 g.fillText(dirs[i/45],0,0);g.restore()
 }
 g.rotate(rad*3)
 }
 g.restore()
 for(let i=0;i<2;i++){
 // With the pattern cues on, the green half is broken into dashes, so the two sides differ by more than colour.
 g.beginPath();g.arc(0,0,117,i*PI+.05,(i+1)*PI-.05);g.lineWidth=5;g.strokeStyle=i?'#f3816a':'#61d7bd';g.setLineDash(i||!$('cues').checked?[]:[16,8]);g.stroke();g.setLineDash([])
 }
 if(dial.twa!==null){
  g.save();g.rotate(dial.twa*rad)
  g.beginPath();g.moveTo(0,0);g.arc(0,0,114,(-90-noGo)*rad,(-90+noGo)*rad);g.closePath();g.fillStyle='#f3816a38';g.fill()
  g.restore()
 }
 g.save();g.scale(.8,.8)
 g.beginPath();g.moveTo(0,-63);g.quadraticCurveTo(39,-22,24,54);g.quadraticCurveTo(0,62,-24,54);g.quadraticCurveTo(-39,-22,0,-63);g.fillStyle='#f8fbff';g.fill()
 path(g,[[0,-45],[0,35]],'#20415a',3)
 g.save();g.rotate(-angles[0]*rad);path(g,[[0,-5],[0,46]],'#81deed',6);g.restore()
 if(small){
  // The forward end of a tiller moves opposite the bow.
  g.translate(0,58);g.rotate(-rudder*35*rad)
  g.lineCap='round';path(g,[[0,22],[0,-91]],'#182435',17)
  path(g,[[0,20],[0,-91]],'#f8b969',10)
  path(g,[[0,-62],[0,-91]],'#a44c20',11)
 }else{
 // A rotating helm ring with a bright king spoke.
 g.rotate(rudder*PI*1.28)
 g.beginPath();g.arc(0,0,83,0,2*PI);g.strokeStyle='#e5eff3b0';g.lineWidth=5;g.stroke()
 for(let i=0;i<8;i++){path(g,[[0,-67],[0,-97]],i?'#d9e7ee':'#ffbb57',i?5:9);g.rotate(PI/4)}
 }
 g.restore()
 windMarks(g,dial,$('cues').checked)
 $('dial').setAttribute('aria-valuenow',Math.round(35*rudder))
}
