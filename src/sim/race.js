// Chart coordinates increase east and south. Positive sweep is clockwise.
const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
export const middle=([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
export function validPoint(course,p,water){
 if(!water(...p))return false
 if(course.some(q=>distance(q,p)<35))return false
 if(course.length===1){
  const [x,z]=course[0],count=Math.ceil(distance(course[0],p)/3)
  for(let i=1;i<count;i++)if(!water(x+(p[0]-x)*i/count,z+(p[1]-z)*i/count))return false
 }
 return true
}
export function race(course,boat,clock){
 const [a,b]=course,side=Math.sign(cross(a,b,boat))
 return {course,prev:boat,side,last:clock,gun:clock+10,next:0,sweep:0,penalties:[],elapsed:0,finished:false}
}
export function target(r){
 return r.next>=2&&r.next<r.course.length?r.course[r.next]:middle(r.course)
}
function fault(r,text){
 if(r.penalties.at(-1)!==text)r.penalties.push(text)
 r.message=text
}
export function advance(r,p,clock){
 if(r.finished)return
 const {course,prev,side,next}=r,[a,b]=course
 r.prev=p
 const from=cross(a,b,prev)*side,to=cross(a,b,p)*side
 const gate=cross(prev,p,a)*cross(prev,p,b)<=0
 r.elapsed=Math.max(0,clock-r.gun)
 if(next===0){
  if(from>=0&&to<0&&gate){
   const time=clock-(clock-r.last)*to/(to-from)
   if(time<r.gun)fault(r,'Early start · Return and cross again')
   else{r.next=2;r.message=''}
  }
  r.last=clock
  if(to>0)r.message=''
  return
 }
 if(next===course.length){
  if(from<=0&&to>0&&gate){
   r.finished=true
   r.message=''
  }
  return
 }
 const mark=course[next],radius=25
 if(distance(mark,p)>radius){
  r.sweep=0
  r.message=''
  for(let i=next+1;i<course.length;i++)if(distance(course[i],p)<12){
   fault(r,'Skipped mark '+(next-1))
   break
  }
  return
 }
 if(distance(mark,prev)>radius)return
 // Going through the buoy is not a rounding.
 if(distance(mark,p)<1.2||distance(mark,prev)<1.2){
  r.sweep=0
  fault(r,'Touch · Round mark '+(next-1)+' again')
  return
 }
 const [x,z,hand]=mark
 const turn=Math.atan2(cross(mark,prev,p),(prev[0]-x)*(p[0]-x)+(prev[1]-z)*(p[1]-z))
 r.sweep+=turn*hand
 if(r.sweep< -Math.PI/3)fault(r,'Wrong side · Round mark '+(next-1)+' again')
 if(r.sweep>=Math.PI*.4){
  r.next++
  r.message=''
  r.sweep=0
 }
}
export function raceText(r,time){
 if(r.finished)return 'Finished · '+r.elapsed.toFixed(1)+' s · '+r.penalties.length+' faults'
 if(r.message)return r.message
 if(time<r.gun)return 'Start in '+Math.ceil(r.gun-time)+' s'
 const mark=r.course[r.next]
 const leg=!r.next?'Cross start':mark?'Mark '+(r.next-1)+' to '+(mark[2]<0?'port':'starboard'):'Cross finish'
 return leg+' · '+r.elapsed.toFixed(1)+' s'
}
