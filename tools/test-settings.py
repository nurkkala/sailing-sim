"""Settings tabs on a phone, including large text and landscape."""
import os,subprocess
from playwright.sync_api import sync_playwright
from browser import chromium

with sync_playwright() as pw:
    browser=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.getenv('ENGINE')=='webkit' else chromium(pw)
    page=browser.new_page(**pw.devices['iPhone 13'])
    page.set_default_timeout(60000)
    page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(os.getenv('BASE_URL','http://localhost:3000/')+'?boat=cutter&lake=apostles')
    page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
    def tap(id):page.locator('#'+id).tap()
    def active(name):
        assert page.locator('#buildInfo').is_visible()
        assert page.locator('#buildInfo').bounding_box()['y']>=0
        assert page.locator('[role=tab][aria-selected=true]').all_text_contents()==[name]
        assert page.locator('[role=tabpanel]:visible').count()==1
        assert page.locator('#prefs'+name).is_visible()
        assert page.evaluate("""()=>[...document.querySelectorAll('#prefs,#prefs [role=tablist],#prefs [role=tabpanel]:not([hidden])')].every(el=>el.scrollWidth<=el.clientWidth+1)"""),name
    tap('settings')
    active('Boat')
    if os.getenv('PAGES_BUILD') and os.path.exists('.git'):
        sha=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
        assert page.inner_text('#buildSite')=='Local build'
        assert page.inner_text('#buildRevision') in (sha[:7],sha[:7]+'+')
        assert page.get_attribute('#buildRevision','title') in (sha,sha+'+')
    tap('tabSail')
    page.select_option('#reef','2')
    for name in ['Adventures','Sail','Weather','Display','Units']:
        tap('tab'+name)
        active(name)
        if os.getenv('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/settings-'+name+'.png',scale='css')
    tap('close')
    tap('settings')
    active('Units')
    page.locator('#tabUnits').focus()
    page.keyboard.press('ArrowRight')
    active('Boat')
    page.keyboard.press('ArrowRight')
    active('Adventures')
    page.keyboard.press('ArrowRight')
    active('Sail')
    assert page.locator('#reef').input_value()=='2'
    tap('tabDisplay')
    page.select_option('#textSize','1.3')
    for w,h in [(320,568),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        for name in ['Boat','Adventures','Weather','Units','Sail','Display']:
            tap('tab'+name)
            active(name)
            page.locator('#prefs'+name).evaluate('el=>el.scrollTop=el.scrollHeight')
            assert page.locator('#close').bounding_box()['y']>=0
    tap('close')
    page.locator('header').tap()
    assert page.locator("#prefsBoat").evaluate("el=>el.scrollTop") == 0
    active('Boat')
    assert not errors,errors
    browser.close()
    print('Passed settings navigation, retained reef, large text and landscape')
