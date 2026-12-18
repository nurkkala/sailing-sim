"""Graphics quality: each level changes what is drawn, Automatic steps down when frames stay slow and says so once, and the choice is remembered."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# Device pixels drawn per CSS pixel, and the share of shore trees drawn.
drawn="""async()=>{const {scene}=await import('/src/world/world.js');let all=0,shown=0
 scene.traverse(o=>{const f=o.userData.forest;if(f){all+=f.all;shown+=Math.min(f.all,o.geometry.drawRange.count)}})
 return {ratio:Math.round(document.querySelector('#scene').width/innerWidth*10)/10,trees:all?shown/all:1,forests:all>0}}"""
with sync_playwright() as p:
 # Software rendering always: the Automatic checks below need frames a real GPU would not make slow.
 b=chromium(p,soft=True)
 context=b.new_context(viewport={'width':500,'height':400},device_scale_factor=3)
 page=context.new_page()
 page.set_default_timeout(120000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 def choose(level):
  click('settings');page.locator('#tabDisplay').click();page.select_option('#graphics',level);note=page.locator('#frameNote').inner_text();click('close')
  return note
 # Pin the level first, so a slow test machine cannot change it under the checks.
 context.add_init_script("if(!localStorage.getItem('sailing-sim:v1:settings'))localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({graphics:'balanced',lesson:true}))")
 page.goto(dev+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 balanced=page.evaluate(drawn)
 assert balanced['forests'] and balanced=={'ratio':1.6,'trees':1,'forests':True},balanced
 choose('high')
 assert page.evaluate(drawn)['ratio']==2
 note=choose('low')
 low=page.evaluate(drawn)
 assert low['ratio']==1 and .45<low['trees']<.55,low
 # Low also turns the wake and spray down, as the Reduce switch does.
 assert page.evaluate("async()=>(await import('/src/sim/quality.js')).levels.low.few")
 # The choice is kept, and a fixed level is never changed automatically however slow the frames.
 page.reload();page.wait_for_function(ready)
 assert page.locator('#graphics').input_value()=='low' and page.evaluate(drawn)['ratio']==1
 choose('high')
 session=context.new_cdp_session(page)
 session.send('Emulation.setCPUThrottlingRate',{'rate':6})
 page.wait_for_timeout(12000)
 assert page.evaluate(drawn)['ratio']==2 and 'lowered' not in page.locator('#status').inner_text()
 # Automatic starts at Balanced and, with frames this slow, steps down to Low and says so.
 note=choose('auto')
 assert 'Now Balanced' in note,note
 assert page.evaluate(drawn)['ratio']==1.6
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Graphics lowered')",timeout=120000)
 assert page.evaluate(drawn)['ratio']==1
 # The frame time is shown, for comparing levels on a real device.
 click('settings')
 page.locator('#tabDisplay').click()
 note=page.locator('#frameNote').inner_text()
 assert 'Now Low, lowered to keep sailing smooth' in note and ' ms a frame' in note,note
 click('close')
 # Said once: after the notice clears it does not come back.
 page.wait_for_function("!document.querySelector('#status').textContent.startsWith('Graphics lowered')",timeout=60000)
 page.wait_for_timeout(9000)
 assert 'lowered' not in page.locator('#status').inner_text()
 # Next visit starts at Low without saying anything, and the setting still reads Automatic.
 page.reload();page.wait_for_function(ready)
 assert page.locator('#graphics').input_value()=='auto' and page.evaluate(drawn)['ratio']==1
 page.wait_for_timeout(6000)
 assert 'lowered' not in page.locator('#status').inner_text()
 # Choosing a level by hand takes it back.
 choose('balanced')
 assert page.evaluate(drawn)['ratio']==1.6
 assert not errors,errors
 print('Graphics quality passed')
 b.close()
