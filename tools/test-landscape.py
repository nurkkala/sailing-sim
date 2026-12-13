"""Landscape phones: the helm, motor, radar, sheets, leg readout and lesson card keep clear of each other, and turning the phone keeps the view and the route."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
shots=os.environ.get('SHOTS')
boxes="""()=>{const out={};for(const id of ['weatherUI','engine','navLeg','status','dial','map','quickSecure','compass','lesson','lessonOffer']){
  const e=document.getElementById(id);if(!e||e.hidden)continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||!e.textContent.trim()&&id==='status')continue
  const b=e.getBoundingClientRect();if(b.width&&b.height)out[id]=[b.left,b.top,b.right,b.bottom]}
 for(const tag of ['header','nav','footer']){const b=document.querySelector(tag).getBoundingClientRect();out[tag]=[b.left,b.top,b.right,b.bottom]}
 return out}"""
def clashes(found,width,height):
 bad=[]
 names=list(found)
 for name,(l,t,r,b) in found.items():
  if l<-1 or t<-1 or r>width+1 or b>height+1:bad.append(name+' off screen')
 for i,a in enumerate(names):
  for c in names[i+1:]:
   A,B=found[a],found[c]
   # A couple of pixels of shadow or border touching is not an overlap.
   if min(A[2],B[2])-max(A[0],B[0])>3 and min(A[3],B[3])-max(A[1],B[1])>3:bad.append(a+' over '+c)
 return bad
with sync_playwright() as p:
 b=chromium(p)
 # iPhone SE, 13 and Pro Max, on their sides.
 for name,width,height,lake,boat in (('se',667,375,'apostles','cutter'),('se',667,375,'dowling','sunfish'),('13',844,390,'apostles','cutter'),('13',844,390,'harriet','sloop'),('max',932,430,'apostles','cutter'),('max',932,430,'dowling','sunfish')):
  context=b.new_context(viewport={'width':width,'height':height},device_scale_factor=2,has_touch=True,is_mobile=True)
  page=context.new_page()
  page.set_default_timeout(90000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
  def check(what):
   found=page.evaluate(boxes)
   bad=clashes(found,width,height)
   if shots and (bad or what=='lesson'):page.screenshot(path='%s/land-%s-%s-%s.png'%(shots,name,boat,what.replace(' ','-')))
   assert not bad,(name,boat,what,bad,{k:[round(v) for v in box] for k,box in found.items()})
  page.goto(url+'?lake=%s&boat=%s&weather=clear'%(lake,boat))
  page.wait_for_function(ready)
  # First visit: the lesson offer is up.
  check('offer')
  click('lessonLater')
  # Cockpit view with the motor control showing, a notice up and a route set.
  click('camera');click('motor')
  # A notice is checked whenever one happens to be up. Trim advice or a close approach usually is.
  page.wait_for_timeout(1500)
  check('cockpit motor')
  click('map')
  page.locator('#chart').wait_for(state='visible')
  r=page.locator('#chart').bounding_box()
  for rx,ry in ((.5,.62),(.56,.5),(.44,.44),(.5,.3),(.6,.6)):
   page.touchscreen.tap(r['x']+r['width']*rx,r['y']+r['height']*ry)
   if page.locator('#routeCount').text_content()=='1 waypoint':break
  assert page.locator('#routeCount').text_content()=='1 waypoint'
  click('sailRoute')
  page.locator('#navLeg').wait_for(state='visible')
  check('cockpit route')
  click('camera');click('camera')
  check('chase route')
  # The lesson card, in both views.
  click('motor')
  page.keyboard.press('?');click('lessonGuide')
  page.locator('#lesson').wait_for(state='visible')
  check('lesson')
  click('camera')
  check('lesson cockpit')
  click('lessonLeave');click('camera');click('camera')
  # The horizon stays in view: the instruments take no more than the lower 40% of the screen in the cockpit.
  click('camera')
  top=page.evaluate("document.querySelector('footer').getBoundingClientRect().top")
  assert top>=height*.6,(name,top)

  # Turn the phone upright and back during the sail: same view, same look direction, same route.
  before=page.evaluate("[document.body.classList.contains('cockpit'),document.querySelector('#navLeg').textContent.split(' · ')[0]]")
  page.mouse.move(width/2,height*.3);page.mouse.down();page.mouse.move(width/2+90,height*.3,steps=4);page.mouse.up()
  page.set_viewport_size({'width':height,'height':width})
  page.wait_for_timeout(700)
  upright=page.evaluate(boxes)
  bad=clashes(upright,height,width)
  if shots and bad:page.screenshot(path='%s/up-%s-%s.png'%(shots,name,boat))
  assert not bad,(name,boat,'upright',bad)
  assert page.evaluate("[document.body.classList.contains('cockpit'),document.querySelector('#navLeg').textContent.split(' · ')[0]]")==before
  # The lesson card upright in the cockpit keeps clear too.
  page.keyboard.press('?');click('lessonGuide')
  page.locator('#lesson').wait_for(state='visible')
  bad=clashes(page.evaluate(boxes),height,width)
  if shots and bad:page.screenshot(path='%s/up-%s-%s-lesson.png'%(shots,name,boat))
  assert not bad,(name,boat,'upright lesson',bad)
  click('lessonLeave')
  page.set_viewport_size({'width':width,'height':height})
  page.wait_for_timeout(700)
  check('turned back')
  assert page.evaluate("[document.body.classList.contains('cockpit'),document.querySelector('#navLeg').textContent.split(' · ')[0]]")==before
  click('map');page.locator('#chart').wait_for(state='visible')
  assert page.locator('#routeCount').text_content()=='1 waypoint'
  assert not errors,errors
  context.close()
  print(name,boat,'landscape clear')
 b.close()
