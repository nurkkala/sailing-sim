"""Select, move and delete waypoints on a phone chart without rebuilding the route."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
key='sailing-sim:v1:sail:dowling:sloop'
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(**p.devices['iPhone 13'])
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 el=lambda id:page.locator('#'+id)
 def tap(rx,ry):
  r=el('chart').bounding_box()
  page.touchscreen.tap(r['x']+r['width']*rx,r['y']+r['height']*ry)
 count=lambda:el('routeCount').text_content()
 saved=lambda:json.loads(page.evaluate("localStorage.getItem(%s)"%json.dumps(key)))['waypoints']
 page.goto(url+'?lake=dowling&boat=sloop&weather=clear')
 page.wait_for_function(ready)
 page.keyboard.press('1');page.keyboard.press('2')
 page.evaluate("document.querySelector('#map').click()")
 el('chart').wait_for(state='visible')
 # Three marks in open water, well apart.
 spots=[]
 for spot in [(.5,.5),(.54,.62),(.44,.56),(.5,.4),(.58,.5),(.46,.66)]:
  before=count()
  tap(*spot)
  if count()!=before:spots.append(spot)
  if len(spots)==3:break
 assert count()=='3 waypoints',(count(),spots)
 page.evaluate("document.querySelector('#close').click()")
 page.evaluate("document.querySelector('#map').click()")
 # Closing the chart saves. Wait for that record, not an earlier autosave with fewer marks.
 page.wait_for_function("JSON.parse(localStorage.getItem(%s)||'{}').waypoints?.length===3"%json.dumps(key))
 first=saved()
 assert [m[2] for m in first]==[1,2,3]

 # Tapping a numbered mark opens its actions and adds nothing.
 tap(*spots[1])
 el('markTools').wait_for(state='visible')
 assert el('markName').text_content()=='Waypoint 2' and count()=='3 waypoints'
 assert el('routeTools').is_hidden()
 # A tap on open water closes the actions, again without adding a point.
 tap(.5,.3)
 el('markTools').wait_for(state='hidden')
 assert count()=='3 waypoints' and el('routeTools').is_visible()

 # Move: land is refused, open water is previewed, and Cancel leaves the route alone.
 tap(*spots[1])
 el('markMove').tap()
 assert el('markConfirm').is_disabled() and 'new position' in el('markInfo').text_content()
 tap(.08,.08)
 assert el('markConfirm').is_disabled() and 'open water' in el('markInfo').text_content()
 target=(spots[1][0]+.05,spots[1][1]-.03)
 tap(*target)
 assert el('markConfirm').is_enabled() and 'confirm' in el('markInfo').text_content(),el('markInfo').text_content()
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/edit-route.png')
 el('markCancel').tap()
 assert el('markMove').is_visible() and count()=='3 waypoints'
 el('markDone').tap()
 page.evaluate("document.querySelector('#close').click()")
 assert saved()==first
 # Confirmed, only that mark moves. Order and numbers hold.
 page.evaluate("document.querySelector('#map').click()")
 tap(*spots[1])
 el('markMove').tap()
 tap(*target)
 el('markConfirm').tap()
 moved=saved()
 assert [m[2] for m in moved]==[1,2,3]
 assert moved[0]==first[0] and moved[2]==first[2] and moved[1][:2]!=first[1][:2],(first,moved)
 assert el('markName').text_content()=='Waypoint 2' and el('markMove').is_visible()
 print('Moved waypoint 2 by',round(((moved[1][0]-first[1][0])**2+(moved[1][1]-first[1][1])**2)**.5),'m')

 # Delete the middle of three. The ends stay in order, the far one closes up to number 2, and the next mark is unchanged.
 el('markDelete').tap()
 el('markTools').wait_for(state='hidden')
 assert count()=='2 waypoints'
 left=saved()
 assert [m[2] for m in left]==[1,2] and left[0]==first[0] and left[1][:2]==first[2][:2],left
 assert el('leg').text_content().startswith('WP 1'),el('leg').text_content()
 # Deleting the next mark makes the remaining one active.
 tap(*spots[0])
 assert el('markName').text_content()=='Waypoint 1 · Next'
 el('markDelete').tap()
 assert count()=='1 waypoint' and el('leg').text_content().startswith('WP 1')
 last=saved()
 assert len(last)==1 and last[0][:2]==first[2][:2]
 # The edited route survives a reload.
 page.reload()
 page.wait_for_function(ready)
 page.evaluate("document.querySelector('#map').click()")
 el('chart').wait_for(state='visible')
 assert count()=='1 waypoint'
 assert not errors,errors
 print('Waypoint editing passed')
 b.close()
