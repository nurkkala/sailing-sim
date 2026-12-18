"""The Hobie 16 loads on each water, has a crew control no other boat has, and flies a hull when overpowered."""
from playwright.sync_api import sync_playwright
from browser import chromium
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
 b=chromium(p)
 c=b.new_context(viewport={'width':1000,'height':640})
 c.add_init_script("if(!localStorage.getItem('sailing-sim:v1:settings'))localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
 page=c.new_page();page.set_default_timeout(120000)
 errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 read=lambda id:page.locator('#'+id).text_content()
 ready=lambda:page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 heel=lambda:int(read('heel').replace('°',''))
 # Another boat has no crew to move.
 page.goto(url+'?lake=dowling&boat=sloop&weather=clear');ready()
 assert page.locator('#crewControl').is_hidden() and page.locator('#vessel option[value=hobie]').count()==1
 page.keyboard.press('t');assert read('crewAt')=='Hiked'
 for lake in ['apostles','harriet','dowling']:
  page.goto(url+'?lake='+lake+'&boat=hobie&weather=clear&warp=4');ready()
  assert read('vesselTitle').strip().lower()=='hobie 16',read('vesselTitle')
  assert page.locator('#crewControl').is_visible() and read('crewAt')=='Hiked'
  assert page.locator('.keys .control.sail:visible').count()==2
  print(lake,read('speed'),read('depth'))
 # The crew moves with the button and the T key, and the control says where they are.
 page.locator('#crew').click();assert read('crewAt')=='Trapeze'
 page.keyboard.press('t');assert read('crewAt')=='In'
 assert 'in' in page.locator('#crew').get_attribute('aria-label').lower()
 # A fresh breeze on the beam with the crew sitting in: the windward hull lifts and she says so.
 page.evaluate("document.getElementById('settings').click()");page.locator('#tabWeather').click();page.select_option('#beaufort','5');page.keyboard.press('Escape')
 page.wait_for_function("parseInt(document.querySelector('#heel').textContent)>=8",timeout=120000)
 high=heel();print('Crew in, heel',high,'·',read('status'))
 page.wait_for_function("document.querySelector('#status').textContent.includes('Hull flying high')||parseInt(document.querySelector('#heel').textContent)>=12")
 page.screenshot(path='/tmp/hobie.png')
 # Recovery: send the crew out on the wire and she comes down.
 page.keyboard.press('t');page.keyboard.press('t');assert read('crewAt')=='Trapeze'
 page.wait_for_function("h=>parseInt(document.querySelector('#heel').textContent)<=h-5",arg=high)
 print('Crew on the trapeze, heel',heel())
 assert not errors,errors
 print('Hobie 16 passed in the browser')
 b.close()
