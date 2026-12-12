from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(e))
 page.goto('http://localhost:3000/'+(sys.argv[1] if len(sys.argv)>1 else ''))
 page.wait_for_function("document.querySelector('#depth').textContent!=='—'")
 def state():
  return page.evaluate("['course','trim','jib','stay','depth'].map(k=>document.getElementById(k).textContent)")
 print(state())
 for i,k in enumerate(['w','f','g']):
  before=state()
  page.locator('[data-key='+k+']').tap()
  page.wait_for_function('document.querySelector("#'+['trim','jib','stay'][i]+'").textContent!=="'+before[i+1]+'"')
  after=state()
  print(k,after)
  assert all(before[j]==after[j] for j in [1,2,3] if j!=i+1)
 page.locator('#camera').tap()
 page.wait_for_selector('body.cockpit',state='attached')
 page.screenshot(path='/tmp/helm.jpg')
 heading=state()[0]
 page.mouse.move(195,540)
 page.mouse.down()
 page.mouse.move(286,540)
 page.wait_for_function('parseInt(document.querySelector("#dial").getAttribute("aria-valuenow"))>5')
 page.wait_for_function('document.querySelector("#course").textContent!=="'+heading+'"')
 print("Helm starboard",state())
 page.mouse.up()
 page.wait_for_function('document.querySelector("#dial").getAttribute("aria-valuenow")==="0"')
 page.locator('#map').tap()
 for i in range(2):page.locator('#plus').tap()
 page.screenshot(path='/tmp/chart.jpg')
 page.select_option('#start','5')
 page.locator('#go').tap()
 page.wait_for_function('document.querySelector("#course").textContent==="042°"')
 print('Bayfield',state())
 print('errors',errors)
 assert not errors and state()[-1]!='—'
 b.close()
