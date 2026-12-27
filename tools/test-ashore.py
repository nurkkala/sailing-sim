"""Going ashore at Bayfield, switched on with ?ashore=1: tie up, step onto the City Dock, walk into town, come back aboard."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('DEV_URL','http://localhost:5173/')
at=lambda s,v:(-6486+s,29845-v)
with sync_playwright() as p:
 b=p.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(p)
 context=b.new_context(viewport={'width':1000,'height':720},device_scale_factor=.5)
 x,z=at(160.5,6)
 record={'x':x,'z':z,'a':180,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':7,'trims':[38,27,22],'waypoints':[],
  'track':[round(x*10),round(z*10)],'fix':None,'raised':[False,False,False],'motor':False,'throttle':0}
 context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}));localStorage.setItem('sailing-sim:v1:sail:apostles:cutter',%s)}"%json.dumps(json.dumps(record)))
 page=context.new_page();page.set_default_timeout(90000)
 errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 # Observe dock coordinates in development so the turn is independent of renderer speed.
 def observe(route):
  source=route.fetch()
  route.fulfill(response=source,body=source.text()+"""
  window.dockPosition=()=>port.place(walker.x,walker.z)
  window.visitState=()=>({x,z,a,returning:!!returning,p:walker,destination,waypoints,chartTransform})
  // Aim through the centre of every arrival view, even the shortest buildings.
  window.missedLandmarks=()=>town.landmarks.filter(b=>{
   const p=visit(port,town,walkable,b.x,b.z,0,b)
   const model=scene.getObjectByName(b.name)
   if(!p||!model?.isLOD||model.levels.length!==2)return true
   const origin=new T.Vector3(p.x,p.y+eyeHeight,p.z)
   const dir=new T.Vector3(0,0,-1).applyEuler(new T.Euler(-p.pitch,-p.a*rad,0,'YXZ'))
   const ray=new T.Raycaster(origin,dir,0,55)
   model.updateWorldMatrix(true,true)
   return !ray.intersectObject(model.levels[0].object).length
  }).map(b=>b.name)
  """)
 page.route('**/main.js*',observe)
 page.goto(url+'?lake=apostles&boat=cutter&weather=clear&ashore=1&warp=4');page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 missed=page.evaluate('missedLandmarks()')
 assert not missed,missed
 status=lambda:page.locator('#status').text_content()
 shown=lambda id:page.locator('#'+id).is_visible()
 def press_button(id):
  # A real press spans multiple frames. WebKit drops the click if the text node changes.
  button=page.locator('#'+id)
  button.hover()
  page.mouse.down()
  stable=button.evaluate("""el=>new Promise(done=>{
   const label=el.firstChild
   requestAnimationFrame(()=>requestAnimationFrame(()=>done(label===el.firstChild)))
  })""")
  page.mouse.up()
  assert stable,id+' replaced its label while pressed'
 def blue_center(id):
  return page.eval_on_selector('#'+id,"""c=>{
   const [r,g,b]=c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data
   return r<50&&g>80&&b>200
  }""")
 # Under way there is no going ashore. Tied up, there is.
 page.wait_for_function("!document.querySelector('#quickSecure').hidden")
 assert not shown('quickAshore') and not shown('walkPad')
 press_button('quickSecure')
 page.wait_for_function("!document.querySelector('#quickAshore').hidden")
 assert page.locator('#quickAshore').inner_text()=='Go ashore'
 press_button('quickAshore')
 try:page.wait_for_function("document.querySelector('#status').textContent==='City Dock'",timeout=15000)
 except Exception:
  page.screenshot(path='/tmp/ashore-fail.png');raise AssertionError('not on the dock: '+status()+' / '+page.locator('#quickAshore').inner_text()+' / '+str(errors))
 # Ashore: the walking pad replaces the helm and sheets, and the lines cannot be cast off from the dock.
 assert shown('walkPad') and not shown('quickSecure') and not page.locator('.keys').is_visible() and not shown('dial')
 assert page.locator('#quickAshore').inner_text()=='Back aboard' and shown('map')
 page.keyboard.press('k');page.wait_for_timeout(200);assert status()=='City Dock'
 assert shown('quickRun') and page.text_content('#forward')=='Walk'
 page.keyboard.down('Shift')
 page.wait_for_function("document.querySelector('#forward').textContent==='Run'")
 page.keyboard.up('Shift')
 page.wait_for_function("document.querySelector('#forward').textContent==='Walk'")
 page.screenshot(path='/tmp/ashore-dock.png')
 # At the dock the boat and walker almost coincide. The walker stays on top.
 page.keyboard.press('m')
 assert blue_center('chart') and blue_center('mini')
 assert page.text_content('#position')=='Ashore · City Dock'
 assert 'Facing 180°' in page.text_content('#boatCoords')
 assert page.is_disabled('#secure') and shown('centerBoat')
 page.click('#centerBoat')
 assert not blue_center('chart') and blue_center('mini')
 page.click('#center')
 assert blue_center('chart')
 # Even from the regional overview, Locate me comes back to the town.
 page.eval_on_selector('#minus',"button=>{for(let i=0;i<8;i++)button.click()}")
 assert page.is_disabled('#minus') and not blue_center('chart')
 page.click('#center')
 assert blue_center('chart')
 page.keyboard.press('m')
 # Turn up the dock and walk: along the head, up the stem and onto Rittenhouse Avenue.
 # She steps off facing along the dock's head. A few steps to its stem, then a drag turns her a quarter right, up the dock.
 page.keyboard.down('w')
 page.wait_for_function("""() => {if(dockPosition()[1]>2.5)return false;window.dispatchEvent(new KeyboardEvent("keyup",{key:"w"}));return true}""")
 page.keyboard.up('w')
 print('Turn at',page.evaluate('dockPosition()'))
 page.mouse.move(700,300);page.mouse.down();page.mouse.move(700-562,300,steps=8);page.mouse.up()
 press_button('quickRun')
 page.wait_for_function("document.querySelector('#quickRun').textContent.includes('3×')")
 page.keyboard.down('w')
 try:page.wait_for_function("document.querySelector('#status').textContent==='Rittenhouse Avenue'",timeout=165000)
 except Exception:
  page.screenshot(path='/tmp/ashore-fail.png');raise AssertionError('did not reach the avenue: '+status()+' at '+str(page.evaluate('dockPosition()')))
 page.wait_for_function('dockPosition()[0] < -20');page.keyboard.up('w')
 assert status() in ('Rittenhouse Avenue','Bayfield Inn'),status()
 page.wait_for_timeout(400);page.screenshot(path='/tmp/ashore-street.png')
 # Opening again follows the walk. Locating the boat leaves the walker in place.
 page.keyboard.press('m')
 assert blue_center('chart') and blue_center('mini')
 here=page.text_content('#boatCoords')
 assert 'Facing 270°' in here,here
 page.click('#centerBoat')
 assert not blue_center('chart') and page.text_content('#boatCoords')==here
 page.click('#plus')
 page.click('#center')
 assert blue_center('chart') and page.text_content('#center')=='Locate me'
 page.keyboard.press('m')
 # A visual fix must still hide the current position, including the shore readout.
 for id in ('settings','tabSail','fixPractice','map'):page.click('#'+id)
 assert not shown('centerBoat') and not shown('boatCoords') and not shown('shoreTravel')
 assert 'Ashore' not in page.text_content('#position')
 page.click('#exitFix')
 assert blue_center('chart')
 page.keyboard.press('m')
 press_button('quickRun')
 page.wait_for_function("document.querySelector('#forward').textContent==='Sprint'")
 assert '9×' in page.text_content('#quickRun')
 press_button('quickRun')
 page.wait_for_function("document.querySelector('#forward').textContent==='Walk'")
 assert '1×' in page.text_content('#quickRun')
 # The touch pad walks too.
 box=page.locator('[data-walk="w"]').bounding_box()
 page.mouse.move(box['x']+20,box['y']+20);page.mouse.down();page.wait_for_timeout(700)
 assert 'down' in page.locator('[data-walk="w"]').get_attribute('class');page.mouse.up()
 # A street, the water, and a landmark. A chart tap only previews a move.
 page.keyboard.press('m')
 assert shown('shoreTravel') and not shown('moveBoat') and not shown('routeTools')
 assert shown('bayfieldCredit') and page.is_disabled('#goHere')
 def tap_chart(x,z):
  m=page.evaluate('visitState().chartTransform')
  r=page.locator('#chart').bounding_box()
  k=min(r['width']/1200,r['height']/1000)*m['sc']
  page.mouse.click(r['x']+r['width']/2+(x-m['cx'])*k,r['y']+r['height']/2+(z-m['cz'])*k)
 before=page.evaluate('visitState()')
 tap_chart(*at(240,0))
 assert page.is_disabled('#goHere') and 'open ground' in page.text_content('#shoreHint')
 tap_chart(-6770,29843)
 assert page.is_enabled('#goHere') and page.evaluate('visitState().p')==before['p']
 page.click('#goHere')
 page.wait_for_function("Math.abs(visitState().p.x+6770)<4")
 page.keyboard.press('m')
 page.select_option('#shorePlace','mansion')
 assert 'Old Rittenhouse Inn' in page.text_content('#shoreHint')
 page.keyboard.press('Escape')
 assert abs(page.evaluate('visitState().p.x')+6770)<4
 page.keyboard.press('m')
 assert page.is_disabled('#goHere')
 tap_chart(-6930,29809)
 assert page.input_value('#shorePlace')=='mansion'
 page.click('#goHere')
 page.wait_for_function("document.getElementById('status').textContent==='Old Rittenhouse Inn'")
 after=page.evaluate('visitState()')
 for key in ('x','z','a','waypoints'):assert after[key]==before[key]
 assert after['p']['a']==328
 # Visit the library from North Broad. Reopen and choose in one turn,
 # so the first dialog's queued close arrives after the new choice.
 page.keyboard.press('m')
 page.evaluate("""() => {
  const panel=document.getElementById('panel'),place=document.getElementById('shorePlace')
  panel.addEventListener('close',()=>window.closedChart=true,{once:true})
  panel.close()
  document.getElementById('map').click()
  place.value='library'
  place.dispatchEvent(new Event('change'))
 }""")
 page.wait_for_function("window.closedChart===true")
 assert page.is_visible('#chart') and page.is_enabled('#goHere') and page.evaluate('!!visitState().destination')
 page.click('#goHere')
 page.wait_for_function("document.getElementById('status').textContent==='Bayfield Carnegie Library'")
 assert page.evaluate('visitState().p.a')==270
 # Back aboard from anywhere: the boat's controls return and she can cast off.
 press_button('quickAshore')
 assert page.evaluate('visitState().returning')
 page.wait_for_function("document.querySelector('#status').textContent==='Secured alongside'")
 assert not shown('walkPad') and page.locator('.keys').is_visible() and shown('dial')
 assert page.locator('#quickAshore').inner_text()=='Go ashore'
 page.keyboard.press('m')
 assert not shown('centerBoat') and page.text_content('#center')=='Locate'
 assert 'HDG' in page.text_content('#boatCoords') and page.is_disabled('#minus')
 assert not blue_center('mini') and not blue_center('chart')
 page.keyboard.press('m')
 page.locator('#quickSecure').click()
 page.wait_for_function("document.querySelector('#quickAshore').hidden")
 # No going ashore on a lake with no port, or at anchor.
 assert not errors,errors
 print('Going ashore passed in the browser')
 b.close()
