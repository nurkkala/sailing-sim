"""A simulated vessel on a collision course raises a close-approach warning at the helm and on radar, and it clears once she has passed.
Runs against the Vite development server so the traffic model can be asked where a vessel will be."""
import json,os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
key='sailing-sim:v1:sail:dowling:sunfish'
# Three times faster: the vessel arrives in thirteen seconds instead of forty.
query='?lake=dowling&boat=sunfish&weather=clear&warp=3'
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(viewport={'width':1000,'height':720})
 page=context.new_page()
 page.set_default_timeout(120000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+query)
 page.wait_for_function(ready)
 # Where the first simulated vessel will be 40 s after the saved sail resumes.
 then=page.evaluate("""async()=>{
  const {Traffic}=await import('/src/world/traffic.js')
  const t=Object.create(Traffic.prototype);t.mode='sim'
  return t.update(70)[0]
 }""")
 record={'x':then['x'],'z':then['z'],'a':(then['course']+90)%360,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],'waypoints':[],
  'track':[round(then['x']*10),round(then['z']*10)],'fix':None,'raised':[False,False,False],'motor':False,'throttle':0,'strength':0,'direction':0}
 page.evaluate("([k,v])=>localStorage.setItem(k,v)",[key,json.dumps(record)])
 # Leave without the page saving over the seeded sail.
 context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem(%s,%s)}"%(json.dumps(key),json.dumps(json.dumps(record))))
 page.close()
 page=context.new_page()
 page.set_default_timeout(120000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+query)
 page.wait_for_function(ready)
 status=lambda:page.locator('#status').inner_text()
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Close approach')",timeout=30000)
 first=status()
 found=re.fullmatch(r'Close approach · (.+) · CPA (\d+) m in (\d+):(\d\d)',first)
 assert found,first
 assert found.group(1)==then['name'] and int(found.group(2))<=25,first
 seconds=int(found.group(3))*60+int(found.group(4))
 assert 5<seconds<=45,first
 assert 'danger' in page.locator('#status').get_attribute('class')
 # The radar names the same vessel.
 page.evaluate("document.querySelector('#wxToggle').click()")
 page.wait_for_function("document.querySelector('#details').textContent.startsWith('Close approach')")
 assert then['name'] in page.locator('#details').inner_text()
 page.evaluate("document.querySelector('#hideRadar').click()")
 # The time to closest approach counts down.
 page.wait_for_timeout(1500)
 later=re.search(r'in (\d+):(\d\d)',status())
 assert later and int(later.group(1))*60+int(later.group(2))<seconds,status()
 print(first)
 # Once she has gone by, the warning clears on its own.
 page.wait_for_function("!document.querySelector('#status').textContent.startsWith('Close approach')",timeout=300000)
 assert 'danger' not in (page.locator('#status').get_attribute('class') or '')
 page.wait_for_timeout(3000)
 assert not status().startswith('Close approach'),status()
 print('Cleared after passing:',status() or '(no notice)')
 assert not errors,errors
 b.close()
