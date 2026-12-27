"""Close Chromium completely, stop the origin and relaunch saved lake packages."""
import os
import http.server,threading,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import chromium

class Host(http.server.SimpleHTTPRequestHandler):
 broken=False
 def log_message(self,*args):pass
 def do_GET(self):
  if self.broken and self.path.endswith('pine.webp'):
   self.send_error(503)
   return
  try:super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass

with tempfile.TemporaryDirectory() as root,tempfile.TemporaryDirectory() as profile,sync_playwright() as p:
 Path(root,'preview').symlink_to(Path(os.environ.get('PAGES_BUILD','docs')).resolve(),target_is_directory=True)
 def handler(*args):return Host(*args,directory=root)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
 url=f'http://127.0.0.1:{server.server_port}/preview/'
 threading.Thread(target=server.serve_forever,daemon=True).start()
 errors=[]
 def open_app(offline,installed=False):
  context=chromium(p,profile=profile)
  context.set_offline(offline)
  page=context.pages[0]
  if installed:page.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
  page.set_default_timeout(60000)
  page.set_viewport_size({'width':390,'height':700})
  page.on('pageerror',lambda e:errors.append(str(e)))
  return context,page
 def sail(query):
  response=page.goto(url+query)
  if not response.ok:raise AssertionError((response.status,response.text()[:180]))
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  if page.locator('#lessonLater').is_visible():page.locator('#lessonLater').click()
 def packages():
  page.locator('#settings').click()
  page.locator('#offlineLakes summary').click()
  page.wait_for_selector('#lakeList button')
  assert page.locator('#lakeList>div').count()==4
  assert page.locator('#lakeList').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
 def button(lake,name):
  return page.locator(f'#lakeList [data-lake={lake}] button').filter(has_text=name)
 context,page=open_app(False)
 sail('?lake=harriet')
 packages()
 for lake in ['harriet','dowling','portage','apostles']:
  assert 'MB' in page.locator(f'#lakeList [data-lake={lake}]').inner_text()
  button(lake,'Download').click()
  button(lake,'Remove').wait_for()
  assert 'Downloaded' in page.locator(f'#lakeList [data-lake={lake}]').text_content()
 def cache_names():
  return page.evaluate("async()=> (await caches.keys()).filter(n=>n.includes('/preview/:')).sort()")
 before=cache_names()
 assert len(before)==4,before
 button('harriet','Update').click()
 page.wait_for_function("document.querySelector('#packageNote').textContent.includes('Each lake')")
 after=cache_names()
 assert len(after)==4 and before!=after,(before,after,page.locator("#packageNote").inner_text())
 Host.broken=True
 button('dowling','Update').click()
 page.wait_for_function("document.querySelector('#packageNote').textContent.includes('Could not finish')")
 assert cache_names()==after
 context.close()
 server.shutdown()
 server.server_close()
 context,page=open_app(True)
 sail('?lake=apostles')
 assert page.locator('#lakeTitle').inner_text()=='Apostle Islands'
 page.click('#settings')
 page.click('#tabAdventures')
 with page.expect_navigation():page.click('[data-adventure=raspberry-light]')
 page.wait_for_selector('#quickAshore')
 packages()
 button('apostles','Remove').click()
 button('apostles','Download').wait_for()
 assert len(cache_names())==3
 # Removing the current lake disables that launch, even during an adventure.
 assert page.is_visible('#launch') and page.is_disabled('#launch')
 page.select_option('#water','dowling')
 assert page.is_enabled('#launch')
 context.close()
 context,page=open_app(True)
 # The home-screen URL has no selected lake. Only downloaded lakes can load.
 sail('')
 assert any('lake='+lake in page.url for lake in ['dowling','harriet','portage']),page.url
 for lake,title in [('harriet','Lake Harriet'),('portage','Portage Lake'),('dowling','Dowling Lake')]:
  sail('?lake='+lake+'&traffic=public&weather=live')
  assert page.locator('#lakeTitle').inner_text()==title
  page.locator('#wxToggle').click()
  page.wait_for_function("document.querySelector('#shipSource').textContent.includes('AIS unavailable')")
  assert 'No simulated vessels' in page.locator('#shipSource').inner_text()
  page.wait_for_function("document.querySelector('#wxSource').textContent.includes('Weather unavailable')")
  print(title,'loaded after closing the browser and shutting down the server')
  page.locator('#hideRadar').click()
  page.locator('#map').click()
  assert page.locator('#boatCoords').inner_text()
  page.locator('#close').click()
 page.evaluate("document.querySelector('#settings').click()")
 page.locator('#offlineLakes summary').click()
 button('portage','Remove').click()
 button('portage','Download').wait_for()
 assert len(cache_names())==2
 page.wait_for_function("document.querySelector('#water option[value=portage]').disabled")
 assert not page.locator('#water option[value=dowling]').is_disabled()
 assert page.locator('#adventureList [data-lake=apostles]:enabled').count()==0
 assert not page.locator('#adventureOffline').evaluate('el=>el.hidden')
 # An offline visit with no traffic parameter must remember the selected feed.
 sail('?lake=dowling')
 assert page.locator('#traffic').input_value()=='public'
 assert page.goto(url+'?lake=portage').status==503
 context.close()
 # Simulate the installed app with no connection and a different default download.
 context,page=open_app(True,True)
 sail('')
 fallback=page.evaluate("new URL(location.href).searchParams.get('lake')")
 target='harriet' if fallback=='dowling' else 'dowling'
 def save_waypoint(lake):
  sail('?lake='+lake+'&boat=sunfish')
  page.click('#map')
  r=page.locator('#chart').bounding_box()
  page.mouse.click(r['x']+r['width']*.5,r['y']+r['height']*.5)
  page.wait_for_function("lake=>JSON.parse(localStorage.getItem('sailing-sim:v1:sail:'+lake+':sunfish'))?.waypoints.length===1",arg=lake)
 save_waypoint(target)
 context.close()
 context,page=open_app(True,True)
 page.goto(url,wait_until='commit')
 page.wait_for_url('**/?lake='+target+'&boat=sunfish')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 assert page.text_content('#vesselTitle')=='Sunfish'
 page.click('#map')
 assert page.text_content('#routeCount')=='1 waypoint'
 page.click('#close')
 packages()
 button(target,'Remove').click()
 button(target,'Download').wait_for()
 context.close()
 context,page=open_app(True,True)
 sail('')
 assert page.evaluate("new URL(location.href).searchParams.get('lake')")==fallback
 # Same lake, non-default boat. No second navigation is needed.
 save_waypoint(fallback)
 context.close()
 context,page=open_app(True,True)
 sail('')
 assert page.text_content('#vesselTitle')=='Sunfish'
 page.click('#map')
 assert page.text_content('#routeCount')=='1 waypoint'
 assert not errors,errors
 context.close()
