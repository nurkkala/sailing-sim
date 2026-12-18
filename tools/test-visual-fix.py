"""Two different positions must give identical practice charts even when zoomed."""
import os,sys,json,re
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as p:
 b=chromium(p)
 views=[]
 for z in [100,-50]:
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  record={'x':0,'z':z,'a':0,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],
   'waypoints':[[0,-220,1]],'leg':[0,100],'track':[0,z*10],'fix':None,'raised':[False,False,False],'strength':0}
  page.add_init_script("localStorage.setItem('sailing-sim:v1:sail:dowling:sunfish',%s)"%json.dumps(json.dumps(record)))
  page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
  page.wait_for_selector('#navLeg')
  tap=lambda id:page.tap('#'+id)
  tap('settings')
  tap('tabSail')
  tap('fixPractice')
  page.keyboard.press('v')
  for id in ['scope','weatherUI','mini','nextMark','navLeg']:assert not page.is_visible('#'+id),id
  tap('binoculars')
  page.wait_for_function("document.querySelector('#bearing').textContent.includes('T')")
  tap('exitSight')
  tap('map')
  for id in ['center','boatCoords','leg','routeTools','moveBoat']:assert not page.is_visible('#'+id),id
  tap('plus')
  tap('plus')
  page.evaluate('document.fonts.ready')
  views.append(page.eval_on_selector('#chart','c=>c.toDataURL()'))
  assert page.is_disabled('#submitFix')
  tap('chart')
  tap('submitFix')
  result=page.inner_text('#fixResult')
  assert 'Position error' in result and abs(int(re.search(r'(\d+) m',result)[1])-abs(z))<=2,result
  tap('exitFix')
  assert page.is_visible('#boatCoords') and page.is_disabled('#minus')
  tap('close')
  page.wait_for_selector('#nextMark')
  assert page.is_visible('#mini') and 'WP 1' in page.inner_text('#navLeg')
  tap('wxToggle')
  assert page.is_visible('#scope')
  assert not errors,errors
  page.close()
 assert views[0]==views[1],'Chart changes with boat position'
 b.close()
