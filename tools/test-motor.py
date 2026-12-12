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

 # The cutter's three sails come down one at a time and the boat coasts to a stop.
 page,errors=launch('')
 page.wait_for_function(speed+'>3')
 assert len(sails(page))==3 and 'Down' not in sails(page)
 page.keyboard.press('2')
 assert [s=='Down' for s in sails(page)]==[False,True,False],sails(page)
 page.wait_for_function("getComputedStyle(document.querySelectorAll('.sail .power')[1]).getPropertyValue('--power')==='0'")
 page.keyboard.press('1');page.keyboard.press('3')
 assert sails(page)==['Down','Down','Down']
 page.wait_for_function(speed+'<1')
 page.wait_for_function("document.querySelector('#status').textContent.startsWith('Sails down')")
 print('Sails down:',page.locator('#speed').inner_text(),'kn ·',page.locator('#status').inner_text())

 # Under power with no sail set, then stopped again.
 page.keyboard.press('e')
 assert page.locator('#motor').get_attribute('aria-pressed')=='true'
 page.wait_for_function(speed+'>=6.2')
 assert page.locator('#status').inner_text()==''
 print('Motoring:',page.locator('#speed').inner_text(),'kn')
 page.locator('#motor').click()
 assert page.locator('#motor').get_attribute('aria-pressed')=='false'
 page.wait_for_function(speed+'<1')

 # One sail back up by tapping its name, the others still down.
 page.locator('.hoist[data-hoist="1"]').click()
 assert [s=='Down' for s in sails(page)]==[True,False,True],sails(page)
 page.wait_for_function(speed+'>1.2')
 print('Jib alone:',page.locator('#speed').inner_text(),'kn')
 page.locator('.hoist[data-hoist="0"]').click();page.locator('.hoist[data-hoist="2"]').click()
 assert 'Down' not in sails(page)

 # Beaufort force and the knots slider follow each other, and the wind follows both.
 page.locator('#settings').click()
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
 page,errors=launch('?lake=dowling&boat=sunfish')
 assert len(sails(page))==1
 page.keyboard.press('2');page.keyboard.press('3')
 assert sails(page)!=['Down']
 page.keyboard.press('1')
 assert sails(page)==['Down']
 page.keyboard.press('e')
 page.wait_for_function(speed+'>=3.8')
 print('Sunfish motoring:',page.locator('#speed').inner_text(),'kn')
 assert not errors,errors
 b.close()
