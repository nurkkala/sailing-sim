from playwright.sync_api import sync_playwright
from browser import chromium
from pathlib import Path
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page()
 source=Path('src/places/geography.js').read_text().replace('export ','')
 source+=Path('src/places/bayfield.js').read_text().replace('export ','')
 station=Path('src/places/raspberry.js').read_text().replace('export ','')
 source+='const {pierSounding,quay}=(()=>{'+station+'\nreturn {pierSounding,quay}})()\n'
 source+=Path('src/places/sounder.js').read_text().replace('export ','')
 for line in ("import {pierSounding} from './raspberry.js'","import {dredged} from './bayfield.js'","import {lake,inland,coast} from './voyage.js'","import {inland,superior} from './voyage.js'","import {onLand} from './geography.js'"):
  assert line in source,line
  source=source.replace(line,'')
 source="const inland=null,lake={},superior="+Path('data/depth.json').read_text()+",coast="+Path('data/coast.json').read_text()+";"+source
 page.add_script_tag(content=source)
 print(page.evaluate('starts.map(([name,x,z])=>[name,gap(x,z),sound(x,z)])'))
 # Check the entire straight approach, including the start and the edge of the dredged channel.
 least=page.evaluate("""()=>{
  const [,x,z,a]=starts.find(([name])=>name.includes('off the City Dock'))
  const [,v]=place(x,z)
  return Math.min(...Array.from({length:Math.floor(v-40)+1},(_,i)=>sound(x-i*Math.tan(a*Math.PI/180),z+i)))
 }""")
 assert least>3.048,least
 # The outer (west) face is a shallow berth. Do not deepen the east side.
 west,east,approach=page.evaluate("""()=>[sound(...quay(12,4.52)),sound(...quay(12,-4.52)),
  Math.min(...Array.from({length:65},(_,i)=>sound(...quay(i+9,4.52))))]""")
 assert 5*.3048<=west<=6*.3048 and east<west and approach>1.37,(west,east,approach)
 print(page.evaluate('''()=>{
 const errors=[]
 let n=0,missing=0
 const t=performance.now()
 for(const [x,z,d] of points){
 if(!inBounds(x,z))continue
 const s=sound(x,z)
 if(s==null)missing++
 else if(Math.abs(s-d)>.1)errors.push([x,z,d,s])
 n++
 }
 if (missing || errors.length || n<2400) throw Error(JSON.stringify([n,missing,errors.slice(0,10)]))
 return [n,missing,errors.length,performance.now()-t]
 }'''))
