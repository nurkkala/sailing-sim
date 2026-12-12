"""Test the Dowling Lake shore and chart on a phone-sized browser."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3023/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.set_default_timeout(75000)
 errors=[]
 page.on('pageerror',lambda err:(errors.append(str(err)),print(err)))
 page.on('console',lambda msg:print(msg.text[:300]) if msg.type=='error' else None)
 def click(id):page.evaluate('id=>document.getElementById(id).click()',id)
 def capture(n):page.screenshot(path='/tmp/shore-'+n+'.jpg',quality=92)
 response=page.goto(url+'?lake=dowling&boat=sloop')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 print(response.status,page.title(),page.locator('#depth').inner_text())
 capture('boat')
 click('map')
 assert page.locator('#shoreView').is_visible()
 capture('chart')
 click('shoreView')
 page.wait_for_selector('#panel',state='hidden')
 capture('elevated')
 page.set_viewport_size({'width':1100,'height':686})
 capture('wide')
 click('camera')
 click('camera')
 assert page.locator('body.cockpit').count()==1
 click('camera');click('camera')
 assert not errors,errors
 print('Chart, Shore view, and camera cycle passed')
 browser.close()
