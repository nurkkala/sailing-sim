"""Reef, douse and rehoist both mainsails on a phone, including across reloads."""
import os, sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.environ.get('ENGINE')=='webkit' else chromium(pw)
    page=b.new_page(**pw.devices['iPhone 13'])
    page.set_default_timeout(60000)
    page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    ready=lambda:page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
    def tap(id):page.locator('#'+id).tap()
    for boat,lake in [('cutter','apostles'),('sloop','dowling'),('sunfish','dowling'),('hobie','harriet')]:
        page.goto(url+'?lake='+lake+'&boat='+boat+'&weather=clear&warp=4')
        ready()
        tap('settings')
        reef=page.locator('#reef')
        if boat in ('sunfish','hobie'):
            assert reef.is_hidden()
            continue
        assert not reef.is_checked()
        reef.check()
        tap('close')
        assert page.locator('#mainLabel').text_content()=='Reef'
        page.wait_for_timeout(2500)
        if os.environ.get('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/reef-'+boat+'.jpg',scale='css',quality=95)
        tap('log')
        assert 'Reef' in page.locator('#polarName').text_content()
        page.keyboard.press('Escape')
        tap('mainLabel')
        page.wait_for_function("document.querySelector('#trim').textContent==='Down'")
        page.reload()
        ready()
        assert reef.is_checked() and page.locator('#trim').text_content()=='Down'
        tap('mainLabel')
        page.wait_for_function("document.querySelector('#trim').textContent!=='Down'")
        assert reef.is_checked()
        page.keyboard.press('z')
        assert not reef.is_checked() and page.locator('#mainLabel').text_content()=='Main'
        print(boat,'reef, reload, douse and shake out passed')
    assert not errors,errors
    b.close()
