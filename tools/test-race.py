"""Course placement from four different chart scales, side choice, restart and exit."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as p:
 b=chromium(p)
 for lake in ['dowling','harriet','portage','apostles']:
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url+'?lake='+lake+'&boat=sloop&weather=clear')
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  tap=lambda id:page.tap('#'+id)
  tap('map')
  tap('courseMode')
  tap('center')
  for i in range({'apostles':4,'portage':2}.get(lake,0)):tap('plus')
  page.locator('#chart').scroll_into_view_if_needed()
  r=page.locator('#chart').bounding_box()
  def mark(dx,dz):
   page.touchscreen.tap(r['x']+r['width']*(.5+dx),r['y']+r['height']*(.5+dz))
  mark(.09,.05)
  mark(.09,.05)
  assert '35 m' in page.inner_text('#raceInfo'),lake
  mark(.09,-.1)
  assert page.is_visible('#roundSide'),lake
  page.select_option('#roundSide','1')
  mark(.2,.03)
  assert page.is_enabled('#raceStart'),lake
  tap('raceStart')
  page.wait_for_function("document.querySelector('#navLeg').textContent.startsWith('Start in')")
  tap('map')
  assert page.inner_text('#raceStart')=='Restart race'
  tap('raceStart')
  page.wait_for_selector('#nextMark')
  assert not page.text_content('#nextMark strong'),lake
  tap('map')
  tap('courseMode')
  assert page.is_visible('#routeTools')
  assert not errors,errors
  print(lake,flush=True)
  page.close()
 b.close()
