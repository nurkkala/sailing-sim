// A single lake-local reading drives the sky, helm and saloon, even if the
// browser and boat are on opposite sides of a daylight-saving transition.
export function lakeClock(lake){
 const east=lake==='portage',zone=east?'ET':'CT',timeZone=east?'America/Detroit':'America/Chicago'
 const fmt=options=>new Intl.DateTimeFormat('en-US',{timeZone,...options})
 const minutes=fmt({hour:'numeric',minute:'2-digit',hour12:true})
 const face=fmt({hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 const day=fmt({month:'short',day:'numeric',year:'numeric'})
 function epoch(value){
  const t=Date.parse((value||'2026-07-18T15:00')+'Z')
  // Start with the summer offset. In the repeated autumn hour take the first occurrence.
  const guess=t+(east?4:5)*3600000
  const offset=(new Date(guess).getUTCHours()-Number(face.format(guess).slice(0,2))+24)%24
  return t+offset*3600000
 }
 function read(now){
  const time=face.format(now),[h,m,s]=time.split(':').map(Number)
  return {time:(h%12||12)+time.slice(2)+(h<12?' AM':' PM'),date:day.format(now),zone,seconds:(h%12*60+m)*60+s}
 }
 return {epoch,read,localTime:now=>minutes.format(now)}
}
