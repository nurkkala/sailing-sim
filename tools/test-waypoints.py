"""Exercise the full/mini charts, radar and waypoint controls with real touch events."""
import os, sys
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3034/'
engine=os.environ.get('ENGINE','webkit')
with sync_playwright() as p:
    browser=(p.webkit.launch(executable_path=p.webkit.executable_path) if engine=='webkit' else
             p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader']))
    for lake in sys.argv[2:] or ['dowling','harriet']:
        page=browser.new_page(**p.devices['iPhone 13'])
        page.set_default_timeout(90000)
        errors=[]
        page.on('pageerror',lambda e:(errors.append(str(e)),print('Error',e)))
        def el(id):return page.locator('#'+id)
        def tap(id):el(id).tap()
        def mark(rx,ry):
            r=el('chart').bounding_box()
            page.touchscreen.tap(r['x']+r['width']*rx,r['y']+r['height']*ry)
        def count():return el('routeCount').text_content()
        def water(id):
            # The blue fill must be visible even when the shoreline surrounds the lake.
            return el(id).evaluate("""c=>{
                const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
                let blue=0
                for(let i=0;i<d.length;i+=16)
                    if(d[i+2]>d[i+1]+8&&d[i+2]>d[i]+23)blue++
                return blue*16/d.length
            }""")
        response=page.goto(url+'?lake='+lake+'&boat=sloop&weather=clear')
        assert response.ok
        print(engine,lake,page.locator('script[type=module]').first.get_attribute('src'))
        page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
        assert el('depth').text_content()!='—'
        page.evaluate("document.querySelector('#wxToggle').click()")
        page.wait_for_function("document.querySelector('#scopeMap').getContext('2d').getImageData(310,285,1,1).data[3]>0")
        page.evaluate("document.querySelector('#hideRadar').click();document.querySelector('#map').click()")
        el('chart').wait_for(state='visible')
        values=[water(id) for id in ['chart','mini','scopeMap']]
        print('Blue area on plotter, mini chart and radar',values)
        assert min(values)>.025,values
        assert el('plot').is_visible()
        mark(.5,.5)
        assert count()=='1 waypoint',el('leg').text_content()
        mark(.54,.62)
        assert count()=='2 waypoints',el('leg').text_content()
        mark(.08,.08)
        assert count()=='2 waypoints' and 'open water' in el('leg').text_content()
        tap('undo')
        assert count()=='1 waypoint'
        tap('resetRoute')
        tap('plot')
        assert el('aim').is_visible()
        tap('drop')
        assert count()=='1 waypoint'
        r=el('chart').bounding_box()
        page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
        page.mouse.down()
        page.mouse.move(r['x']+r['width']*.45,r['y']+r['height']*.36)
        page.mouse.up()
        assert count()=='1 waypoint'
        tap('drop')
        assert count()=='2 waypoints',el('leg').text_content()
        page.screenshot(path='/tmp/waypoints-'+engine+'-'+lake+'.jpg',scale='css',quality=95)
        tap('plot')
        tap('sailRoute')
        el('navLeg').wait_for(state='visible')
        page.evaluate("document.querySelector('#map').click()")
        assert count()=='2 waypoints'
        print('Direct taps, land rejection, crosshair, pan and route after reopening passed')
        assert page.locator('#address,#beacon,#detailsMap').count()==0
        tap('moveBoat')
        el('moveTarget').select_option('0')
        assert el('jump').is_enabled()
        tap('jump')
        page.wait_for_function("document.querySelector('#nextMark').textContent==='WP 2'")
        page.evaluate("document.querySelector('#map').click()")
        tap('moveBoat')
        mark(.05,.02)
        assert el('jump').is_disabled()
        mark(.5,.5)
        assert el('jump').is_enabled()
        tap('jump')
        print('Waypoint indicator and boat relocation passed')
        assert not errors,errors
        page.close()
    browser.close()
