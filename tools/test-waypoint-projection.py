"""A stationary waypoint stays on the same patch of water when the camera moves."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('DEV_URL','http://localhost:5173/')
with sync_playwright() as p:
 b=p.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(p)
 page=b.new_page(viewport={'width':1120,'height':736},has_touch=True,device_scale_factor=.5)
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
 # Tie up at City Dock. Independently project a fixed spot on the lake at water level.
 def observe(route):
  source=route.fetch()
  route.fulfill(response=source,body=source.text()+"""
  window.addMark=()=>{
   waypoints=[[x+165,z-40,1]]
   return openWater(...waypoints[0])
  }
  window.projection=()=>{
   const [u,v]=waypoints[0],p=new T.Vector3(u,0,v).project(cam)
   const el=$('nextMark'),r=el.querySelector('i').getBoundingClientRect()
   const w=innerWidth,h=innerHeight,px=(1+p.x)*w/2,py=(1-p.y)*h/2
   const l=el.querySelector('b').getBoundingClientRect()
   const visible=el.contains(document.elementFromPoint(l.x+l.width/2,l.y+l.height/2))
   const behind=new T.Vector3(u,0,v).applyMatrix4(cam.matrixWorldInverse).z>=0
   return {edge:el.dataset.edge,px,py,w,h,visible,behind,at:[x,z,u,v],error:Math.hypot(r.left+r.width/2-px,r.bottom-py)}
  }
  """)
 page.route('**/main.js*',observe)
 page.goto(url+'?lake=apostles&boat=cutter&adventure=bayfield-ashore')
 page.wait_for_selector('#quickSecure')
 assert page.evaluate('addMark()')
 mark=page.locator('#nextMark')
 mark.wait_for()
 fixed=page.evaluate('projection().at')
 def check(edge='',behind=False):
  d=page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(projection()))))')
  assert d['at']==fixed and d['edge']==edge and d['visible'],d
  assert d['behind']==behind,d
  if not edge:assert d['error']<1,d
  if edge=='top':assert d['py']<0,d
  if edge=='bottom':assert d['py']>d['h'],d
  if edge=='left':assert d['px']<0,d
  if edge=='right' and not behind:assert d['px']>d['w'],d
 def drag(dx,dy):
  page.mouse.move(366,273)
  page.mouse.down()
  page.mouse.move(366+dx,273+dy)
  page.mouse.up()
 mark.tap()
 check()
 drag(20,42)
 check()
 drag(-42,43)
 check()
 drag(-25,93)
 check('top')
 mark.tap()
 check()
 drag(175,0)
 check('right')
 # Even past 90 degrees the arrow must still indicate the same side.
 drag(250,0)
 check('right',behind=True)
 mark.tap()
 drag(-175,0)
 check('left')
 page.keyboard.press('c')
 mark.tap()
 check()
 drag(22,-60)
 check()
 drag(0,246)
 check('bottom')
 mark.tap()
 check()
 for w,h in [(844,390),(390,844)]:
  page.set_viewport_size({'width':w,'height':h})
  check()
 page.tap('#map')
 page.tap('#resetRoute')
 page.tap('#close')
 mark.wait_for(state='hidden')
 assert not errors,errors
 print('Waterline, four edge arrows, refocus, cockpit and phone rotation passed')
 b.close()
