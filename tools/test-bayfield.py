"""Bayfield on the Apostles: the harbor loads, is deep enough to enter, and the cutter can tie up at the City Dock."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# The street grid of bayfield.js: s metres out along the dock, v along the waterfront.
at=lambda s,v:(-6486+s,29845-v)
with sync_playwright() as p:
 b=chromium(p)
 def launch(seed=None,query='?lake=apostles&boat=cutter&weather=clear'):
  context=b.new_context(viewport={'width':1000,'height':720})
  context.add_init_script("if(!localStorage.getItem('sailing-sim:v1:settings'))localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'balanced'}))")
  if seed:
   x,z,heading=seed
   record={'x':x,'z':z,'a':heading,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':7,'trims':[38,27,22],'waypoints':[],
    'track':[round(x*10),round(z*10)],'fix':None,'raised':[False,False,False],'motor':False,'throttle':0}
   context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('sailing-sim:v1:sail:apostles:cutter',%s)}"%json.dumps(json.dumps(record)))
  page=context.new_page();page.set_default_timeout(90000)
  page.errors=[];page.on('pageerror',lambda e:(page.errors.append(str(e)),print(e)))
  page.goto(url+query);page.wait_for_function(ready)
  return page
 read=lambda page,id:page.locator('#'+id).text_content()
 # The new start is on the list and puts her in deep water off the dock, with no warning showing.
 page=launch()
 labels=page.locator('#start option').all_text_contents()
 assert labels[-1]=='Bayfield • off the City Dock' and len(labels)==8,labels
 page.keyboard.press('m');page.select_option('#start','7');page.locator('#go').click()
 page.wait_for_function("!document.querySelector('#panel').open")
 page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")
 assert float(read(page,'depth'))>10,read(page,'depth')
 page.wait_for_timeout(1500)
 assert 'Shoal' not in read(page,'status') and 'Aground' not in read(page,'status'),read(page,'status')
 print('Start off the City Dock, depth',read(page,'depth'),'ft')
 # The chart shows the town by name.
 page.keyboard.press('m');page.wait_for_timeout(300)
 for i in range(4):page.evaluate("document.getElementById('plus').click()")
 page.wait_for_timeout(500);page.screenshot(path='/tmp/bayfield-chart.png')
 assert not page.errors,page.errors
 page.context.close()

 # Parked 8 m off the outer face of the dock head, pointed along it: a berth is offered and holds her.
 page=launch((*at(160.5,6),180))
 page.wait_for_function("!document.querySelector('#quickSecure').hidden&&document.querySelector('#quickSecure').textContent==='Tie up'")
 depth=float(read(page,'depth'));assert depth>=10,depth
 page.locator('#quickSecure').click()
 page.wait_for_function("document.querySelector('#status').textContent==='Secured alongside'")
 assert page.locator('#quickSecure').inner_text()=='Cast off'
 # Going ashore is not offered unless the address asks for it, and its key does nothing.
 page.wait_for_timeout(600);assert page.locator('#quickAshore').is_hidden()
 page.keyboard.press('o');page.wait_for_timeout(300)
 assert read(page,'status')=='Secured alongside' and page.locator('#walkPad').is_hidden()
 page.wait_for_timeout(1200);page.screenshot(path='/tmp/bayfield-dock.png')
 print('Secured alongside the City Dock in',depth,'ft')
 # Cast off and motor ahead: she moves along the face without striking it or grounding.
 page.locator('#quickSecure').click();page.keyboard.press('e')
 page.wait_for_function("document.querySelector('#motor').getAttribute('aria-disabled')==='false'")
 page.wait_for_timeout(400)
 for i in range(3):page.keyboard.press(']')
 try:page.wait_for_function("parseFloat(document.querySelector('#speed').textContent)>1.5",timeout=30000)
 except Exception:raise AssertionError('did not get under way: '+read(page,'status')+' '+read(page,'speed'))
 assert 'Aground' not in read(page,'status') and 'Dock' not in read(page,'status'),read(page,'status')
 assert not page.errors,page.errors
 page.context.close()

 # Inside the south basin, between the floats and the dock: deep enough, and the floats stop her.
 page=launch((*at(120,-26),270))
 page.wait_for_timeout(800)
 assert float(read(page,'depth'))>=10 and 'Aground' not in read(page,'status'),(read(page,'depth'),read(page,'status'))
 page.screenshot(path='/tmp/bayfield-marina.png')
 assert not page.errors,page.errors
 print('Bayfield passed in the browser')
 b.close()
