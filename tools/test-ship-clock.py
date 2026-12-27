"""The helm and chart follow the selected source and the effective passage speed."""
import os
from playwright.sync_api import sync_playwright,expect
from browser import chromium

with sync_playwright() as p:
 b=p.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=.6,has_touch=True,timezone_id='Asia/Tokyo')
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
 page.goto(os.getenv('BASE_URL','http://localhost:3000/')+'?lake=apostles&boat=cutter')
 def tap(id):page.locator('#'+id).tap()
 def read(id):return page.locator('#'+id).text_content()
 def rate(text):expect(page.locator('#clockRate')).to_have_text(text,timeout=90000)
 rate('Sim 1×')
 tap('shipClock')
 assert page.is_visible('#clockMode') and page.is_visible('#dateTime')
 page.locator('#dateTime').fill('2026-07-18T23:59')
 page.locator('#dateTime').dispatch_event('change')
 tap('tabSail')
 page.select_option('#rate','60')
 tap('close')
 rate('Sim 60×')
 page.wait_for_function("document.getElementById('clock').textContent.startsWith('12:')")
 tap('map')
 assert 'Jul 19, 2026' in read('plotClock') and read('clock')+' CT' in read('plotClock')
 frozen=read('clock')
 page.evaluate("""()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))""")
 assert read('clock')==frozen
 tap('underway')
 page.wait_for_function("t=>document.getElementById('clock').textContent!==t",arg=frozen)
 tap('underway')
 assert read('clock') in read('plotClock')
 tap('close')
 page.keyboard.down('a')
 rate('Sim 1×')
 page.keyboard.up('a')
 tap('shipClock')
 page.select_option('#clockMode','now')
 tap('close')
 rate('Real')
 assert page.is_disabled('#dateTime')
 # Tokyo browser, Chicago lake. Allow a tick between paint and reading the DOM.
 assert page.evaluate("""()=>{
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',timeStyle:'medium'})
  return [0,1000,2000].some(dt=>fmt.format(Date.now()-dt).replace(/\\s/g,' ')===document.getElementById('clock').textContent)
 }""")
 for width,height in [(320,680),(390,844),(667,375),(844,390),(1080,720)]:
  page.set_viewport_size({'width':width,'height':height})
  assert page.evaluate("""()=>{
   const strip=document.getElementById('sensors'),b=document.getElementById('shipClock').getBoundingClientRect()
   return strip.scrollWidth<=strip.clientWidth+1&&b.right<=innerWidth&&b.bottom<=innerHeight&&b.height>=28
  }"""),width
 assert not errors,errors
 b.close()
 print('Clock passed acceleration, midnight, chart pause and resume, steering, local time and compact layouts')
