"""Sail into City Dock, replay and try both sides without replacing the normal sail."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('sailing-sim:v1:sail:apostles:cutter','{}')}")
 for side,heading,wind in [('upwind',270,90),('downwind',210,270)]:
  page.goto(url+'?lake=apostles&boat=cutter&weather=clear&warp=10&dock='+side)
  page.wait_for_function("document.querySelector('#dockText').textContent.includes('City Dock')")
  assert abs(int(page.inner_text('#course')[:-1])-heading)<=3
  assert int(page.input_value('#direction'))==wind
  assert page.is_disabled('#motor')
  page.keyboard.press('e')
  assert page.is_hidden('#engine') and 'Exit docking practice' in page.inner_text('#motorHint')
  if side=='upwind':
   page.wait_for_function("document.querySelector('#dockText').textContent.includes('0/100')",timeout=20000)
   assert page.is_hidden('#quickSecure')
  with page.expect_navigation():page.tap('#dockRetry')
  page.wait_for_function("document.querySelector('#dockText').textContent.includes('City Dock')")
  assert int(page.input_value('#direction'))==wind
  assert page.evaluate("localStorage.getItem('sailing-sim:v1:sail:apostles:cutter')")=='{}'
 with page.expect_navigation():page.tap('#dockExit')
 page.wait_for_selector('#settings')
 page.tap('#settings')
 page.tap('#dockSchool summary')
 with page.expect_navigation():page.tap('[data-approach=downwind]')
 page.wait_for_function("document.querySelector('#dockText').textContent.includes('City Dock')")
 assert int(page.input_value('#direction'))==270
 page.tap('#settings')
 assert page.is_visible('#water') and page.is_visible('#vessel')
 assert page.is_visible('#launch') and page.is_enabled('#launch')
 assert page.is_hidden('#dockSchool')
 assert not errors,errors
 b.close()
