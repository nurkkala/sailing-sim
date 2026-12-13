"""Cross-track error and waypoint VMG on course, on either side, sailing away and after switching marks."""
import json,os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
key='sailing-sim:v1:sail:dowling:sunfish'
with sync_playwright() as p:
 b=chromium(p)
 def sail(x,z,heading,waypoints,leg,throttle=1):
  # Sails down and the motor running, so the boat goes exactly where she points.
  context=b.new_context(viewport={'width':1000,'height':720})
  record={'x':x,'z':z,'a':heading,'speed':4 if throttle>0 else 0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],
   'waypoints':waypoints,'leg':leg,'track':[round(x*10),round(z*10)],'fix':None,'raised':[False,False,False],'motor':True,'throttle':throttle}
  context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem(%s,%s)}"%(json.dumps(key),json.dumps(json.dumps(record))))
  page=context.new_page()
  page.set_default_timeout(90000)
  page.errors=[]
  page.on('pageerror',lambda e:page.errors.append(str(e)))
  page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
  page.wait_for_function(ready)
  page.locator('#navLeg').wait_for(state='visible')
  settle(page)
  return page
 def settle(page):
  # The ground track is smoothed, and a slow machine takes longer to catch up, so wait for VMG to hold steady.
  before=None
  for i in range(30):
   page.wait_for_timeout(1000)
   found=re.search(r'VMG (-?[\d.]+) kn',page.locator('#navLeg').inner_text())
   now=float(found.group(1)) if found else None
   if now is not None and before is not None and abs(now-before)<.11 and i>1:return
   before=now
 def reading(page):
  text=page.locator('#navLeg').inner_text()
  detail=text.split('\n')[1]
  vmg=float(re.search(r'VMG (-?[\d.]+) kn',detail).group(1))
  off=re.search(r'XTE (\d+) m (Port|Stbd)',detail)
  return (0,'') if 'On track' in detail else (int(off.group(1)),off.group(2)),vmg,text
 def until(page,ok):
  # The smoothed ground track catches up at the simulation's pace, which a slow machine stretches. Poll rather than trust one reading.
  for i in range(80):
   got=reading(page)
   if ok(*got):return got
   page.wait_for_timeout(500)
  return got
 # Speed through the water from the instruments. VMG is judged against it, since a slow machine settles at a different speed.
 knots=lambda page:float(page.locator('#speed').inner_text())
 # A leg running north up the middle of the lake, from (0,150) to (0,-250).
 north=[[0,-250,1]];start=[0,150]
 # On the line, heading up it.
 page=sail(0,100,0,north,start)
 (off,side),vmg,text=until(page,lambda fix,vmg,text:fix[0]<=2 and abs(vmg-knots(page))<=.4 and vmg>2.5)
 assert off<=2 and abs(vmg-knots(page))<=.4 and vmg>2.5,(text,knots(page))
 print('On course:',text.replace('\n',' / '))
 assert not page.errors,page.errors
 page.context.close()
 # East of a northbound leg is to starboard, west is to port. Parallel to the leg, most of the speed still counts.
 for offset,name in ((40,'Stbd'),(-30,'Port')):
  page=sail(offset,100,0,north,start)
  (off,side),vmg,text=until(page,lambda fix,vmg,text:knots(page)-.6<=vmg<=knots(page)+.2)
  assert abs(off-abs(offset))<=3 and side==name and knots(page)-.6<=vmg<=knots(page)+.2,(text,knots(page))
  print(name+' of the leg:',text.replace('\n',' / '))
  page.context.close()
 # Pointed away from the mark the distance opens, and so it does going astern while pointed at it.
 page=sail(0,100,180,north,start)
 (off,side),vmg,text=until(page,lambda fix,vmg,text:abs(vmg+knots(page))<=.4 and vmg<-2.5)
 assert abs(vmg+knots(page))<=.4 and vmg<-2.5 and 'ETA —' in text,(text,knots(page))
 print('Sailing away:',text.replace('\n',' / '))
 page.context.close()
 page=sail(0,100,0,north,start,-1)
 settle(page)
 (off,side),vmg,text=until(page,lambda fix,vmg,text:abs(vmg+knots(page))<=.4 and vmg<-1)
 assert abs(vmg+knots(page))<=.4 and vmg<-1,(text,knots(page))
 print('Astern:',text.replace('\n',' / '))
 page.context.close()
 # Skipping to the next mark measures from a new leg drawn from the boat.
 page=sail(40,100,0,[[0,-250,1],[150,-250,2]],start)
 (off,side),vmg,text=reading(page)
 assert off>=35 and text.startswith('WP 1'),text
 page.keyboard.press('m')
 page.locator('#skip').click()
 page.keyboard.press('m')
 page.wait_for_function("document.querySelector('#navLeg').textContent.startsWith('WP 2')")
 settle(page)
 (off,side),vmg,text=until(page,lambda fix,vmg,text:fix[0]<=6 and vmg>2.5)
 assert text.startswith('WP 2') and off<=6 and vmg>2.5,text
 print('After skipping:',text.replace('\n',' / '))
 # And it survives a reload with the leg it had.
 page.wait_for_timeout(5000)
 page.reload()
 page.wait_for_function(ready)
 page.locator('#navLeg').wait_for(state='visible')
 page.wait_for_timeout(1500)
 (off,side),vmg,text=reading(page)
 assert text.startswith('WP 2') and off<=12,text
 assert not page.errors,page.errors
 b.close()
