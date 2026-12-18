"""Verify the rig, spray and mute controls with both touch and desktop layouts."""
import os
from playwright.sync_api import sync_playwright
from browser import chromium

url=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as pw:
    browser=chromium(pw)
    for phone in (True,False):
        for lake,boat,count in [('apostles','cutter',3),('harriet','sloop',2),('dowling','sunfish',1)]:
            page=browser.new_page(viewport={'width':390 if phone else 960,'height':844 if phone else 640},has_touch=phone)
            page.set_default_timeout(90000)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.add_init_script("""localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,graphics:'low'}))
              window.ramps=[]
              const ramp=AudioParam.prototype.setTargetAtTime
              AudioParam.prototype.setTargetAtTime=function(value,time,tau){
                if(tau===.035)window.ramps.push(value)
                return ramp.call(this,value,time,tau)
              }""")
            page.goto(url+'?lake='+lake+'&boat='+boat+'&weather=clear&warp=3')
            page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
            page.evaluate("""async()=>{
              const {boat}=await import('/src/boats/yacht.js'),{scene}=await import('/src/world/world.js')
              window.yarns=()=>{let n=0;boat.traverseVisible(o=>{if(o.name.endsWith('telltale'))n++});return n}
              window.spray=scene.children.find(o=>o.isPoints&&o.geometry.attributes.position.count===96)
            }""")
            assert page.evaluate('yarns()')==4*count
            if phone:
                assert page.locator('#reduced').is_checked()
                assert page.evaluate('spray.visible') is False
            page.locator('#sound').click()
            assert page.evaluate('ramps.includes(1)')
            page.locator('#pause').click()
            assert page.evaluate('ramps.at(-1)')==0
            page.locator('#resume').click()
            page.wait_for_function('ramps.at(-1)===1')
            page.locator('#sound').click()
            assert page.evaluate('ramps.at(-1)')==0
            for i in range(count):page.keyboard.press(str(i+1))
            page.wait_for_function('yarns()===0')
            assert not errors,errors
            print(boat,'phone' if phone else 'desktop','passed')
            page.close()
    browser.close()
