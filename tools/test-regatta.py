"""Regatta boats are simulated only. Switching sources removes them and leaves AIS alone."""
import os
from playwright.sync_api import sync_playwright
from browser import chromium
dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':1000,'height':720})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://services8.arcgis.com/**',lambda route:route.fulfill(json={'features':[]}))
 page.goto(dev+'?lake=dowling&boat=sloop&weather=clear')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 tap=lambda id:page.click('#'+id)
 count="async()=>(await import('/src/world/traffic.js')).vesselsDrawn()"
 initial=page.evaluate(count)
 tap('map')
 tap('courseMode')
 tap('center')
 page.locator('#chart').scroll_into_view_if_needed()
 r=page.locator('#chart').bounding_box()
 for dx,dz in [(.09,.05),(.09,-.1),(.2,.03)]:
  page.mouse.click(r['x']+r['width']*(.5+dx),r['y']+r['height']*(.5+dz))
 page.check('#regatta')
 tap('raceStart')
 page.wait_for_function('async n=>(await ('+count+')())===n+3',arg=initial)
 tap('map')
 assert page.locator('#standings li').count()==4
 assert 'You' in page.inner_text('#standings')
 tap('close')
 tap('wxToggle')
 page.select_option('#traffic','public')
 page.wait_for_function("async()=> (await import('/src/world/traffic.js')).vesselsDrawn()===0")
 tap('hideRadar')
 tap('map')
 assert page.is_disabled('#regatta') and not page.is_checked('#regatta')
 assert not page.is_visible('#standings')
 assert not errors,errors
 b.close()
