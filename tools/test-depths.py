from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page()
 source=Path('sounder.js').read_text().replace('export ','').replace("import superior from './depth.json'","const superior="+Path('depth.json').read_text())
 source+=Path('geography.js').read_text().replace('export ','').replace("import coast from './coast.json'","\nconst coast="+Path('coast.json').read_text())
 source="const inland=null,lake={};"+source.replace("import {lake,inland} from './voyage.js'","").replace("import {inland} from './voyage.js'","")
 page.add_script_tag(content=source)
 print(page.evaluate('starts.map(([name,x,z])=>[name,gap(x,z),sound(x,z)])'))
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
