"""Douse and raise each sail, motor with the sails down, and set the wind by Beaufort force."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
speed="parseFloat(document.querySelector('#speed').textContent)"
with sync_playwright() as p:
 b=chromium(p)
 def launch(query):
  page=b.new_page(viewport={'width':1000,'height':720})
  page.set_default_timeout(90000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url+query)
  page.wait_for_function(ready)
  return page,errors
 def sails(page):
  return page.evaluate("[...document.querySelectorAll('.sail')].filter(e=>!e.hidden).map(e=>e.querySelector('b').textContent)")

 def wait_sails(page,down):
  # Hoist controls change immediately, but their labels update on the next frame.
  page.wait_for_function('''expected=>{
   const labels=[...document.querySelectorAll('.sail:not([hidden]) b')]
   return labels.length===expected.length && labels.every((b,i)=>(b.textContent==='Down')===expected[i])
  }''',arg=down)

 # The cutter's three sails come down one at a time and the boat coasts to a stop.
 # Four times faster: most of this test is waiting for the boat to gather or lose way.
 page,errors=launch('?warp=4')
 page.wait_for_function(speed+'>3')
 assert len(sails(page))==3 and 'Down' not in sails(page)
 page.keyboard.press('2')
 wait_sails(page,[False,True,False])
 page.wait_for_function("getComputedStyle(document.querySelectorAll('.sail .power')[1]).getPropertyValue('--power')==='0'")
 page.keyboard.press('1');page.keyboard.press('3')
 wait_sails(page,[True,True,True])
 page.wait_for_function(speed+'<1')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Sails down')")
 print('Sails down:',page.locator('#speed').inner_text(),'kn ·',page.locator('#status').inner_text())

 # The fan button starts the motor in neutral and shows its control.
 order=lambda:page.locator('#throttle').inner_text()
 assert page.locator('#engine').is_hidden()
 page.locator('#motor').click()
 assert page.locator('#motor').get_attribute('aria-pressed')=='true' and page.locator('#engine').is_visible()
 assert order()=='Neutral'
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Motor in neutral')")
 # Ahead steps up to full and stops there.
 ahead=page.locator('[data-throttle="1"]');astern=page.locator('[data-throttle="-1"]')
 ahead.click();assert order()=='Slow ahead'
 page.wait_for_function(speed+'>=2')
 slow=float(page.locator('#speed').inner_text());assert slow<2.4,slow
 ahead.click();ahead.click();assert order()=='Full ahead' and ahead.is_disabled()
 page.wait_for_function(speed+'>=6.2')
 # Under power with sails down there is no trim advice. Another vessel may still be flagged.
 assert page.locator('#status').inner_text()=='' or page.locator('#status').inner_text().startswith(('Close approach','Graphics lowered')),page.locator('#status').inner_text()
 print('Full ahead:',page.locator('#speed').inner_text(),'kn')
 # Astern backs the boat along her heading.
 for step in range(5):astern.click()
 assert order()=='Full astern' and astern.is_disabled()
 page.wait_for_function("document.querySelector('#speedLabel').textContent==='Astern'")
 page.keyboard.press('m')
 page.wait_for_function("document.querySelector('#boatCoords').textContent.includes('astern')")
 page.keyboard.press('m')
 page.wait_for_function(speed+'>=3')
 print('Full astern:',page.locator('#speed').inner_text(),'kn')
 # Keys: E and Q step the throttle, X stops the motor and hides the control.
 page.keyboard.press('e');assert order()=='Slow astern'
 page.keyboard.press('q');assert order()=='Full astern'
 page.keyboard.press('x')
 assert page.locator('#motor').get_attribute('aria-pressed')=='false' and page.locator('#engine').is_hidden()
 page.wait_for_function(speed+'<1')
 page.keyboard.press('e');assert order()=='Slow ahead' and page.locator('#engine').is_visible()
 page.locator('#motor').click()
 assert page.locator('#engine').is_hidden()
 page.wait_for_function(speed+'<1')

 # One sail back up by tapping its name, the others still down.
 page.locator('.hoist[data-hoist="1"]').click()
 wait_sails(page,[True,False,True])
 page.wait_for_function(speed+'>1.2')
 print('Jib alone:',page.locator('#speed').inner_text(),'kn')
 page.locator('.hoist[data-hoist="0"]').click();page.locator('.hoist[data-hoist="2"]').click()
 wait_sails(page,[False,False,False])

 # Beaufort force and the knots slider follow each other, and the wind follows both.
 page.locator('#settings').click()
 page.locator('#tabWeather').click()
 page.select_option('#beaufort','6')
 assert page.locator('#strength').input_value()=='25'
 page.locator('#strength').fill('9')
 assert page.locator('#beaufort').input_value()=='3'
 page.select_option('#beaufort','7')
 page.locator('#close').click()
 page.wait_for_function("parseFloat(document.querySelector('#wind').textContent)>24")
 print('Force 7:',page.locator('#wind').inner_text(),'kn')
 assert not errors,errors
 page.close()

 # A Sunfish has one sail and no engine in real life. Here it motors too.
 page,errors=launch('?lake=dowling&boat=sunfish&warp=4')
 assert len(sails(page))==1
 page.keyboard.press('2');page.keyboard.press('3')
 assert sails(page)!=['Down']
 page.keyboard.press('1')
 wait_sails(page,[True])
 for step in range(3):page.keyboard.press('e')
 assert page.locator('#throttle').inner_text()=='Full ahead'
 page.wait_for_function(speed+'>=3.8')
 print('Sunfish motoring:',page.locator('#speed').inner_text(),'kn')
 assert not errors,errors
 b.close()
