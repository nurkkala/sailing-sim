"""Night instrument colours: by choice, automatically after dark, dimmable and remembered."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
night="document.body.classList.contains('night')"
shot=os.environ.get('SHOTS')
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(viewport={'width':1000,'height':720})
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?lake=harriet&boat=sloop&weather=clear')
 page.wait_for_function(ready)
 # A summer afternoon keeps day colours when left on automatic.
 assert page.locator('#palette').input_value()=='auto'
 assert not page.evaluate(night)
 look=lambda sel:page.evaluate("getComputedStyle(document.querySelector('%s')).filter"%sel)
 assert look('footer')=='none'
 # Choosing night colours tints and dims the instruments but leaves the 3D scene alone.
 page.locator('#settings').click()
 page.locator('#tabDisplay').click()
 page.select_option('#palette','night')
 assert page.evaluate(night)
 assert 'brightness(0.65)' in look('footer') and 'sepia' in look('footer'),look('footer')
 assert look('#scene')=='none'
 # The slider dims further. Open panels never drop below a readable floor.
 page.locator('#glow').fill('30')
 assert 'brightness(0.3)' in look('footer'),look('footer')
 assert 'brightness(0.55)' in look('#panel'),look('#panel')
 assert page.locator('#glowRow output').inner_text()=='30%'
 page.keyboard.press('Escape')
 if shot:page.screenshot(path=shot+'/night-30.png')
 # A shoal still stands out without colour: the sounder turns into a solid block.
 assert page.evaluate("(()=>{const el=document.querySelector('#sounder');el.classList.add('shallow');return getComputedStyle(el).backgroundColor})()")=='rgb(255, 255, 255)'
 # Both choices survive a reload.
 page.wait_for_timeout(300)
 page.reload()
 page.wait_for_function(ready)
 assert page.locator('#palette').input_value()=='night' and page.locator('#glow').input_value()=='30'
 assert page.evaluate(night) and 'brightness(0.3)' in look('footer')
 # Day colours on request, even at midnight. Automatic follows the sun.
 page.locator('#settings').click()
 page.locator('#tabDisplay').click()
 page.select_option('#palette','day')
 page.locator('#glow').fill('70')
 page.locator('#tabWeather').click()
 page.locator('#dateTime').fill('2026-07-18T23:30')
 page.locator('#dateTime').dispatch_event('change')
 page.wait_for_timeout(300)
 assert not page.evaluate(night)
 page.locator('#tabDisplay').click()
 page.select_option('#palette','auto')
 page.wait_for_function(night)
 page.keyboard.press('Escape')
 page.wait_for_timeout(1500)
 if shot:page.screenshot(path=shot+'/night-auto.png')
 page.locator('#settings').click()
 page.locator('#tabWeather').click()
 page.locator('#dateTime').fill('2026-07-18T12:00')
 page.locator('#dateTime').dispatch_event('change')
 page.wait_for_function('!'+night)
 assert not errors,errors
 print('Night instruments passed')
 b.close()
