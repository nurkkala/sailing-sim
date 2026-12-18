"""Exercise Vite's development server, which serves chart data differently from the build."""
import os
from playwright.sync_api import sync_playwright
from browser import chromium

with sync_playwright() as pw:
    browser=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.getenv('ENGINE')=='webkit' else chromium(pw)
    page=browser.new_page(viewport={'width':1000,'height':720},device_scale_factor=.5)
    page.set_default_timeout(90000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))")
    page.goto(os.environ.get('DEV_URL','http://127.0.0.1:5173/')+'?lake=harriet')
    def ready():
        page.wait_for_function("!document.querySelector('#loading') && document.querySelector('#pressure').textContent.includes('inHg')")
    ready()
    page.click('#settings')
    page.select_option('#water','portage')
    with page.expect_navigation():
        page.click('#launch')
    ready()
    assert 'lake=portage' in page.url
    assert 'Portage Lake' in page.locator('#lakeTitle').inner_text()
    assert page.locator('#depth').inner_text()!='—'
    assert not errors,errors
    browser.close()
