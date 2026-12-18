"""Save, preview, load, rename and delete named routes, kept by lake and apart from the working route."""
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
 errors=[];answers=[];asked=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 # Each prompt or confirm takes the next prepared answer. None dismisses it.
 def dialog(d):
  asked.append(d.message)
  answer=answers.pop(0)
  d.dismiss() if answer is None else d.accept(answer) if d.type=='prompt' else d.accept()
 page.on('dialog',dialog)
 el=lambda id:page.locator('#'+id)
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 def tap(rx,ry):
  r=el('chart').bounding_box()
  page.touchscreen.tap(r['x']+r['width']*rx,r['y']+r['height']*ry)
 count=lambda:el('routeCount').text_content()
 def working(n):
  page.wait_for_function("JSON.parse(localStorage.getItem(%s)||'{}').waypoints?.length===%d"%(json.dumps(key),n))
  return json.loads(page.evaluate("localStorage.getItem(%s)"%json.dumps(key)))['waypoints']
 book=lambda:json.loads(page.evaluate("localStorage.getItem('sailing-sim:v1:routes')") or '{}')
 names=lambda:page.evaluate("[...document.querySelectorAll('#routeList li > span')].map(s=>s.firstChild.textContent)")
 def place(spots,wanted):
  for spot in spots:
   before=count();tap(*spot)
   if count()==wanted:return
  raise AssertionError(count())
 page.goto(url+'?lake=dowling&boat=sloop&weather=clear')
 page.wait_for_function(ready)
 page.keyboard.press('1');page.keyboard.press('2')
 click('map');el('chart').wait_for(state='visible')
 # Nothing to save yet.
 click('openRoutes')
 el('routeBook').wait_for(state='visible')
 assert el('saveRoute').is_disabled() and el('routeList').locator('li').count()==0
 click('closeRoutes')
 place([(.5,.5),(.54,.62),(.44,.56),(.5,.4),(.58,.5),(.46,.66)],'3 waypoints')
 click('sailRoute');click('map');el('chart').wait_for(state='visible')
 first=working(3)
 # Save it under a name. A dismissed prompt saves nothing.
 click('openRoutes')
 answers[:]=[None];click('saveRoute')
 assert el('routeList').locator('li').count()==0
 answers[:]=['  Island   loop '];click('saveRoute')
 assert names()==['Island loop'] and '3 marks' in el('routeList').inner_text()
 assert book()['dowling'][0]['points']==[m[:2] for m in first]
 # A second, different route.
 click('closeRoutes');click('resetRoute')
 place([(.5,.34),(.56,.44),(.42,.44),(.5,.3)],'1 waypoint')
 place([(.44,.66),(.56,.66),(.5,.7),(.46,.6)],'2 waypoints')
 click('openRoutes')
 answers[:]=['Short hop'];click('saveRoute')
 assert names()==['Short hop','Island loop']
 second=book()['dowling'][0]['points']
 assert len(second)==2

 # Load the first: previewed, with a warning that it replaces the working route. Nothing changes yet.
 el('routeList').locator('li').nth(1).get_by_text('Load').tap()
 el('routeOffer').wait_for(state='visible')
 assert el('offerName').text_content()=='Island loop' and 'replaces your 2 waypoints' in el('offerInfo').text_content()
 assert count()=='2 waypoints' and el('routeTools').is_hidden()
 # A tap on the chart while previewing adds nothing.
 tap(.5,.5)
 assert count()=='2 waypoints'
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/saved-routes.png')
 click('offerCancel')
 el('routeOffer').wait_for(state='hidden')
 assert count()=='2 waypoints' and el('routeBook').is_visible()
 el('routeList').locator('li').nth(1).get_by_text('Load').tap()
 click('offerUse')
 el('routeOffer').wait_for(state='hidden')
 assert count()=='3 waypoints'
 loaded=working(3)
 assert [m[:2] for m in loaded]==[m[:2] for m in first] and [m[2] for m in loaded]==[1,2,3]
 # Changing the working route afterwards leaves the saved copy alone.
 click('undo')
 assert count()=='2 waypoints' and len(book()['dowling'][1]['points'])==3

 # Rename one: the other and both sets of marks are untouched. A name already taken is refused.
 click('openRoutes')
 answers[:]=['Island loop'];el('routeList').locator('li').nth(0).get_by_text('Rename').tap()
 assert names()==['Short hop','Island loop']
 answers[:]=['Hop'];el('routeList').locator('li').nth(0).get_by_text('Rename').tap()
 assert names()==['Hop','Island loop']
 assert book()['dowling'][0]['points']==second and len(book()['dowling'][1]['points'])==3
 # Saving under an existing name asks before replacing it.
 answers[:]=['island loop',None];click('saveRoute')
 assert len(book()['dowling'][1]['points'])==3 and 'Replace the saved route' in asked[-1]
 # Delete one: a dismissed confirmation keeps it.
 answers[:]=[None];el('routeList').locator('li').nth(1).get_by_text('Delete').tap()
 assert names()==['Hop','Island loop']
 answers[:]=[True];el('routeList').locator('li').nth(1).get_by_text('Delete').tap()
 assert names()==['Hop'] and book()=={'dowling':[{'name':'Hop','points':second}]}
 # Kept across a reload, and listed only under its own lake.
 page.reload();page.wait_for_function(ready)
 click('map');el('chart').wait_for(state='visible');click('openRoutes')
 assert names()==['Hop'] and 'Dowling Lake' in el('routeBookName').text_content()
 # A quota error must leave the list and storage unchanged.
 page.evaluate("""()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
 if(k==='sailing-sim:v1:routes')throw new DOMException('Full','QuotaExceededError')
 return write.call(this,k,v)}}""")
 answers[:]=['Lost'];el('routeList').locator('li').first.get_by_text('Rename').tap()
 assert 'Could not save' in el('routeNotice').inner_text() and names()==['Hop']
 assert book()['dowling'][0]['name']=='Hop'
 page.goto(url+'?lake=harriet&boat=sloop&weather=clear');page.wait_for_function(ready)
 click('map');el('chart').wait_for(state='visible');click('openRoutes')
 assert el('routeList').locator('li').count()==0 and 'Lake Harriet' in el('routeBookName').text_content()
 assert not answers and not errors,(answers,errors)
 print('Saved routes passed')
 b.close()
