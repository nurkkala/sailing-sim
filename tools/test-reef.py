"""Reef, douse and rehoist both mainsails on a phone, including across reloads."""
import os, sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.environ.get('ENGINE')=='webkit' else chromium(pw)
    page=b.new_page(**pw.devices['iPhone 13'])
    page.set_default_timeout(60000)
    page.add_init_script("if(!localStorage.getItem('sailing-sim:v1:settings'))localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    ready=lambda:page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
    def tap(id):page.locator('#'+id).tap()
    for boat,lake in [('cutter','apostles'),('sloop','dowling'),('sunfish','dowling'),('hobie','harriet')]:
        page.goto(url+'?lake='+lake+'&boat='+boat+'&weather=clear&warp=4')
        ready()
        def hold(label):
            box=page.locator('#'+label).bounding_box()
            page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
            page.mouse.down()
            # Slow frames can delay the long-press timer. Releasing early cancels it.
            try:
                page.locator('#planChoices').wait_for(state='visible')
            finally:
                page.mouse.up()
        if boat=='cutter':
            track=page.locator('#steering i').bounding_box()
            def slide(f):
                page.mouse.move(track['x']+track['width']*f,track['y'])
            slide(.5)
            page.mouse.down()
            for f,target in [(.625,2),(.75,9),(1,35),(.25,-9)]:
                slide(f)
                page.wait_for_function("Math.abs(+document.querySelector('#dial').getAttribute('aria-valuenow')-("+str(target)+"))<=1")
            page.mouse.up()
            page.wait_for_function("document.querySelector('#dial').getAttribute('aria-valuenow')==='0'")
            print('Proportional helm and return to center passed')
        tap('settings')
        page.locator('#tabSail').click()
        reef=page.locator('#reef')
        jib=page.locator('#jibArea')
        assert jib.is_visible()==(boat=='cutter')
        if boat in ('sunfish','hobie'):
            assert reef.is_hidden()
            continue
        limit=3 if boat=='cutter' else 2
        assert reef.input_value()=='0' and reef.locator('option').count()==limit+1
        reef.select_option('1')
        page.locator('#heelAlert').check()
        tap('close')
        assert page.locator('#mainLabel').text_content()=='Reef 1'
        hold('mainLabel')
        if os.environ.get('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/menu-'+boat+'.jpg',scale='css',quality=95)
        page.locator('#planChoices button').nth(limit).tap()
        if boat=='cutter':
            hold('jibLabel')
            page.locator('#planChoices button').nth(2).tap()
            assert jib.input_value()=='0.5'
        page.keyboard.press('z')
        assert reef.input_value()==str(limit)
        page.wait_for_timeout(2500)
        if os.environ.get('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/reef-'+boat+'.jpg',scale='css',quality=95)
        if boat=='cutter':
            tap('jibLabel')
            assert jib.input_value()=='0' and page.locator('#stay').text_content()!='Down'
        tap('log')
        summary=page.locator('#polarName').text_content()
        assert 'Reef '+str(limit) in summary,summary
        if boat=='cutter':assert 'Jib furled' in summary
        page.keyboard.press('Escape')
        tap('mainLabel')
        page.wait_for_function("document.querySelector('#trim').textContent==='Down'")
        page.reload()
        ready()
        assert reef.input_value()==str(limit) and page.locator('#trim').text_content()=='Down'
        assert page.locator('#heelAlert').is_checked()
        if boat=='cutter':
            assert jib.input_value()=='0'
            tap('jibLabel')
            assert jib.input_value()=='0.5'
        tap('mainLabel')
        page.wait_for_function("document.querySelector('#trim').textContent!=='Down'")
        for i in reversed(range(limit)):
            page.keyboard.press('Shift+z')
            assert reef.input_value()==str(i)
        assert page.locator('#mainLabel').text_content()=='Main'
        print(boat,'reef, reload, douse and shake out passed')
    assert not errors,errors
    b.close()
