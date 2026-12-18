"""Larger text that still fits and still taps true, less motion on request, and cues that do not depend on colour."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(**p.devices['iPhone 13'])
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 el=lambda id:page.locator('#'+id)
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 inside=lambda id:page.evaluate("id=>{const b=document.getElementById(id).getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1}",id)
 page.goto(url+'?lake=dowling&boat=sloop&weather=clear')
 page.wait_for_function(ready)
 click('lessonLater')
 page.keyboard.press('1');page.keyboard.press('2')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Sails down')")
 small=el('status').bounding_box()['height']
 # Largest text: the notice grows, and it and the settings panel still fit the screen.
 click('settings')
 page.locator('#tabDisplay').click()
 before=page.evaluate("document.querySelector('#prefsDisplay label').getBoundingClientRect().height")
 page.select_option('#textSize','1.3')
 assert abs(page.evaluate("document.querySelector('#prefsDisplay label').getBoundingClientRect().height")/before-1.3)<.06
 assert inside('panel')
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/large-text.png')
 click('close')
 page.wait_for_timeout(300)
 assert el('status').bounding_box()['height']>small*1.2 and inside('status')
 # Taps on the enlarged chart still land where the finger is: a mark goes down and the same spot selects it.
 click('map');el('chart').wait_for(state='visible')
 assert inside('panel')
 r=el('chart').bounding_box()
 spot=None
 for rx,ry in ((.5,.5),(.54,.62),(.44,.56),(.5,.4)):
  page.touchscreen.tap(r['x']+r['width']*rx,r['y']+r['height']*ry)
  if el('routeCount').text_content()=='1 waypoint':spot=(rx,ry);break
 assert spot
 page.touchscreen.tap(r['x']+r['width']*spot[0],r['y']+r['height']*spot[1])
 el('markTools').wait_for(state='visible')
 assert el('markName').text_content().startswith('Waypoint 1') and el('routeCount').text_content()=='1 waypoint'
 click('markDone');click('close')
 # Remembered, and never a trap: the setting is back to Standard in one change.
 page.wait_for_timeout(300)
 page.reload();page.wait_for_function(ready)
 assert el('textSize').input_value()=='1.3'
 click('settings');page.locator('#tabDisplay').click();page.select_option('#textSize','1');click('close')
 page.wait_for_timeout(300)
 assert 'text' not in page.evaluate("localStorage.getItem('sailing-sim:v1:settings')")
 # Cues beyond colour are an option, off to begin with: plain underlines, a solid bar, no underlined sheet.
 weak="()=>{const bar=document.querySelector('.power');bar.classList.add('weak');const s=String(getComputedStyle(bar).backgroundImage);bar.classList.remove('weak');return s}"
 assert page.evaluate("getComputedStyle(document.querySelector('.helm u+u')).borderBottomStyle")=='solid'
 assert not page.evaluate(weak).startswith('repeating-linear-gradient')
 assert not el('cues').is_checked()
 click('settings');page.locator('#tabDisplay').click();el('cues').check();click('close')
 # Switched on, and remembered. The starboard track has a broken underline, low power is striped, and the sheet to haul is underlined and bold.
 page.wait_for_timeout(300)
 page.reload();page.wait_for_function(ready)
 assert el('cues').is_checked()
 assert page.evaluate("getComputedStyle(document.querySelector('.helm u+u')).borderBottomStyle")=='dashed'
 assert page.evaluate("getComputedStyle(document.querySelector('.helm u')).borderBottomStyle")=='solid'
 assert page.evaluate("""()=>{const bar=document.querySelector('.power');bar.classList.add('weak');const s=String(getComputedStyle(bar).backgroundImage);bar.classList.remove('weak');return s}""").startswith('repeating-linear-gradient')
 assert page.evaluate("""()=>{const key=document.querySelector('[data-key=w]');key.classList.add('want');const out=getComputedStyle(key).textDecorationLine+' '+getComputedStyle(key).fontWeight;key.classList.remove('want');return out}""")=='underline 700'
 assert not errors,errors
 context.close()

 # Reduced motion: no interface transitions, and the cockpit view rocks far less in the same sea.
 def rocking(reduce):
  context=b.new_context(viewport={'width':900,'height':640},reduced_motion='reduce' if reduce else 'no-preference')
  page=context.new_page();page.set_default_timeout(90000)
  page.goto(dev+'?lake=apostles&boat=cutter&weather=clear')
  page.wait_for_function(ready)
  if reduce:
   assert page.evaluate("getComputedStyle(document.querySelector('.power')).transitionDuration") in ('0s','0s, 0s')
   assert page.evaluate("getComputedStyle(document.querySelector('button')).transitionDuration")=='0s'
  page.evaluate("document.getElementById('settings').click()");page.locator('#tabWeather').click();page.select_option('#beaufort','6');page.keyboard.press('Escape')
  for key in '123':page.keyboard.press(key)
  page.evaluate("document.getElementById('camera').click()")
  # Let the sea build, then watch the horizon tilt from the helm.
  page.wait_for_timeout(9000)
  swing=page.evaluate("""async()=>{const {cam}=await import('/src/world/world.js');let low=9,high=-9
   for(let i=0;i<90;i++){await new Promise(done=>requestAnimationFrame(done));low=Math.min(low,cam.rotation.z);high=Math.max(high,cam.rotation.z)}
   return high-low}""")
  context.close()
  return swing
 free,damped=rocking(False),rocking(True)
 assert free>.004 and damped<free*.45,(free,damped)
 print('Access passed: horizon swing %.3f rad normally, %.3f with reduced motion'%(free,damped))
 b.close()
