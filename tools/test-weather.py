from playwright.sync_api import sync_playwright
from browser import chromium
import re,sys
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e: (errors.append(e),print('error',e)))
 page.on('console',lambda m:print(m.text[:450]) if m.type=='error' else None)
 page.on('response',lambda r:print(r.url[:55],r.status) if not 'localhost' in r.url else None)
 # The live weather, radar and vessel feeds are refused, so a slow or changed feed cannot fail the build.
 # The app's offline handling is what gets tested.
 page.route(re.compile(r'open-meteo\.com|mesonet\.agron\.iastate\.edu|arcgis\.com'),lambda route:route.abort())
 page.goto('http://localhost:3000/'+(sys.argv[1] if len(sys.argv)>1 else ''))
 def state():
  return page.evaluate("['condition','pressure','clock','weatherUI','trafficCount','wxSource','leg'].map(k=>document.getElementById(k).textContent.slice(-145))")
 def click(id):page.evaluate("id=>document.getElementById(id).click()",id)
 def wait(fn):page.wait_for_function(fn,timeout=55000)
 def shot(n):page.screenshot(path='/tmp/'+n+'.jpg',quality=90,timeout=60000)
 wait("document.getElementById('pressure').textContent.length>0")
 print(state())
 click('wxToggle')
 page.locator('#scenario').select_option('storm')
 wait("document.querySelector('#condition').textContent.includes('Thunder')")
 wait("parseInt(document.getElementById('trafficCount').textContent)>0")
 shot('squall')
 click('hideRadar')
 shot('storm')
 click('wxToggle')
 page.locator('#traffic').select_option('public')
 page.locator('#scenario').select_option('live')
 # Before the next frame the old storm and simulated traffic also lack
 # "Loading" and "Checking". Wait for both new sources to render first.
 wait("""() => {
  const condition=document.getElementById('condition').textContent
  const source=document.getElementById('shipSource').textContent
  return /^(Current|Offline)/.test(condition) && source.includes('SubTel Forum') && !source.includes('Checking')
 }""")
 print(state())
 assert '0 in range' in state()[4] or 'No simulated vessels' in page.locator('#shipSource').inner_text()
 assert 'No simulated vessels' in page.locator('#shipSource').inner_text()
 shot('current')
 click('hideRadar')
 click('binoculars')
 click('fix')
 shot('optics')
 click('exitSight')
 click('map')
 page.locator('#chart').tap(position={'x':185,'y':42})
 print(state())
 assert 'WP 1' in state()[-1]
 shot('plot')
 click('center')
 click('underway')
 page.wait_for_timeout(1800)
 coords=page.locator('#boatCoords').inner_text()
 page.wait_for_timeout(1500)
 assert page.locator('#boatCoords').inner_text()!=coords
 click('underway')
 click('close')
 click('wxToggle')
 page.locator('#scenario').select_option('clear')
 page.locator('#traffic').select_option('sim')
 wait("parseInt(document.getElementById('trafficCount').textContent)>0")
 print(state())
 click('hideRadar')
 shot('finish')
 assert not errors
 b.close()
