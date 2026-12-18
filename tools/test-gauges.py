"""Gauge selection, order, persistence and the shallow-water override."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
with sync_playwright() as p:
 b=chromium(p)
 for w,h in [(390,844),(1440,900)]:
  for lake,boat in [('apostles','cutter'),('harriet','sloop'),('dowling','sunfish'),('dowling','hobie')]:
   page=b.new_page(viewport={'width':w,'height':h},has_touch=w<500)
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url+'?lake='+lake+'&boat='+boat+'&weather=clear')
   page.wait_for_function(ready)
   def layout():
    return page.locator('.readouts section:visible strong').evaluate_all('els=>els.map(e=>e.id)')
   def edit():
    page.click('#settings')
    page.click('#tabDisplay')
    if not page.locator('#gaugeList').is_visible():page.click('#gauges summary')
   def alarm(value):
    page.click('#settings')
    page.click('#tabSail')
    page.select_option('#alarmDepth',value)
    page.keyboard.press('Escape')
   default=['speed','wind','depth','heel']
   assert layout()==default
   alarm('0')
   edit()
   page.get_by_role('button',name='Move Wind up').click()
   page.locator('#gaugeList').get_by_label('Depth',exact=True).uncheck()
   page.keyboard.press('Escape')
   assert layout()==['wind','speed','heel'],layout()
   page.reload()
   page.wait_for_function(ready)
   assert layout()==['wind','speed','heel'],layout()
   if boat=='sunfish':
    alarm('50')
    page.wait_for_selector('#sounder.alarm')
    page.click('#sounder')
    page.wait_for_selector('#sounder.shallow:not(.alarm)')
    alarm('0')
    page.wait_for_selector('#sounder',state='hidden')
    assert layout()==['wind','speed','heel']
   edit()
   page.click('#resetGauges')
   page.keyboard.press('Escape')
   assert layout()==default
   assert not errors,errors
   print(w,boat,'passed',flush=True)
   page.close()
 b.close()
