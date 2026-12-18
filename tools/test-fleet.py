"""Test the launch picker, dinghy helm, sail controls and inland plotters."""
from playwright.sync_api import sync_playwright
from browser import chromium
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.set_default_timeout(65000)
 errors=[]
 page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 page.on('console',lambda m:print(m.text[:550]) if m.type=='error' else None)
 def shot(name): page.screenshot(path='/tmp/'+name+'.jpg',quality=90)
 def click(id): page.evaluate('id=>document.getElementById(id).click()',id)
 def read(id):return page.locator('#'+id).text_content()
 for lake,boat,sails in [('harriet','sloop',2),('dowling','sunfish',1),('apostles','cutter',3)]:
  if lake=='harriet':page.goto(url+'?lake=harriet&boat=sloop')
  else:
   click('settings')
   page.locator('#water').select_option(lake)
   page.locator('#vessel').select_option(boat)
   if lake=='dowling':shot('picker')
   with page.expect_navigation():click('launch')
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  print(lake,boat,read('depth'),read('course'),read('lakeTitle'),read('vesselTitle'))
  assert read('depth')!='—'
  assert page.locator('.keys .control:visible').count()==sails+1
  shot(lake)
  if lake=='apostles':
   assert read('vesselTitle')=='Joy'
   assert page.locator('#vessel option[value=cutter]').text_content()=='Joy · Island Packet 38'
   break
  click('camera')
  shot(lake+'-helm')
  if boat=='sloop':
   jib=read('jib')
   page.locator('[data-key=f]').tap()
   page.wait_for_function('old=>document.querySelector("#jib").textContent!==old',arg=jib)
  # Touch the physical tiller grip in the 390x844 cockpit.
  if lake=='harriet':
   page.mouse.move(112,514);page.mouse.down();page.mouse.move(166,514)
   page.wait_for_function('Number(document.querySelector("#dial").getAttribute("aria-valuenow"))< -5')
   page.mouse.up()
   print('Physical tiller turned the bow to port')
   # The next drag is relative to the current rudder position. Let the
   # tiller return to center before asking for the opposite turn.
   page.wait_for_function("document.querySelector('#dial').getAttribute('aria-valuenow')==='0'")
  d=page.locator('#dial').bounding_box()
  page.mouse.move(d['x']+d['width']/2,d['y']+d['height']/2)
  page.mouse.down();page.mouse.move(d['x']+1,d['y']+d['height']/2)
  page.wait_for_function('Number(document.querySelector("#dial").getAttribute("aria-valuenow"))>8')
  print('Tiller to port, rudder',page.locator('#dial').get_attribute('aria-valuenow'))
  page.mouse.up()
  click('map')
  page.locator('#chart').tap(position={'x':167,'y':139})
  print(read('leg'),read('boatCoords'))
  shot(lake+'-map')
  assert 'WP 1' in read('leg')
  click('close')
 assert not errors,errors
 b.close()
