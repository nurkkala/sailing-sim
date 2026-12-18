"""Locate the practice buoy, approach slowly, inspect the frozen result and retry."""
import os,json
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 record={'x':0,'z':100,'a':0,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],
  'waypoints':[],'track':[0,1000],'fix':None,'raised':[False,False,False],'motor':True,'throttle':0,'strength':0}
 page.add_init_script("localStorage.setItem('sailing-sim:v1:sail:dowling:sunfish',%s)"%json.dumps(json.dumps(record)))
 page.goto(dev+'?lake=dowling&boat=sunfish&weather=clear&warp=6')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 def practice(action):
  page.tap('#settings')
  page.tap('#tabSail')
  page.tap('#'+action)
 practice('dropBuoy')
 page.wait_for_function("document.querySelector('#status').textContent.includes('Buoy')")
 visible="""async()=>{
  const {scene,cam}=await import('/src/world/world.js')
  const buoy=scene.getObjectByName('Recovery buoy')
  const p=buoy.position.clone().project(cam)
  return buoy.visible&&Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1
 }"""
 assert page.evaluate(visible)
 page.tap('[data-throttle="-1"]')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Recovered')")
 result=page.inner_text('#status')
 page.wait_for_timeout(300)
 assert result==page.inner_text('#status') and 'Closest' in result
 assert not page.evaluate(visible)
 page.tap('#map')
 assert result in page.inner_text('#buoyReport')
 page.tap('#close')
 practice('dropBuoy')
 page.wait_for_function("document.querySelector('#status').textContent.includes('Buoy')")
 assert page.evaluate(visible)
 practice('endBuoy')
 assert not page.evaluate(visible)
 assert not errors,errors
 b.close()
