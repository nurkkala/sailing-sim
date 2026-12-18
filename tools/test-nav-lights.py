"""Navigation lights at night: the right colours from each side for each state, cabins lit, and traffic given lights only from what is known.
Runs against the development server to read which lamps are showing."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
own="async()=>{const {boat}=await import('/src/boats/yacht.js');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return (boat.userData.lit||[]).slice().sort().join(' ')}"
with sync_playwright() as p:
 b=chromium(p)
 # A small view keeps the software renderer quick.
 context=b.new_context(viewport={'width':520,'height':360})
 context.add_init_script("if(!localStorage.getItem('sailing-sim:v1:settings'))localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({graphics:'low',lesson:true}))")
 page=context.new_page()
 page.set_default_timeout(120000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 def clock(when):
  click('settings');page.locator('#tabWeather').click();page.locator('#dateTime').fill(when);page.locator('#dateTime').dispatch_event('change');click('close')
 page.goto(dev+'?lake=apostles&boat=cutter&weather=clear')
 page.wait_for_function(ready)
 # By day no lights and dark ports.
 assert page.evaluate(own)==''
 glow="async()=>{const {boat}=await import('/src/boats/yacht.js');return boat.userData.ports.map(m=>m.emissive.getHex())}"
 assert set(page.evaluate(glow))=={0}
 clock('2026-07-18T23:30')
 page.wait_for_function("document.body.classList.contains('night')")
 # Under sail, seen from astern as the chase view starts: the white sternlight only.
 page.wait_for_function("(%s)().then(v=>v==='stern')"%own)
 # The cabin ports glow.
 assert all(v!=0 for v in page.evaluate(glow)) and len(page.evaluate(glow))==10
 # Drag the view round her and read the lights at each quarter.
 def orbit(pixels):
  page.mouse.move(200,120);page.mouse.down();page.mouse.move(200+pixels,120,steps=5);page.mouse.up()
  return page.evaluate(own)
 # How far a drag turns the view depends on the machine, so keep going until every side has been seen.
 states=[]
 for i in range(70):
  states.append(orbit(150))
  if {'stern','port','starboard'}<=set(states):break
 assert {'stern','port','starboard'}<=set(states),states
 # Never a sidelight together with the sternlight, and never dark.
 assert all(s and not ('stern' in s and ('port' in s or 'starboard' in s)) for s in states),states
 print('Under sail, orbiting:',' | '.join(dict.fromkeys(states)))
 # Under power the masthead light joins the sidelights, but not the sternlight.
 click('motor');page.keyboard.press('e')
 powered=[]
 for i in range(70):
  powered.append(orbit(150))
  if 'stern' in powered and any('masthead' in s and ('port' in s or 'starboard' in s) for s in powered):break
 assert any('masthead' in s and ('port' in s or 'starboard' in s) for s in powered) and 'stern' in powered,powered
 assert all('masthead' not in s for s in powered if 'stern' in s),powered
 # Motor in neutral is not under power.
 page.keyboard.press('q')
 assert 'masthead' not in orbit(1)
 # Traffic: lights only on vessels that are there, by what each report says. No course, no lights.
 traffic=page.evaluate("""async()=>{const t=await import('/src/world/traffic.js'),{cam}=await import('/src/world/world.js')
  const ships=[{id:'A',sail:true,name:'a',x:cam.position.x+300,z:cam.position.z,course:0,speed:4},{id:'B',sail:false,name:'b',x:cam.position.x-300,z:cam.position.z,course:0,speed:8},
   {id:'C',sail:false,name:'c',x:cam.position.x,z:cam.position.z-300,course:null,speed:null},{id:'D',sail:true,name:'d',x:cam.position.x,z:cam.position.z+300,course:0,speed:5}]
  t.drawTraffic(ships,cam.position.x,cam.position.z,0,true,cam.position)
  const night=t.lampsShown(),count=t.vesselsDrawn()
  t.drawTraffic(ships,cam.position.x,cam.position.z,0,false,cam.position)
  return {night,count,day:t.lampsShown()}}""")
 night=traffic['night']
 # A is east of the eye heading north, so the eye is on her port beam: red. B is west: green with her masthead light.
 assert night['A']==['port'] and sorted(night['B'])==['masthead','starboard'],night
 # D is south of the eye heading north, so the eye is dead ahead of her: both sidelights. C reports no course.
 assert sorted(night['D'])==['port','starboard'] and night['C']==[],night
 assert traffic['count']==4 and all(v==[] for v in traffic['day'].values()),traffic
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/nav-lights.png')
 # At anchor: one all-round white, whichever side she is seen from. A Sunfish on the small lake stops quickly.
 small=context.new_page();small.set_default_timeout(120000)
 small.on('pageerror',lambda e:errors.append(str(e)))
 small.goto(dev+'?lake=dowling&boat=sunfish&weather=clear&warp=6')
 small.wait_for_function(ready)
 small.keyboard.press('1')
 small.evaluate("document.getElementById('settings').click()");small.locator('#tabWeather').click();small.locator('#dateTime').fill('2026-07-18T23:30');small.locator('#dateTime').dispatch_event('change');small.evaluate("document.getElementById('close').click()")
 small.wait_for_function("+document.querySelector('#speed').textContent<1",timeout=180000)
 small.keyboard.press('k')
 small.wait_for_function("document.querySelector('#status').textContent.startsWith('At anchor')")
 anchored=set()
 for i in range(6):
  small.mouse.move(200,120);small.mouse.down();small.mouse.move(330,120,steps=3);small.mouse.up()
  anchored.add(small.evaluate(own))
 assert anchored=={'anchor'},anchored
 # A dinghy has no cabin to light.
 assert small.evaluate("async()=>!(await import('/src/boats/yacht.js')).boat.userData.ports")
 assert not errors,errors
 print('Navigation lights passed')
 b.close()
