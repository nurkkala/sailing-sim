"""Exercise the live rigs and lake effects on desktop and a touch phone layout."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
checks=Path(__file__).with_name('effects-checks.js').read_text()
def observe(route):
 source=route.fetch()
 route.fulfill(response=source,body=source.text()+'\n'+checks)

with sync_playwright() as p:
 b=chromium(p,['--autoplay-policy=no-user-gesture-required'])
 for device in [dict(viewport={'width':1000,'height':720}),p.devices['iPhone 13']]:
  for lake,boat in [('harriet','sloop'),('apostles','cutter'),('dowling','sunfish')]:
   page=b.new_page(**device)
   page.set_default_timeout(90000)
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/src/main.js*',observe)
   page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'balanced'}))")
   page.goto(dev+'?lake='+lake+'&boat='+boat+'&weather=clear')
   page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
   print(boat,device['viewport'],page.evaluate('checkEffects()'),flush=True)
   if os.getenv('SHOTS'):page.screenshot(path=f"{os.environ['SHOTS']}/{boat}-{device['viewport']['width']}.png")
   if boat=='sunfish':
    page.wait_for_function('level()>.001')
    page.locator('#pause').click()
    page.wait_for_function('level()<.00001')
    page.keyboard.press('Escape')
    page.wait_for_function('level()>.001')
    page.locator('#sound').click()
    page.wait_for_function('level()<.00001')
   assert not errors,errors
   page.close()
 b.close()
