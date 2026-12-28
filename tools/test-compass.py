"""Wind instruments use the same water, bearings, controls and simulated clock as the helm."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=os.getenv('DEV_URL',sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5173/')
with sync_playwright() as p:
 b=p.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(p)
 page=b.new_page(viewport={'width':1150,'height':760},has_touch=True,device_scale_factor=.75)
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
 def observe(route):
  source=route.fetch()
  route.fulfill(response=source,body=source.text()+"""
   window.addLegs=()=>{waypoints=[[x+165,z-40,1],[x+130,z+80,2]]}
   window.historyTimes=()=>windLog.samples.map(p=>p.time)
   // Check the actual canvas against the local wind and boat velocity, including
   // the case where both sources fall along the same radius at the pier.
   window.arrows=()=>{
    const g=$('windDial').getContext('2d')
    const pixel=(r,t)=>g.getImageData(210+r*sin(t),210-r*cos(t),1,1).data
    const from=(wx.local.direction-a)*rad
    const air=Math.atan2(wind*sin(from),wind*cos(from)+speed)
    const [r,gold,b]=pixel(88,from),[blueR,blueG,blueB]=pixel(105,air)
    const [inside]=pixel(116,air)
    return r>230&&gold>130&&gold<205&&b<120&&blueR<175&&blueG>210&&blueB>230&&inside<50
   }
   window.onRose=()=>{
    const g=$('windDial').getContext('2d'),mark=waypoints[0]
    if(!mark)return false
    const angle=Math.atan2(mark[0]-x,z-mark[1])-a*rad
    const [r,v,b]=g.getImageData(210+190*sin(angle),210-190*cos(angle),1,1).data
    return r>180&&v<105&&b>110
   }
  """)
 page.route('**/main.js*',observe)
 tap=lambda id:page.tap('#'+id)
 text=lambda id:page.locator('#'+id).text_content()
 def wait():
  page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
 def start(trip):
  page.goto(url+'?lake=apostles&boat=cutter&weather=clear&warp=3&adventure='+trip)
  page.wait_for_selector('#windBrief:not(:empty)')
  tap('windGauge')
  page.wait_for_selector('#windDetail')
  wait()
 def layout():
  assert page.evaluate("""()=>{
   const nodes=['windGauge','windDetail','windBrief','dial','windClose'].map(id=>document.getElementById(id))
   const rect=nodes.map(n=>n.getBoundingClientRect())
   if(!rect.every(r=>r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1))return false
   const [button,panel,brief,dial]=rect
   const separate=(r,s)=>r.right<=s.left||r.left>=s.right||r.bottom<=s.top||r.top>=s.bottom
   return separate(panel,dial)&&separate(panel,brief)&&separate(panel,button)&&
    nodes[1].scrollWidth<=nodes[1].clientWidth+1&&nodes[3].contains(document.elementFromPoint(dial.x+dial.width/2,dial.y+dial.height/2))
  }"""),page.viewport_size
 start('raspberry-light')
 assert page.is_hidden('#windMark') and page.is_hidden('#nextMark')
 assert page.evaluate("""()=>{
  const text=id=>document.getElementById(id).textContent
  return arrows()&&text('tws')===text('aws')&&text('awa')===text('twa')&&
   text('windBrief')===text('awa')+' · '+text('aws')
 }""")
 layout()
 tap('windGauge')
 assert page.is_hidden('#windDetail')
 page.focus('#windGauge')
 for key,opening in [('Enter',True),('Space',False),('Space',True),('Escape',False)]:
  page.keyboard.press(key)
  assert page.is_visible('#windDetail')==opening
 tap('windGauge')
 page.focus('#windClose')
 page.keyboard.press('Space')
 assert page.is_hidden('#panel') and page.is_hidden('#windDetail')
 # At the pier, calm has no source.
 tap('settings');tap('tabWeather');page.select_option('#beaufort','0');tap('close')
 tap('windGauge')
 wait()
 assert text('twa')==text('awa')=='—' and text('windFrom')=='Calm'
 assert text('portTackCourse')==text('stbdTackCourse')=='—'
 start('bayfield-ashore')
 page.evaluate('addLegs()')
 page.wait_for_function('onRose()')
 for i in (1,2):
  if i==2:
   tap('map');tap('skip');tap('close');tap('windGauge')
  wait()
  assert page.evaluate('onRose()')
  assert text('windMark')=='WP '+str(i)+' · '+text('navLeg').split(' · ')[1]+' · '+page.text_content('#nextMark strong')
 tap('map');tap('resetRoute');tap('close');tap('windGauge')
 wait()
 assert page.is_hidden('#windMark')
 # The history plots advance with the sim. Opening Pause cannot add samples.
 page.wait_for_function('historyTimes().length>1')
 tap('pause')
 stopped=page.evaluate('historyTimes()')
 wait()
 assert page.evaluate('historyTimes()')==stopped
 page.keyboard.press('Escape')
 page.wait_for_function('n=>historyTimes().at(-1)>n',arg=stopped[-1])
 assert all('L' in p.get_attribute('d') for p in page.locator('.trend path').all())
 start('raspberry-sail')
 assert page.evaluate("arrows()&&document.getElementById('awa').textContent!==document.getElementById('twa').textContent")
 tap('settings');tap('tabDisplay');page.select_option('#palette','night');page.check('#cues')
 tap('tabUnits');page.select_option('#unitDistance','metric');tap('close');tap('windGauge')
 wait()
 assert page.evaluate("document.body.classList.contains('night')&&document.getElementById('cues').checked")
 assert text('aws').endswith('km/h') and text('tws').endswith('km/h')
 assert page.locator('.tacks .next').count()==1
 for w,h in [(390,844),(320,568),(844,390),(568,320),(812,375)]:
  page.set_viewport_size({'width':w,'height':h})
  wait()
  layout()
  assert page.evaluate('onRose()')
 # Drag through the middle like a tiller. The open panel leaves the helm usable.
 r=page.locator('#dial').bounding_box()
 cx,cy=r['x']+r['width']/2,r['y']+r['height']/2
 heading=text('course')
 page.mouse.move(cx,cy);page.mouse.down();page.mouse.move(cx+40,cy)
 page.wait_for_function("h=>document.getElementById('course').textContent!==h",arg=heading)
 assert page.is_visible('#windDetail') and page.evaluate('onRose()')
 page.mouse.up()
 page.keyboard.down('a')
 page.wait_for_function("+document.getElementById('dial').getAttribute('aria-valuenow')<-2")
 page.keyboard.up('a')
 tap('windClose')
 assert page.get_attribute('#windGauge','aria-expanded')=='false'
 assert not errors,errors
 print('Wind, both chart legs, history, night cues, rotation and steering passed')
 b.close()
