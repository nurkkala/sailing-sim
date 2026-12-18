"""Permission, touch controls, camera motion and haptic output on an emulated phone."""
import os,time
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# Supply repeatable sensor events without a physical phone.
mock="""
window.requests=0
window.pulses=[]
window.permission='denied'
window.DeviceOrientationEvent=class {
 static async requestPermission(){requests++;return permission}
}
Object.defineProperty(navigator,'vibrate',{value:ms=>pulses.push(ms)})
window.pose=(alpha,beta=90)=>dispatchEvent(Object.assign(new Event('deviceorientation'),{alpha,beta,gamma:0}))
"""
probe="""
window.viewState=()=>({yaw,elev,sightYaw,sightAlt,heading:a,rudder,view,fix})
window.maneuvers=()=>{
 restart()
 const {haptics}=frameSettings()
 for(const angle of [60,15,0,-20,-55,-65]){
  relative=angle
  a=wrap(-angle)
  signal(1,haptics)
 }
 const tack=hail
 notice='Aground · Hold the helm over to turn her, or motor astern'
 speed=0
 signal(0,haptics)
 signal(0,haptics)
 updateWatch()
 return [tack,$('status').textContent,pulses]
}
"""
def observe(route):
 source=route.fetch()
 route.fulfill(response=source,body=source.text()+'\n'+probe)

with sync_playwright() as p:
 b=chromium(p)
 for supported in [True,False]:
  page=b.new_page(**p.devices['iPhone 13'])
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(60000)
  page.route('**/src/main.js*',observe)
  page.add_init_script("if(!localStorage.length)localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
  page.add_init_script(mock if supported else """window.DeviceOrientationEvent=undefined
  Object.defineProperty(navigator,'vibrate',{value:undefined})
  window.pulses=[]""")
  page.goto(dev+'?lake=dowling&boat=sunfish&weather=clear')
  page.wait_for_function(ready)
  tap=lambda id:page.locator('#'+id).tap()
  def signals(expected):
   tack,ground,pulses=page.evaluate('maneuvers()')
   assert tack=='Tack complete' and ground.startswith('Aground') and pulses==expected,(tack,ground,pulses)
  signals([])
  tap('settings')
  tap('tabDisplay')
  motion=page.locator('#motionLook')
  pulse=page.locator('#haptics')
  if supported:
   assert not motion.is_checked() and not pulse.is_checked() and page.evaluate('requests')==0
   tap('motionLook')
   assert not motion.is_checked() and 'denied' in page.locator('#motionNote').inner_text()
   tap('haptics')
  else:
   assert motion.is_hidden() and pulse.is_hidden()
  tap('close')
  # Denied and unsupported users can still drag the view.
  tap('camera')
  before=page.evaluate('viewState().yaw')
  page.mouse.move(80,290)
  page.mouse.down()
  page.mouse.move(160,290)
  page.mouse.up()
  assert page.evaluate('viewState().yaw')!=before
  if supported:
   signals([45,150])
   page.reload()
   page.wait_for_function(ready)
   assert pulse.is_checked() and page.evaluate('requests')==0
   tap('settings')
   tap('tabDisplay')
   page.evaluate("permission='granted'")
   tap('motionLook')
   assert motion.is_checked() and page.evaluate('requests')==1
   tap('close')
   tap('camera')
   start,end=page.evaluate('()=>{const s=viewState();pose(0);pose(20,100);return [s,viewState()]}')
   assert end['heading']==start['heading'] and end['rudder']==start['rudder']
   assert end['yaw']>start['yaw']+.3 and end['elev']>start['elev']+.15,(start,end)
   tap('binoculars')
   diff=page.evaluate('()=>{pose(20);const s=viewState();pose(5,95);return (viewState().sightYaw-s.sightYaw+360)%360}')
   assert abs(diff-15)<.01,diff
   tap('fix')
   assert page.evaluate('viewState().fix.az===viewState().sightYaw')
   # Slow software rendering can put two Playwright taps half a second
   # apart. Give Chromium the actual timing of a quick double-tap.
   session=page.context.new_cdp_session(page)
   now=time.time()-.3
   for at in (now,now+.16):
    session.send('Input.dispatchTouchEvent',dict(type='touchStart',timestamp=at,touchPoints=[dict(x=150,y=290,id=1)]))
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',timestamp=at+.05,touchPoints=[]))
   assert page.evaluate('viewState().sightAlt===0'),page.evaluate('viewState()')
   tap('exitSight')
   tap('settings')
   tap('tabDisplay')
   tap('motionLook')
   tap('haptics')
   tap('close')
   assert page.evaluate('()=>{const s=viewState();pose(0);pose(50);return s.yaw===viewState().yaw}')
   signals([])
  assert not errors,errors
  page.close()
 b.close()
 print('Motion, drag fallback, steering and vibration passed')
