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
  window.addMark=(dx=165,dz=-40)=>{
   waypoints=[[x+dx,z+dz,1]]
   return openWater(...waypoints[0])
  }
  window.fullChart=()=>[zoomLevel,panX,panZ,chartTransform.sc]
  window.projection=()=>{
   const [u,v]=waypoints[0],p=new T.Vector3(u,0,v).project(cam)
   const el=$('nextMark'),r=el.querySelector('i').getBoundingClientRect()
   const w=innerWidth,h=innerHeight,px=(1+p.x)*w/2,py=(1-p.y)*h/2
   const l=el.querySelector('b').getBoundingClientRect()
   const visible=[l.top+2,l.bottom-2].every(y=>el.contains(document.elementFromPoint(l.x+l.width/2,y)))
   const behind=new T.Vector3(u,0,v).applyMatrix4(cam.matrixWorldInverse).z>=0
   return {edge:el.dataset.edge,px,py,w,h,visible,behind,at:[x,z,u,v],label:el.querySelector('strong').textContent,
    width:r.width,fits:l.left>=0&&l.right<=w,error:Math.hypot(r.left+r.width/2-px,r.bottom-py)}
  }
  """)
 page.route('**/main.js*',observe)
 page.goto(url+'?lake=apostles&boat=cutter&adventure=bayfield-ashore')
 page.wait_for_selector('#quickSecure')
 assert page.evaluate('addMark()')
 mark=page.locator('#nextMark')
 mark.wait_for()
 fixed=page.evaluate('projection().at')
 def check(edge='',behind=False,label='170 m'):
  d=page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(projection()))))')
  assert d['at']==fixed and d['edge']==edge and d['visible'],d
  assert d['behind']==behind and d['fits'] and d['label']==label,d
  if not edge:assert d['error']<1,d
  if edge=='top':assert d['py']<0,d
  if edge=='bottom':assert d['py']>d['h'],d
  if edge=='left':assert d['px']<0,d
  if edge=='right' and not behind:assert d['px']>d['w'],d
  return d['width']
 def drag(dx,dy):
  page.mouse.move(366,273)
  page.mouse.down()
  page.mouse.move(366+dx,273+dy)
  page.mouse.up()
 mark.tap()
 check()
 for delta in [350,-350]:
  page.dispatch_event('#scene','wheel',{'deltaY':delta})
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
 page.tap('#plus')
 plotted=page.evaluate('fullChart()')
 page.tap('#close')
 # Same boat and camera, from a quarter nautical mile away to just outside the arrival circle.
 def aim(metres,label):
  global fixed
  assert page.evaluate('d=>addMark(d,0)',metres)
  fixed=page.evaluate('projection().at')
  mark.tap()
  width=check(label=label)
  # Read the centre of the pink pin due east on the actual mini chart.
  gap=page.locator('#mini').evaluate("""c=>{
   const d=c.getContext('2d').getImageData(c.width/2,c.height/2,c.width/2,1).data
   const pin=[]
   for(let i=0;i<d.length;i+=4)if(d[i]>d[i+2]&&d[i+2]>2*d[i+1])pin.push(i/4)
   return (pin[0]+pin.at(-1))/2
  }""")
  return width,gap
 far,start=aim(457,'0.25 NM')
 middle,closing=aim(170,'170 m')
 near,arrival=aim(48,'48 m')
 assert far<middle<near,(far,middle,near)
 assert start>90 and start>closing>arrival>40,(start,closing,arrival)
 def units(value):
  page.tap('#settings')
  page.tap('#tabUnits')
  page.select_option('#unitDistance',value)
  page.tap('#close')
 units('statute')
 assert check(label='157 ft')==near
 units('metric')
 metric,gap=aim(457,'0.46 km')
 # Antialiasing can change the first or last painted pixel at the edge of the pin.
 assert metric==far and abs(gap-start)<=1,(metric,far,gap,start)
 page.tap('#map')
 assert page.evaluate('fullChart()')==plotted,plotted
 page.tap('#resetRoute')
 page.tap('#close')
 mark.wait_for(state='hidden')
 assert not errors,errors
 print('Waterline, range, units, four edge arrows, refocus, cockpit and phone rotation passed')
 b.close()
