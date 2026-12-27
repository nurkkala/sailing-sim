"""Choose, finish and replay short trips without replacing an ordinary sail."""
import json,os
from playwright.sync_api import sync_playwright,expect
from browser import chromium

url=os.getenv('BASE_URL','http://localhost:3000/')
slot='sailing-sim:v1:sail:apostles:cutter'
record=dict(x=240,z=-178,a=271,speed=0,simTime=30,epoch=1784386800000,locationId=0,
 trims=[38,27,22],waypoints=[[1200,-520,7]],track=[2400,-1780],raised=[False]*3)
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=.6)
 errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 page.set_default_timeout(90000)
 page.add_init_script("""if(!sessionStorage.seeded){
  sessionStorage.seeded=1
  localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low',auto:false,weather:'showers'}))
  localStorage.setItem('%s',JSON.stringify(%s))
 }"""%(slot,json.dumps(record)))
 def saved():
  return page.evaluate("key=>localStorage.getItem(key)",slot)
 def ready():
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 def tap(selector):
  page.locator(selector).tap()
 def launch(selector):
  with page.expect_navigation():tap(selector)
  ready()
 def wait(selector,text):
  expect(page.locator(selector)).to_contain_text(text,timeout=90000)
 page.goto(url+'?lake=apostles&boat=cutter')
 ready()
 wait('#navLeg','WP 7')
 tap('#settings')
 tap('#tabAdventures')
 assert page.is_visible('#prefsAdventures') and page.is_hidden('#prefsBoat')
 assert page.locator('#adventureList button').count()>=3
 launch('[data-adventure=bayfield-ashore]')
 before=saved()
 assert json.loads(before)['waypoints']==record['waypoints']
 assert page.is_hidden('#lessonOffer') and page.is_visible('#quickAshore')
 assert page.is_checked('#auto') and page.input_value('#scenario')=='clear'
 wait('#quickSecure','Cast off')
 tap('#quickAshore')
 wait('#status','City Dock')
 assert page.is_visible('#walkPad')
 tap('#map')
 wait('#position','Ashore · City Dock')
 wait('#boatCoords','Facing 270°')
 tap('#centerBoat')
 tap('#center')
 tap('#close')
 tap('header')
 wait('#outingState','complete')
 assert page.is_visible('#prefsAdventures') and page.is_visible('#replayAdventure')
 assert page.locator('[data-adventure=bayfield-ashore]').count()==0
 assert page.is_hidden('#launch') and page.is_hidden('#below')
 launch('#replayAdventure')
 assert page.is_visible('#quickAshore') and page.is_hidden('#walkPad')
 tap('header')
 wait('#outingState','in progress')
 assert saved()==before
 launch('#exitAdventure')
 wait('#navLeg','WP 7')
 assert not page.is_checked('#auto') and page.input_value('#scenario')=='showers'
 assert page.is_hidden('#quickAshore') and 'adventure=' not in page.url

 # Act on the actual approach and speed cues, independent of frame rate.
 page.goto(url+'?adventure=bayfield-dock&warp=6')
 ready()
 before=saved()
 wait('#throttle','Slow ahead')
 wait('#status','Astern')
 tap('[data-throttle="-1"]')
 wait('#throttle','Neutral')
 wait('#quickSecure','Tie up')
 tap('#quickSecure')
 wait('#vesselTitle','Complete')
 assert page.is_visible('#quickAshore')
 assert saved()==before

 # The light has a real, reachable offshore waypoint and a binocular bearing.
 page.goto(url+'?adventure=raspberry-light&warp=20')
 ready()
 wait('#navLeg','WP 1')
 tap('#binoculars')
 wait('#landmarkSight','Raspberry Island Light')
 tap('#landmarkSight')
 tap('#exitSight')
 wait('#vesselTitle','Complete')
 assert page.is_hidden('#navLeg') and page.is_hidden('#quickAshore')
 assert saved()==before
 assert not errors,errors
 b.close()
