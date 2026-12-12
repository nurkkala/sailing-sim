"""Run with the Vite development server on port 5173 and Python Playwright."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':390,'height':760}, is_mobile=True, has_touch=True)
    session = page.context.new_cdp_session(page)
    def observe(route):
        source = route.fetch()
        route.fulfill(response=source, body=source.text()+'\nwindow.cameraState=()=>[zoom,yaw,elev,view,!!drag]')
    page.route('**/main.js*', observe)
    page.on('pageerror', lambda error: print(error))
    def touch(kind, *points):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(x=x,y=340,id=i) for i,x in points]))
        page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))')
        return page.evaluate('cameraState()')
    for lake in ('dowling','harriet'):
        page.goto('http://127.0.0.1:5173/?lake='+lake+'&boat=sloop&view=shore')
        page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')", timeout=90000)
        start=touch('Start',(1,145),(2,245))
        assert start[3]==3
        spread=touch('Move',(1,95),(2,295))
        assert spread[0]==start[0]/2 and spread[1:3]==start[1:3], (start,spread)
        pinch=touch('Move',(1,170),(2,220))
        assert pinch[0]==start[0]*2 and pinch[1:3]==start[1:3], pinch
        touch('End',(1,170))
        orbit=touch('Move',(2,260))
        assert orbit[0]==pinch[0] and abs(orbit[1]-start[1]-.24)<.001,orbit
        assert not touch('End')[-1]
        assert page.evaluate('visualViewport.scale')==1
        print(lake, 'spread, pinch, orbit and release passed')
    browser.close()
