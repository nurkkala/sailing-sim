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
const plain=text=>text.replace(/<!\[CDATA\[(.*?)\]\]>/gs,'$1').replace(/&(lt|gt|quot|apos|amp);/g,(_,k)=>({lt:'<',gt:'>',quot:'"',apos:"'",amp:'&'}[k])).trim()
// Read the first route in a GPX file, or its loose waypoints if it has no route.
// Returns {name,points:[{lat,lon,name}]}. Throws an Error whose message can be shown to the sailor.
export function readGpx(text){
 if(typeof text!=='string'||!/<gpx[\s>]/i.test(text))throw Error('This is not a GPX file.')
 const route=text.match(/<rte[\s>][\s\S]*?<\/rte>/i)?.[0]
 const body=route||text.replace(/<(trk|rte)[\s>][\s\S]*?<\/\1>/gi,'')
 const tag=route?'rtept':'wpt'
 const points=[]
 for(const [,attributes,inner=''] of body.matchAll(new RegExp('<'+tag+'\\b([^>]*?)(?:/>|>([\\s\\S]*?)</'+tag+'>)','gi'))){
  const number=k=>{const m=attributes.match(new RegExp('\\b'+k+'\\s*=\\s*["\']\\s*(-?[\\d.]+(?:[eE][-+]?\\d+)?)\\s*["\']'));return m?Number(m[1]):NaN}
  const lat=number('lat'),lon=number('lon')
  if(!(Math.abs(lat)<=90)||!(Math.abs(lon)<=180))throw Error('Point '+(points.length+1)+' has no usable latitude and longitude.')
  points.push({lat,lon,name:plain(inner.match(/<name>([\s\S]*?)<\/name>/i)?.[1]||'')})
  if(points.length>500)throw Error('This route has more than 500 points.')
 }
 if(!points.length)throw Error(/<trkpt\b/i.test(text)?'This file holds a recorded track, not a route. Export a route from the other app.':'No route or waypoints found in this file.')
 const head=route?route.slice(0,route.search(/<rtept\b/i)):text.match(/<metadata[\s>][\s\S]*?<\/metadata>/i)?.[0]||''
 return {name:plain(head.match(/<name>([\s\S]*?)<\/name>/i)?.[1]||'').slice(0,80)||'Imported route',points}
}
