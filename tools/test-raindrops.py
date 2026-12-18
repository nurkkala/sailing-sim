"""Raindrops on the lens are off until asked for. Switched on they appear in rain, stay out of the way of the controls and clear in fair weather."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# Pixels on the lens canvas that are not clear.
wet="""(()=>{const c=document.querySelector('#lens');if(!c.width)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)n++;return n})()"""
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(**p.devices['iPhone 13'])
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 def weather(kind):
  click('settings');page.locator('#tabWeather').click();page.select_option('#wxSetting',kind);click('close')
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 page.keyboard.press('1')
 # Fair weather: a clean lens.
 page.wait_for_timeout(1500)
 assert page.evaluate(wet)==0
 # The lens never takes a touch, and sits under the controls.
 assert page.evaluate("getComputedStyle(document.querySelector('#lens')).pointerEvents")=='none'
 assert page.evaluate("document.elementFromPoint(195,400).id")=='scene'
 assert page.evaluate("!!(document.querySelector('#lens').compareDocumentPosition(document.querySelector('footer'))&Node.DOCUMENT_POSITION_FOLLOWING)")
 # Off by default: steady rain leaves the lens clean.
 assert not page.locator('#lensDrops').is_checked()
 weather('rain');page.wait_for_timeout(5000)
 assert page.evaluate(wet)==0
 # Switched on, drops gather, and the choice is remembered.
 click('settings');page.locator('#tabDisplay').click();page.locator('#lensDrops').check();click('close')
 page.wait_for_function(wet+'>300',timeout=120000)
 page.reload();page.wait_for_function(ready)
 assert page.locator('#lensDrops').is_checked()
 weather('rain')
 page.wait_for_function(wet+'>300',timeout=120000)
 light=page.evaluate(wet)
 if os.environ.get('SHOTS'):
  page.wait_for_timeout(4000);page.screenshot(path=os.environ['SHOTS']+'/raindrops.png')
 # Switched off, they dry away and stay away though it is still raining.
 click('settings');page.locator('#tabDisplay').click();page.locator('#lensDrops').uncheck();click('close')
 page.wait_for_function(wet+'===0',timeout=60000)
 page.wait_for_timeout(2500)
 assert page.evaluate(wet)==0
 # The choice is remembered.
 page.reload();page.wait_for_function(ready)
 assert not page.locator('#lensDrops').is_checked()
 weather('rain');page.wait_for_timeout(3000)
 assert page.evaluate(wet)==0
 # Back on, they return. Fair weather clears them.
 click('settings');page.locator('#tabDisplay').click();page.locator('#lensDrops').check();click('close')
 page.wait_for_function(wet+'>300',timeout=120000)
 weather('clear')
 page.wait_for_function(wet+'===0',timeout=120000)
 assert not errors,errors
 print('Raindrops passed with',light,'wet pixels in steady rain')
 b.close()
