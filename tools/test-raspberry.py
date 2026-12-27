"""Walk from Joy to the lighthouse, revisit the steps, then motor away."""
import os
from playwright.sync_api import sync_playwright,expect
from browser import chromium

url=os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as pw:
 b=pw.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(pw)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=.65)
 page.set_default_timeout(90000)
 page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def tap(selector):page.locator(selector).tap()
 def wait(selector,text):expect(page.locator(selector)).to_contain_text(text,timeout=90000)
 page.goto(url+'?lake=apostles&boat=cutter&adventure=raspberry-light&warp=3')
 wait('#quickAshore','Go ashore')
 assert page.is_hidden('#navLeg') and page.is_visible('#quickAshore')
 # Touch the visible propeller even when the motor is unavailable.
 def locked(reason):
  assert page.is_disabled('#motor') and page.is_visible('#motor .lucide-lock-keyhole')
  r=page.locator('#motor').bounding_box()
  page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
  wait('#motorHint',reason)
  assert page.is_hidden('#engine') and page.get_attribute('#motor','aria-pressed')=='false'
 locked('Cast off to start the motor')
 assert page.inner_text('#quickSecure')=='Cast off'
 tap('#quickAshore')
 wait('#status','Raspberry Island pier')
 locked('Back aboard')
 assert page.is_visible('#walkPad') and page.is_hidden('#quickSecure')
 button=page.locator('#forward').bounding_box()
 page.mouse.move(button['x']+button['width']/2,button['y']+button['height']/2)
 page.mouse.down()
 try:
  wait('#status','Tramway steps')
  wait('#vesselTitle','Complete')
  wait('#status','Raspberry Island Light')
 finally:page.mouse.up()
 tap('#map')
 wait('#position','Ashore · Raspberry Island Light')
 page.select_option('#shorePlace','stairs')
 tap('#goHere')
 wait('#status','Tramway steps')
 tap('#quickAshore')
 wait('#quickAshore','Go ashore')
 tap('#quickSecure')
 expect(page.locator('#quickAshore')).to_be_hidden(timeout=90000)
 assert page.is_hidden('#motorHint') and page.is_hidden('#motor .lucide-lock-keyhole')
 tap('#motor')
 wait('#throttle','Neutral')
 for i in range(3):tap('[data-throttle="1"]')
 # The boat starts in a shallow berth. The water gets deeper off the end.
 page.wait_for_function("parseFloat(document.getElementById('depth').textContent)>7 && parseFloat(document.getElementById('speed').textContent)>5")
 assert not errors,errors
 print('Pier to light, chart jump, return and cast-off into deeper water passed')
 b.close()
