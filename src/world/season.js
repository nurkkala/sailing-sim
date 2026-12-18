// Approximate leaf-out and colour change, with an earlier autumn north of Minneapolis.
export function season(time,lake){
 const date=new Date(time-(lake==='portage'?4:5)*3600000)
 const day=(Date.UTC(2000,date.getUTCMonth(),date.getUTCDate())-Date.UTC(2000,0,1))/86400000
 const north=lake==='harriet'?0:9
 const ramp=(start,end)=>Math.max(0,Math.min(1,(day-start)/(end-start)))
 return {spring:ramp(105+north,145+north),fall:ramp(248-north,288-north),bare:ramp(294-north,319-north)}
}
