import {areas,savedReef,savedJib} from '../sim/reef.js'

// Main reef and last unfurled jib size are independent of raised/doused state.
export function sailPlan(id,boatName,raised,openPanel,closePanel,changed){
 const $=key=>document.getElementById(key)
 const max=id==='cutter'?3:id==='sloop'?2:0
 const cutter=id==='cutter'
 let level=0,jib=1
 const mains=areas.slice(0,max+1).map((area,i)=>[i,i?'Reef '+i+' · '+Math.round(area*100)+'%':'Full main · 100%'])
 const heads=[[1,'Full jib · 100%'],[.75,'75% exposed'],[.5,'50% exposed'],[.25,'25% exposed'],[0,'Fully furled']]
 $('reefControl').hidden=$('reefGuide').hidden=$('heelControl').hidden=!max
 $('jibControl').hidden=$('jibGuide').hidden=!cutter
 for(const [key,list] of [['reef',mains],['jibArea',heads]]){
  for(const [value,label] of list)$(key).add(new Option(label,value))
 }
 function sync(){
  $('reef').value=level
  $('jibArea').value=raised[1]?jib:0
  $('mainLabel').textContent=level?'Reef '+level:'Main'
  $('jibLabel').textContent=!raised[1]||jib===1?'Jib':Math.round(jib*100)+'%'
 }
 function select(i,value){
  if(i===0){
   if(value<0)raised[0]=false
   else{level=value;raised[0]=true}
  }else{
   raised[1]=value>0
   if(value>0)jib=value
  }
  sync();changed()
 }
 $('reef').onchange=()=>select(0,+$('reef').value)
 $('jibArea').onchange=()=>select(1,+$('jibArea').value)
 function menu(i){
  const current=raised[i]?(i?jib:level):i?0:-1
  $('planBoat').textContent=boatName
  $('planTitle').textContent=i?'Jib furler':'Mainsail'
  $('planHint').textContent=i?'Choose how much jib to expose. The staysail stays as set.':'A smaller main reduces heel. Dousing keeps your reef for the next hoist.'
  const options=i?heads:[...mains,[-1,'Douse main']]
  $('planChoices').replaceChildren(...options.map(([value,name])=>{
   const b=document.createElement('button')
   b.textContent=name
   b.setAttribute('aria-pressed',value===current)
   b.onclick=()=>{select(i,value);closePanel()}
   return b
  }))
  openPanel()
 }
 function bind(el,i){
  if(i===0?!max:i!==1||!cutter)return
  el.setAttribute('aria-haspopup','dialog')
  el.title+=' · Hold for sail options'
  el.classList.add('adjustable')
  let timer,held=false
  const cancel=()=>clearTimeout(timer)
  el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   cancel();held=false
   const x=e.clientX,y=e.clientY
   el.onpointermove=event=>{if(Math.hypot(event.clientX-x,event.clientY-y)>12)cancel()}
   el.setPointerCapture(e.pointerId)
   timer=setTimeout(()=>{held=true;menu(i)},480)
  }
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=cancel
  el.oncontextmenu=e=>e.preventDefault()
  el.addEventListener('click',e=>{
   if(held&&e.detail){held=false;e.stopImmediatePropagation();e.preventDefault()}
  },true)
  el.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();menu(i)}
  })
 }
 return {
  max,bind,sync,
  get level(){return level},
  get jib(){return jib},
  restore(log={}){
   level=Math.min(max,savedReef(log.reef))
   jib=cutter?savedJib(log.jibArea):1
   sync()
  },
  step(delta){
   const next=Math.max(0,Math.min(max,level+delta))
   if(next!==level){level=next;sync();changed()}
  },
  summary(){
   return (raised[0]&&level?' · Reef '+level:'')+
    (cutter&&!raised[1]?' · Jib furled':jib<1?' · Jib '+jib*100+'%':'')
  }
 }
}
