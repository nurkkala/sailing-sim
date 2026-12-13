// A record of where the boat went, and GPX 1.1 output for it. No DOM, so it runs under Node.
// Positions are local metres. Times are milliseconds since 1970 on the simulated clock.
const {hypot}=Math
// Keeps the sailed path as separate segments, so a relocation or restart does not draw a line across the lake.
export function recorder(spacing=15,most=20000){
 let segments=[[]]
 const current=()=>segments.at(-1)
 const count=()=>segments.reduce((n,s)=>n+s.length,0)
 return {
  add(x,z,time){
   const last=current().at(-1)
   // A clock set backwards starts a new segment, since GPX times must run forward within one.
   if(last&&time<last[2])this.cut()
   else if(last&&hypot(x-last[0],z-last[1])<spacing)return false
   current().push([x,z,time])
   while(count()>most){segments[0].shift();if(!segments[0].length&&segments.length>1)segments.shift()}
   return true
  },
  // End the segment here. The next point starts another.
  cut(){if(current().length)segments.push([])},
  clear(){segments=[[]]},
  // Start again from a saved track that has no times: spread them along it by distance.
  seed(track,from,to){
   segments=[[]]
   if(!Array.isArray(track)||track.length<2||!(to>=from))return
   let total=0
   const run=track.map((p,i)=>i?total+=hypot(p[0]-track[i-1][0],p[1]-track[i-1][1]):0)
   segments=[track.map((p,i)=>[p[0],p[1],from+(total?run[i]/total:0)*(to-from)])]
  },
  get segments(){return segments.filter(s=>s.length>1)},
  get points(){return this.segments.reduce((n,s)=>n+s.length,0)}
 }
}
const escape=text=>String(text).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
const stamp=ms=>new Date(ms).toISOString().replace(/\.\d+Z$/,'Z')
// GPX 1.1 text. position turns local metres into [latitude, longitude] in WGS84 degrees.
// tracks: [{name,segments:[[[x,z,time],...],...]}]. routes: [{name,points:[[x,z,label],...]}], for route export later.
export function gpx({name,description,time,tracks=[],routes=[]},position){
 const at=(x,z)=>{const [lat,lon]=position(x,z);return 'lat="'+lat.toFixed(6)+'" lon="'+lon.toFixed(6)+'"'}
 const out=['<?xml version="1.0" encoding="UTF-8"?>',
  '<gpx version="1.1" creator="Sailing Simulator" xmlns="http://www.topografix.com/GPX/1/1">',
  ' <metadata><name>'+escape(name)+'</name>'+(description?'<desc>'+escape(description)+'</desc>':'')+(time?'<time>'+stamp(time)+'</time>':'')+'</metadata>']
 for(const route of routes){
  out.push(' <rte><name>'+escape(route.name)+'</name>')
  for(const [x,z,label] of route.points)out.push('  <rtept '+at(x,z)+'><name>'+escape(label)+'</name></rtept>')
  out.push(' </rte>')
 }
 for(const track of tracks){
  out.push(' <trk><name>'+escape(track.name)+'</name><type>sailing</type>')
  for(const segment of track.segments){
   out.push('  <trkseg>')
   for(const [x,z,ms] of segment)out.push('   <trkpt '+at(x,z)+'><time>'+stamp(ms)+'</time></trkpt>')
   out.push('  </trkseg>')
  }
  out.push(' </trk>')
 }
 out.push('</gpx>','')
 return out.join('\n')
}
