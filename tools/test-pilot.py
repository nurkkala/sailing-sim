"""A short motor passage across north, manual takeover, then two successive marks."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 record={'x':0,'z':100,'a':354,'speed':4,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],
  'waypoints':[[0,40,1],[20,-20,2]],'leg':[0,100],'track':[0,1000],'fix':None,'raised':[False,False,False],'motor':True,'throttle':1}
 page.add_init_script("localStorage.setItem('sailing-sim:v1:sail:dowling:sunfish',%s)"%json.dumps(json.dumps(record)))
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear&warp=8')
 page.set_default_timeout(90000)
 page.wait_for_selector('#navLeg')
 def engage(mode,heading='4'):
  page.click('#settings')
  page.click('#tabSail')
  page.select_option('#pilot',mode)
  if mode=='heading':page.fill('#pilotHeading',heading)
  page.click('#close')
  assert page.input_value('#pilot')==mode
 engage('heading')
 page.wait_for_function("Math.abs(parseInt(document.querySelector('#course').textContent)-4)<=1")
 page.keyboard.press('a')
 assert page.input_value('#pilot')=='off'
 engage('route')
 page.wait_for_function("document.querySelector('#navLeg').textContent.startsWith('WP 2')")
 assert page.input_value('#pilot')=='route'
 page.wait_for_function("document.querySelector('#navLeg').hidden")
 assert page.input_value('#pilot')=='off'
 # Start in open water south of the first grounding on a northbound run.
 dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
 page.goto(dev+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_selector('#navLeg')
 z=page.evaluate("""async()=>{
  const {sound}=await import('/src/places/sounder.js')
  const {gap}=await import('/src/places/geography.js')
  for(let z=0;z>-1000;z--)if(gap(0,z)<3.6||sound(0,z)<.83)return z+40
 }""")
 page.close()
 record.update(z=z,a=0,track=[0,z*10],waypoints=[])
 page=b.new_page()
 page.set_default_timeout(90000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('sailing-sim:v1:sail:dowling:sunfish',%s)"%json.dumps(json.dumps(record)))
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear&warp=6')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 engage('heading','0')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Aground')")
 assert page.input_value('#pilot')=='off'
 assert not errors,errors
 b.close()
