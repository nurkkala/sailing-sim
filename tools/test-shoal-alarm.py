"""Shallow-water alarm: set depth, keel clearance, acknowledgement, sound, re-arming and memory per lake."""
import os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
spy="""
window.pips=0
const start=OscillatorNode.prototype.start
OscillatorNode.prototype.start=function(...a){if(this.type==='square')window.pips++;return start.apply(this,a)}
"""
with sync_playwright() as p:
 b=chromium(p,['--autoplay-policy=no-user-gesture-required'])
 context=b.new_context(viewport={'width':1000,'height':720})
 context.add_init_script(spy)
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 sounder=page.locator('#sounder')
 has=lambda name:name in (sounder.get_attribute('class') or '').split()
 status=lambda:page.locator('#status').inner_text()
 def alarm(feet):
  page.locator('#settings').click()
  page.locator('#tabSail').click()
  page.select_option('#alarmDepth',feet)
  note=page.locator('#alarmNote').inner_text()
  page.keyboard.press('Escape')
  return note
 # The start is in deeper water than the default 4 ft alarm, with the sail down so she stays put.
 page.keyboard.press('1')
 page.wait_for_timeout(800)
 depth=float(page.locator('#depth').inner_text())
 assert depth>6,depth
 assert page.locator('#alarmDepth').input_value()=='4'
 assert not has('shallow') and page.locator('#depthLabel').inner_text().lower()=='depth'
 # Raise the alarm depth above the water here. The note gives the margin over the Sunfish's 2.7 ft draft.
 page.locator('#sound').click()
 note=alarm('50')
 assert 'Draft 2.7 ft' in note and '47.3 ft under the keel' in note,note
 page.wait_for_function("document.querySelector('#sounder').classList.contains('alarm')")
 assert has('shallow') and page.locator('#depthLabel').inner_text().lower()=='shallow'
 page.wait_for_function("document.querySelector('#status').textContent.includes('Tap depth to silence')")
 under=float(re.search(r'([\d.]+) ft under keel',status()).group(1))
 assert abs(under-(depth-2.72))<.6,(under,depth)
 page.wait_for_timeout(4200)
 sounding=page.evaluate('window.pips')
 assert sounding>=4,sounding
 print('Alarm at',depth,'ft:',status())
 # Muted, it keeps flashing but makes no sound.
 page.locator('#sound').click()
 page.wait_for_timeout(300)
 quiet=page.evaluate('window.pips')
 page.wait_for_timeout(3000)
 assert page.evaluate('window.pips')==quiet and has('alarm')
 page.locator('#sound').click()
 page.wait_for_timeout(1700)
 assert page.evaluate('window.pips')>quiet
 # Tapping the depth acknowledges: no more pips or flashing, but the warning stays while shallow.
 sounder.click()
 page.wait_for_function("!document.querySelector('#sounder').classList.contains('alarm')")
 page.wait_for_timeout(300)
 quiet=page.evaluate('window.pips')
 page.wait_for_timeout(3500)
 assert page.evaluate('window.pips')==quiet
 assert has('shallow') and 'under keel' in status() and 'Tap' not in status(),status()
 print('Acknowledged:',status())
 # The choice is remembered for this lake only.
 page.wait_for_timeout(300)
 page.reload()
 page.wait_for_function(ready)
 assert page.locator('#alarmDepth').input_value()=='50'
 page.wait_for_function("document.querySelector('#sounder').classList.contains('alarm')")
 assert 'Shoal water' in status(),status()
 # With the chart paused the sound stops. Underway it can be acknowledged there.
 page.locator('#sound').click()
 page.keyboard.press('m')
 quiet=page.evaluate('window.pips')
 page.wait_for_timeout(1500)
 assert page.evaluate('window.pips')==quiet
 page.locator('#underway').click()
 page.locator('#chartSilence').wait_for(state='visible')
 assert 'under keel' in page.locator('#chartWarning').inner_text()
 page.wait_for_function('n=>window.pips>n',arg=quiet)
 page.locator('#chartSilence').click()
 page.locator('#chartSilence').wait_for(state='hidden')
 quiet=page.evaluate('window.pips')
 page.wait_for_timeout(1600)
 assert page.evaluate('window.pips')==quiet and has('shallow') and not has('alarm')
 page.keyboard.press('m')
 page.goto(url+'?lake=harriet&boat=sloop&weather=clear')
 page.wait_for_function(ready)
 assert page.locator('#alarmDepth').input_value()=='5'
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 assert page.locator('#alarmDepth').input_value()=='50'
 # Lowering the depth clears it, and raising it again re-arms. Off silences it altogether.
 alarm('4')
 page.wait_for_function("!document.querySelector('#sounder').classList.contains('shallow')")
 assert 'Shoal' not in status()
 alarm('50')
 page.wait_for_function("document.querySelector('#sounder').classList.contains('alarm')")
 note=alarm('0')
 assert 'No warning' in note,note
 page.wait_for_function("!document.querySelector('#sounder').classList.contains('shallow')")
 page.wait_for_timeout(600)
 assert 'Shoal' not in status()
 assert not errors,errors
 print('Shallow alarm passed')
 b.close()
