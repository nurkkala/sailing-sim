"""The guided first sail on a phone: offered once, sailed through to a tack and a gybe on the Sunfish and the cutter, skippable and leavable."""
import os,sys,time
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
shots=os.environ.get('SHOTS')
with sync_playwright() as p:
 b=chromium(p)
 def phone():
  context=b.new_context(**p.devices['iPhone 13'])
  page=context.new_page()
  page.set_default_timeout(90000)
  page.errors=[]
  page.on('pageerror',lambda e:page.errors.append(str(e)))
  return context,page
 def sail_through(page,name):
  """Steer and trim as a learner would, from what the card and instruments show."""
  el=lambda id:page.locator('#'+id)
  held=set();seen=[];side=None;began=time.time()
  def hold(keys):
   for k in held-keys:page.keyboard.up(k)
   for k in keys-held:page.keyboard.down(k)
   held.clear();held.update(keys)
  while time.time()-began<240:
   state=page.evaluate("""()=>({step:document.querySelector('#lesson').dataset.step,course:parseInt(document.querySelector('#course').textContent),
    from:+document.querySelector('#direction').value,more:document.querySelector('[data-key=w]').classList.contains('want'),less:document.querySelector('[data-key=s]').classList.contains('want'),
    bar:parseFloat(document.querySelector('#lessonBar i').style.width)||0})""")
   step=state['step']
   if not seen or seen[-1]!=step:
    seen.append(step);side=None
    if shots and step in ('nogo','tack'):page.screenshot(path='%s/lesson-%s-%s.png'%(shots,name,step))
   if step=='done':break
   wind=((state['from']-state['course']+180)%360)-180
   toward,away=('d','a') if wind>0 else ('a','d')
   if side is None:side=(toward,away)
   if step=='steer':keys={'d'}
   elif step=='nogo':keys=set() if abs(wind)<12 else {toward}
   elif step=='reach':keys={away} if abs(wind)<78 else {toward} if abs(wind)>108 else set()
   elif step=='ease':keys={'s'}
   elif step=='trim':keys={'w'} if state['more'] else {'s'} if state['less'] else set()
   # Keep the helm over the way she started turning until the wind is well round on the new side.
   elif step=='tack':keys={side[0]} if toward==side[0] or abs(wind)<70 else set()
   elif step=='gybe':keys={side[1]} if away==side[1] or abs(wind)>110 else set()
   hold(keys)
   page.wait_for_timeout(120)
  hold(set())
  if seen[-1]!='done':print('Stuck:',state,'wind',round(wind),page.locator('#speed').inner_text(),'kn',page.locator('#status').inner_text(),'|',page.locator('#lessonHint').inner_text())
  return seen

 # First visit: the offer is there, and declining it is remembered.
 context,page=phone()
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 assert page.locator('#lessonOffer').is_visible() and page.locator('#lesson').is_hidden()
 # With a notice showing, the offer and the status pill do not cover each other.
 page.keyboard.press('1')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Sails down')")
 offer=page.locator('#lessonOffer').bounding_box();pill=page.locator('#status').bounding_box()
 assert pill['y']>=offer['y']+offer['height'] or pill['y']+pill['height']<=offer['y'],(offer,pill)
 page.keyboard.press('1')
 page.locator('#lessonLater').tap()
 assert page.locator('#lessonOffer').is_hidden()
 page.reload();page.wait_for_function(ready)
 assert page.locator('#lessonOffer').is_hidden()
 context.close()
 # A showcase link is left alone.
 context,page=phone()
 page.goto(url+'?lake=dowling&boat=sloop&view=shore')
 page.wait_for_function(ready)
 assert page.locator('#lessonOffer').is_hidden()
 context.close()

 for lake,boat in (('dowling','sunfish'),('apostles','cutter')):
  context,page=phone()
  page.goto(url+'?lake=%s&boat=%s&weather=clear'%(lake,boat))
  page.wait_for_function(ready)
  page.locator('#lessonStart').tap()
  card=page.locator('#lesson')
  assert card.is_visible() and page.locator('#lessonOffer').is_hidden()
  assert page.locator('#lessonStep').inner_text()=='STEP 1 OF 7' and page.locator('#lessonTitle').inner_text()=='Steer'
  # The card stays clear of the controls and inside the screen.
  box=card.bounding_box();dial=page.locator('#dial').bounding_box()
  assert box['x']>=0 and box['x']+box['width']<=390 and box['y']+box['height']<dial['y'],(box,dial)
  # Nothing advances by itself.
  page.wait_for_timeout(2500)
  assert card.get_attribute('data-step')=='steer'
  seen=sail_through(page,boat)
  assert seen==['steer','nogo','reach','ease','trim','tack','gybe','done'],seen
  assert page.locator('#lessonTitle').inner_text()=='Well sailed' and page.locator('#lessonSkip').is_hidden()
  print(boat,'sailed the lesson:',' > '.join(seen))
  page.locator('#lessonLeave').tap()
  assert card.is_hidden()
  # Having started it once, the offer does not come back, but the guide still has it.
  page.reload();page.wait_for_function(ready)
  assert page.locator('#lessonOffer').is_hidden()
  page.keyboard.press('?')
  page.locator('#lessonGuide').wait_for(state='visible')
  page.locator('#lessonGuide').tap()
  assert card.is_visible() and card.get_attribute('data-step')=='steer' and not page.evaluate("document.querySelector('#panel').open")
  # Skip moves on a step at a time and Leave ends it at any point.
  page.locator('#lessonSkip').tap()
  assert int(page.locator('#lessonStep').inner_text().split()[1])>=2
  page.locator('#lessonSkip').tap();page.locator('#lessonSkip').tap()
  # She may also finish a step herself in the meantime, so the count is at least the skips.
  assert int(page.locator('#lessonStep').inner_text().split()[1])>=4
  page.locator('#lessonLeave').tap()
  assert card.is_hidden()
  page.wait_for_timeout(600)
  assert card.is_hidden()
  assert not page.errors,page.errors
  context.close()
 b.close()
print('First sail passed')
