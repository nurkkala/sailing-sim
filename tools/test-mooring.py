"""Anchor, swing, weigh and restore on reload, then tie up at a dock, cast off and leave."""
import json,math,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
speed="parseFloat(document.querySelector('#speed').textContent)"
status=lambda page:page.locator('#status').inner_text()
def position(page):
 page.keyboard.press('m')
 text=page.locator('#boatCoords').inner_text()
 page.keyboard.press('m')
 lat,lon=[float(part.split('°')[0]) for part in text.split(' · ')[:2]]
 return lat,-lon   # shown as degrees west
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(viewport={'width':1000,'height':720})
 def launch(query):
  page=context.new_page()
  page.set_default_timeout(90000)
  page.errors=[]
  page.on('pageerror',lambda e:page.errors.append(str(e)))
  page.goto(url+query)
  page.wait_for_function(ready)
  return page

 # Anchoring is refused at speed, allowed once the boat has slowed.
 query='?lake=dowling&boat=sunfish&weather=clear'
 # The simulation runs four times faster for the anchoring half, which is mostly waiting for her to slow and swing.
 page=launch(query+'&warp=4')
 page.wait_for_function(speed+'>2')
 assert page.locator('#quickSecure').is_hidden()
 page.keyboard.press('k')
 assert not status(page).startswith('At anchor')
 page.keyboard.press('1')
 page.wait_for_function(speed+'<=1')
 page.wait_for_function("document.querySelector('#quickSecure').textContent==='Drop anchor'&&!document.querySelector('#quickSecure').hidden")
 page.locator('#quickSecure').click()
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('At anchor')")
 rode=int(status(page).split('·')[1].split('m')[0])
 assert 3<=rode<=200,rode
 assert page.locator('#quickSecure').inner_text()=='Weigh anchor'
 assert page.locator('#motor').is_disabled()
 page.keyboard.press('e')
 assert page.inner_text('#motorHint')=='Weigh anchor to start the motor'
 assert page.is_hidden('#engine') and status(page).startswith('At anchor')
 # She swings to the wind inside her circle and goes nowhere, sail up or not.
 start=position(page)
 page.keyboard.press('1')
 page.wait_for_timeout(8000)
 here=position(page)
 metres=math.hypot((here[0]-start[0])*111172,(here[1]-start[1])*111172*math.cos(math.radians(here[0])))
 assert metres<=2*rode,(metres,rode)
 assert float(page.locator('#speed').inner_text())==0
 print('At anchor on',rode,'m of rode, moved',round(metres,1),'m in 8 s')

 # A set anchor is still set after a reload.
 page.reload()
 page.wait_for_function(ready)
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('At anchor')")
 again=position(page)
 assert abs(again[0]-here[0])<.0003 and abs(again[1]-here[1])<.0004,(here,again)
 assert page.locator('#quickSecure').inner_text()=='Weigh anchor'
 # Weighing anchor lets her sail again.
 page.keyboard.press('k')
 page.wait_for_function("!document.querySelector('#status').textContent.startsWith('At anchor')")
 # She lies head to wind at anchor, so the motor takes her off rather than the sail.
 page.keyboard.press('e')
 page.wait_for_function(speed+'>1')
 assert not page.errors,page.errors
 page.close()

 # Docking. Park the boat beside a pier through a saved sail, since steering there by hand is slow.
 docks=json.loads(Path('data/dowling.json').read_text())['docks']
 origin='sailing-sim:v1:sail:dowling:sunfish'
 def beside(dock,side,off,along):
  u,v,U,V=dock
  dx,dz=U-u,V-v
  length=math.hypot(dx,dz)
  x=u+dx*along+side*off*dz/length
  z=v+dz*along-side*off*dx/length
  heading=math.degrees(math.atan2(dx,-dz))%360
  return x,z,heading
 def seed(x,z,heading):
  record={'x':x,'z':z,'a':heading,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],'waypoints':[],
   'track':[round(x*10),round(z*10)],'fix':None,'raised':[False,False,False],'motor':False,'throttle':0}
  context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem(%s,%s)}"%(json.dumps(origin),json.dumps(json.dumps(record))))
 tied=None
 for dock in sorted(docks,key=lambda d:-math.hypot(d[2]-d[0],d[3]-d[1])):
  for side in (1,-1):
   x,z,heading=beside(dock,side,4.2,.75)
   context.close()
   context=b.new_context(viewport={'width':1000,'height':720})
   seed(x,z,heading)
   page=launch(query)
   page.wait_for_timeout(600)
   if page.locator('#quickSecure').is_visible() and page.locator('#quickSecure').inner_text()=='Tie up':
    tied=(dock,side);break
   page.close()
  if tied:break
 assert tied,'No pier offered a berth'
 dock,side=tied
 before=position(page)
 page.locator('#quickSecure').click()
 page.wait_for_function("document.querySelector('#status').textContent==='Secured alongside'")
 assert page.locator('#quickSecure').inner_text()=='Cast off'
 assert page.locator('#motor').is_disabled()
 assert page.get_attribute('#motor','title')=='Cast off to start the motor'
 page.focus('#motor')
 page.keyboard.press('Space')
 assert page.inner_text('#motorHint')=='Cast off to start the motor'
 assert page.is_hidden('#engine') and page.is_hidden('#panel') and status(page)=='Secured alongside'
 # Raising sail at the dock does not move her.
 page.keyboard.press('1')
 page.wait_for_timeout(5000)
 held=position(page)
 assert abs(held[0]-before[0])<.00002 and abs(held[1]-before[1])<.00003,(before,held)
 page.keyboard.press('1')
 print('Secured alongside a',round(math.hypot(dock[2]-dock[0],dock[3]-dock[1]),1),'m pier')

 # Cast off and motor away. The boat must never cross the pier line.
 page.locator('#quickSecure').click()
 page.wait_for_function("document.querySelector('#status').textContent!=='Secured alongside'")
 page.wait_for_function("document.querySelector('#motor').getAttribute('aria-disabled')==='false'")
 assert page.get_attribute('#motor','title')=='Start the motor' and page.is_hidden('#motorHint')
 page.keyboard.press('e')
 page.wait_for_function(speed+'>=1')
 lat0,lon0=json.loads(Path('data/lakes.json').read_text())['dowling']['origin']
 def local(lat,lon):
  return (lon-lon0)*111320*math.cos(math.radians(lat)),-(lat-lat0)*111172
 def sideOf(point):
  u,v,U,V=dock
  return (U-u)*(point[1]-v)-(V-v)*(point[0]-u)
 first=sideOf((x,z))
 # Each frame advances by at most 0.32 s. On software WebGL the wall clock can run much faster.
 # Ask the existing pagehide handler to save a fresh simulation timestamp before each read.
 clock="""([key,target])=>{
  window.dispatchEvent(new Event('pagehide'))
  const now=JSON.parse(localStorage.getItem(key)).simTime
  return now>=target && now
 }"""
 start=page.evaluate(clock,[origin,0])
 for step in range(6):
  now=page.wait_for_function(clock,arg=[origin,start+1.5*(step+1)],polling=250).json_value()
  spot=local(*position(page))
  u,v,U,V=dock
  f=((spot[0]-u)*(U-u)+(spot[1]-v)*(V-v))/((U-u)**2+(V-v)**2)
  assert not(0<=f<=1 and sideOf(spot)*first<0),'crossed the pier at '+str(spot)
 away=math.hypot(spot[0]-x,spot[1]-z)
 assert 3<away<80,away
 print('Cast off and motored',round(away,1),'m clear in',round(now-start,1),'simulated seconds without crossing the pier')
 assert not page.errors,page.errors
 b.close()
