"""The saloon moves with the cutter. Its live display and alarm survive the change of view."""
import os
from playwright.sync_api import sync_playwright,TimeoutError
from browser import chromium
dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=p.webkit.launch() if os.getenv('ENGINE')=='webkit' else chromium(p)
 for width,height in [(1080,720),(390,844)]:
  # Keep the real CSS viewport for the sight lines. Only screenshots need full resolution.
  ratio=1 if os.getenv('SHOTS') else .5
  page=b.new_page(viewport={'width':width,'height':height},has_touch=width<500,device_scale_factor=ratio)
  page.set_default_timeout(90000)
  page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Shader Error' in m.text else None)
  def observe(route):
   source=route.fetch()
   route.fulfill(response=source,body=source.text()+"\nwindow.probe=new T.Raycaster()")
  page.route('**/main.js*',observe)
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
   const ray=window.probe
   // Test the rendered sight line, not just the existence of a named object.
   window.sees=(name,inFrame=true,radius=1)=>{
    const mesh=room.getObjectByName(name)
    const vertices=mesh.geometry.attributes.position
    for(let i=0;i<vertices.count;i+=Math.ceil(vertices.count/40)){
     const p=cam.position.clone().fromBufferAttribute(vertices,i).multiplyScalar(radius).applyMatrix4(mesh.matrixWorld)
     const q=p.clone().project(cam)
     if(inFrame&&(Math.abs(q.x)>.94||Math.abs(q.y)>.86||Math.abs(q.z)>1))continue
     ray.set(cam.position,p.sub(cam.position).normalize())
     if(ray.intersectObject(room)[0]?.object===mesh)return true
    }
    return false
   }
   window.openPorts=()=>{
    const ports=room.getObjectsByProperty('name','Portlight')
    return ports.length===10&&ports.every(port=>{
     const {radiusTop,radiusBottom}=port.geometry.parameters
     const {x,z}=port.scale
     if(radiusTop!==radiusBottom||radiusTop<.12||Math.abs(x-z)>.0001)return false
     const center=port.getWorldPosition(cam.position.clone())
     const normal=port.localToWorld(cam.position.clone().set(0,1,0)).sub(center).normalize()
     normal.negate()
     ray.set(center.clone().addScaledVector(normal,-.09),normal)
     return !ray.intersectObject(room).length
    })
   }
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
  assert page.evaluate("room.getObjectsByProperty('name','Berth').length")>=2
  assert page.evaluate("openPorts()"),(width,'round apertures')
  # The face is a disc with all vertices under the bezel or centre pin. Probe the numerals.
  assert page.evaluate("sees('Ship clock',false,.7)"),(width,'clock hidden')
  assert page.evaluate("""()=>{
   const [h,m,s]=document.getElementById('clock').textContent.split(':').map(n=>parseInt(n))
   const t=(h%12*60+m)*60+s
   return [['Hour',43200],['Minute',3600],['Second',60]].every(([hand,period])=>
    Math.abs(room.getObjectByName(hand+' hand').rotation.z+2*Math.PI*(t%period)/period)<1e-6)
  }"""),(width,'clock hands disagree with helm')
  assert page.evaluate("document.getElementById('cabinNav').getBoundingClientRect().right < document.querySelector('nav').getBoundingClientRect().left")
  assert page.is_visible('#cabinNav')
  # Check privacy even when looking behind or to the side of the camera.
  def private():
   for head in ['Forward head','Aft head']:
    assert not page.evaluate(f"sees('{head}',false)"),(width,head,'visible through bulkhead')
  private()
  assert page.evaluate("sees('Forward head door') && sees('Aft head door',false)"),(width,'closed doors')
  wait_for(f"table.version>{state['version']}")
  def shot(name):
   if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/cabin-'+name+str(width)+'.png')
  shot('saloon')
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
  tap('nextCabin')
  wait_for("sees('V-berth')")
  assert page.input_value('#cabinView')=='V-berth'
  private()
  shot('berth')
  for name,target in [('Forward head','Forward head'),('Chart table','Chart table'),
                      ('Galley','Stove'),('Aft head','Aft head'),('Aft cabin','Aft berth')]:
   page.select_option('#cabinView',label=name)
   wait_for(f"sees('{target}')")
   if name.endswith('head'):
    other='Forward head' if name=='Aft head' else 'Aft head'
    assert not page.evaluate(f"sees('{other}',false)")
   else:private()
   shot(name.lower().replace(' ','-'))
  page.select_option('#cabinView',label='Portholes')
  wait_for("openPorts() && cabinState().alignment<.8")
  shot('portholes')
  tap('prevCabin')
  assert page.input_value('#cabinView')=='Forward head'
  tap('camera')
  wait_for('!room.visible && cabinState().hull')
  assert not page.is_visible('#cabinNav')
  tap('settings')
  tap('tabBoat')
  tap('below')
  wait_for("room.visible && cabinState().alignment>.97")
  assert page.input_value('#cabinView')=='Saloon'
  private()
  page.select_option('#cabinView',label='Back on deck')
  wait_for('!room.visible && cabinState().hull')
  assert not errors,errors
  page.close()
 b.close()
