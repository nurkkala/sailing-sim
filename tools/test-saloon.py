"""The saloon moves with the cutter. Its live display and alarm survive the change of view."""
import os
from playwright.sync_api import sync_playwright,TimeoutError
from browser import chromium
dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=chromium(p)
 for width,height in [(1080,720),(390,844)]:
  page=b.new_page(viewport={'width':width,'height':height},has_touch=width<500)
  page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(dev+'?lake=apostles&boat=cutter&weather=clear')
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  tap=lambda id:page.click('#'+id)
  tap('settings')
  tap('below')
  page.evaluate("""async()=>{
   const {scene,cam}=await import('/src/world/world.js')
   const {boat}=await import('/src/boats/yacht.js')
   window.room=scene.getObjectByName('Saloon')
   window.table=room.getObjectByName('Chart table').material.map
   window.cabinState=()=>({
    inside:room.visible,hull:boat.visible,offset:room.position.distanceTo(boat.position),
    alignment:Math.abs(room.quaternion.dot(cam.quaternion)),version:table.version
   })
  }""")
  def wait_for(condition):
   try:page.wait_for_function(condition)
   except TimeoutError as e:
    raise AssertionError((width,condition,page.evaluate('cabinState()'),errors)) from e
  # The click creates a hidden room. Only draw() positions it and paints the chart.
  version=page.evaluate('table.version')
  wait_for(f'table.version>{version}')
  state=page.evaluate('cabinState()')
  assert state['inside'] and not state['hull'],(width,'visibility',state)
  assert state['offset']<.001,(width,'position',state)
  assert state['alignment']>.97,(width,'camera',state)
  assert page.evaluate("room.children.filter(c=>c.name==='Berth').length")>=2
  wait_for(f"table.version>{state['version']}")
  def shot(name):
   if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/cabin-'+name+str(width)+'.png')
  shot('desk')
  page.mouse.move(45,380)
  page.mouse.down()
  page.mouse.move(302,380,steps=7)
  page.mouse.up()
  wait_for('cabinState().alignment<.9')
  shot('side')
  tap('settings')
  tap('tabWeather')
  page.select_option('#wxSetting','rain')
  tap('tabSail')
  page.select_option('#alarmDepth','50')
  tap('close')
  page.wait_for_selector('#sounder.alarm')
  assert page.is_visible('#sounder') and page.evaluate('room.visible')
  page.mouse.move(302,380)
  page.mouse.down()
  page.mouse.move(45,380,steps=7)
  page.mouse.up()
  wait_for('cabinState().alignment>.97')
  shot('rain')
  tap('camera')
  wait_for('!room.visible && cabinState().hull')
  assert not errors,errors
  page.close()
 b.close()
