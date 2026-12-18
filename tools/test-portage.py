"""Sail through Portage Lake's simulated lift and check the chart east of it."""
from playwright.sync_api import sync_playwright
from browser import chromium
import os
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.getenv('ENGINE')=='webkit' else chromium(pw)
    page=b.new_page(viewport=dict(width=1040,height=680),has_touch=True)
    page.set_default_timeout(120000)
    page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'balanced',auto:true}))")
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(os.getenv('BASE_URL','http://localhost:3000/')+'?lake=portage&boat=cutter&weather=clear&warp=4')
    page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
    def shot(name):
        if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/portage-'+name+'.jpg',quality=95)
    shot('start')
    page.locator('#map').tap()
    assert 'Portage Lake' in page.locator('#position').text_content()
    shot('chart')
    page.locator('#shoreView').tap()
    page.wait_for_function("document.querySelector('#status').textContent.includes('lifting')")
    shot('approach')
    page.locator('#camera').tap()
    page.wait_for_function("document.querySelector('#status').textContent.includes('Span open')")
    shot('raised')
    page.locator('#map').tap()
    page.locator("#underway").tap()
    page.wait_for_function("""()=>parseFloat(document.querySelector("#boatCoords").textContent.split("·")[1])<88.573""")
    position=page.locator('#boatCoords').text_content()
    print(position)
    assert float(position.split('·')[1].split('°')[0])<88.573,position
    assert not errors,errors
    b.close()
