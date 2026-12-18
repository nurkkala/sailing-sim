"""Metric and statute units reach the instruments, alarm, chart and guide, fit on a phone and are remembered."""
import os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.length>3"
shots=os.environ.get('SHOTS')
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(**p.devices['iPhone 13'])
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 el=lambda id:page.locator('#'+id)
 text=lambda id:el(id).text_content()
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 page.keyboard.press('1')
 page.wait_for_function("+document.querySelector('#speed').textContent<.6")
 # Defaults: feet, knots, Fahrenheit, inches of mercury.
 feet=float(text('depth'))
 assert text('depthUnit')=='ft' and text('speedUnit')=='kn' and text('windUnit')=='kn'
 assert text('temp').endswith('°F') and text('pressure').endswith('inHg')
 fahrenheit=int(text('temp')[:-2]);inches=float(text('pressure').split()[0]);knots=float(text('wind'))
 def choose(**units):
  click('settings')
  page.locator('#tabUnits').click()
  for id,value in units.items():page.select_option('#'+id,value)
  click('close')
  # Two frames, however long they take on this machine.
  page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
 # Everything metric.
 choose(unitDepth='m',unitDistance='metric',unitTemperature='C',unitPressure='hPa')
 assert text('depthUnit')=='m' and text('speedUnit')=='km/h' and text('windUnit')=='km/h'
 assert abs(float(text('depth'))-feet*.3048)<.25,(text('depth'),feet)
 assert text('temp').endswith('°C') and abs(int(text('temp')[:-2])-(fahrenheit-32)/1.8)<=1
 assert text('pressure').endswith('hPa') and abs(float(text('pressure').split()[0])-inches/.02953)<2
 assert abs(float(text('wind'))-knots*1.852)<4,(text('wind'),knots)
 # The alarm list is in metres, keeps roughly the depth it had (4 ft), and its note follows.
 click('settings')
 page.locator('#tabSail').click()
 options=el('alarmDepth').locator('option').all_text_contents()
 assert options[:3]==['Off','1 m','1.5 m'],options
 assert el('alarmDepth').locator('option:checked').text_content()=='1 m'
 assert re.search(r'Draft 0\.8 m · Sounds with 0\.2 m under the keel',text('alarmNote')),text('alarmNote')
 # Set it deeper than the water: the warning gives the margin in metres.
 page.select_option('#alarmDepth',label='15 m')
 click('close')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Shoal water')")
 assert re.search(r'Shoal water · \d\.\d m under keel',text('status')),text('status')
 # Readouts fit: no instrument section is wider than its box, and the row stays on screen.
 def fits():
  return page.evaluate("""()=>[...document.querySelectorAll('.readouts section')].every(s=>s.scrollWidth<=s.clientWidth+1)&&
   document.querySelector('.readouts').getBoundingClientRect().right<=innerWidth+1""")
 assert fits()
 if shots:page.screenshot(path=shots+'/units-metric.png')
 # The chart: soundings in metres with a decimal, position line in km/h, leg in kilometres, guide text follows.
 click('map')
 el('chart').wait_for(state='visible')
 assert 'km/h' in text('boatCoords'),text('boatCoords')
 r=el('chart').bounding_box()
 for spot in ((.5,.62),(.54,.5),(.46,.4)):
  page.touchscreen.tap(r['x']+r['width']*spot[0],r['y']+r['height']*spot[1])
  if text('routeCount')=='1 waypoint':break
 assert re.search(r'WP 1 · \d+° T · \d\.\d\d km · ETA',text('leg')),text('leg')
 assert 'km/h' in text('leg') and 'kn' not in text('leg')
 assert text('guideDepth')=='metres'
 box=el('boatCoords').bounding_box();assert box['x']+box['width']<=390
 if shots:page.screenshot(path=shots+'/units-chart.png')
 click('close')
 # Remembered across a reload.
 page.wait_for_timeout(300)
 page.reload()
 page.wait_for_function(ready)
 assert text('depthUnit')=='m' and text('speedUnit')=='km/h' and text('temp').endswith('°C') and text('pressure').endswith('hPa')
 assert el('unitDepth').input_value()=='m' and el('alarmDepth').locator('option:checked').text_content()=='15 m'
 # Statute miles for speed and distance only, depth back to feet.
 choose(unitDepth='ft',unitDistance='statute')
 assert text('speedUnit')=='mph' and text('depthUnit')=='ft' and text('guideSlow')=='1.2 mph'
 assert abs(float(text('depth'))-feet)<.8
 assert fits()
 # Back to the defaults clears the saved choice.
 choose(unitDistance='nautical',unitTemperature='F',unitPressure='inHg')
 assert text('speedUnit')=='kn' and text('pressure').endswith('inHg') and text('guideSlow')=='1 kn'
 page.wait_for_timeout(300)
 assert 'units' not in page.evaluate("localStorage.getItem('sailing-sim:v1:settings')")
 assert not errors,errors
 print('Units on the page passed')
 b.close()
