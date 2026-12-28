import {display as unit} from '../sim/units.js'
import {offBow} from '../sim/compass.js'
import {bearing} from '../world/sky.js'
import {buttonText} from './instruments.js'

const $=id=>document.getElementById(id)
const panel=$('windDetail'),gauge=$('windGauge'),plots=panel.querySelectorAll('svg')
const speed=v=>unit.speed(v)+' '+unit.speedUnit
const course=v=>v===null?'—':bearing(v)+' T'
let lastPoint,lastUnit
export function toggleWind(open=panel.hidden){
 if(open&&!$('scope').hidden)$('hideRadar').click()
 panel.hidden=!open
 if(open)panel.scrollTop=0
 gauge.setAttribute('aria-expanded',open)
}
gauge.onclick=()=>toggleWind()
gauge.onkeydown=e=>{
 if(e.key!=='Enter'&&e.key!==' ')return
 e.preventDefault();e.stopPropagation()
 if(!e.repeat)toggleWind()
}
// Let Space activate the close button without also pausing the sail.
$('windClose').onkeydown=e=>{if(e.key===' ')e.stopPropagation()}
$('windClose').onclick=()=>{toggleWind(false);gauge.focus({preventScroll:true})}
window.addEventListener('keydown',e=>{
 if(!panel.hidden&&e.key==='Escape'&&!$('panel').open)toggleWind(false)
})

// Both plots use the same simulation timestamps. Gaps in direction mean calm.
function plot(svg,samples,key,label,format,span){
 const values=samples.map(p=>p[key]).filter(n=>n!==null)
 const point=svg.lastElementChild
 if(!values.length){
  point.style.display='none'
  svg.firstElementChild.setAttribute('d','')
  buttonText(label,'Calm')
  return
 }
 const low=Math.min(...values),high=Math.max(...values)
 const range=Math.max(key==='speed'?2:10,high-low),mid=(high+low)/2
 const first=samples.at(-1).time-span
 let path='',move=true,y
 for(const p of samples){
  if(p[key]===null){move=true;continue}
  const x=4+232*(p.time-first)/span
  y=23-36*(p[key]-mid)/range
  path+=(move?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)
  move=false
 }
 svg.firstElementChild.setAttribute('d',path)
 point.style.display=move?'none':''
 if(!move){point.setAttribute('cx',236);point.setAttribute('cy',y)}
 const a=format(low),b=format(high)
 buttonText(label,(a===b?b:a+'–'+b)+(key==='speed'?' '+unit.speedUnit:''))
}

export function showWind(d,mark,range,samples){
 const brief=offBow(d.awa)+' · '+speed(d.aws)
 buttonText('windBrief',brief)
 if(panel.hidden)return
 if(!$('scope').hidden){toggleWind(false);return}
 buttonText('tws',speed(d.tws));buttonText('twa',offBow(d.twa))
 buttonText('aws',speed(d.aws));buttonText('awa',offBow(d.awa))
 buttonText('windFrom',d.from===null?'Calm':'From '+course(d.from))
 buttonText('windHeading','Heading '+course(d.heading))
 $('windMark').hidden=d.target===null
 if(d.target!==null)buttonText('windMark','WP '+mark[2]+' · '+course(d.target)+' · '+unit.distance(range))
 for(const [id,side] of [['portTack','port'],['stbdTack','starboard']]){
  const el=$(id)
  el.classList.toggle('next',d.next===side)
  buttonText(id+'Course',course(d[side]))
 }
 const end=samples.at(-1)
 if(!end||end===lastPoint&&unit.speedUnit===lastUnit)return
 lastPoint=end;lastUnit=unit.speedUnit
 const span=Math.max(2,end.time-samples[0].time),s=Math.round(span)
 buttonText('windSpan',samples.length===1?'Collecting…':'Last '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · sim')
 plot(plots[0],samples,'speed','windSpeeds',v=>unit.speed(v),span)
 plot(plots[1],samples,'direction','windDirections',bearing,span)
}
