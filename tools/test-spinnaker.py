"""Touch controls, retained trim and hoist, animated flying cloth and four attached yarns."""
import os
from browser import chromium
from playwright.sync_api import sync_playwright
dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=chromium(p)
 for boat,lake in [('cutter','apostles'),('sloop','dowling'),('sunfish','dowling'),('hobie','harriet')]:
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true}))")
  page.add_init_script('''window.flaps=[]
  const set=AudioParam.prototype.setTargetAtTime
  AudioParam.prototype.setTargetAtTime=function(v,t,d){
   if(d===.018)flaps.push(v)
   return set.call(this,v,t,d)
  }''')
  page.goto(dev+'?lake='+lake+'&boat='+boat+'&weather=clear&warp=3')
  tap=lambda id:page.tap('#'+id)
  ready=lambda:page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  def settings():
   tap('settings')
   tap('tabSail')
  ready()
  settings()
  if boat in ['sunfish','hobie']:
   assert page.is_hidden('#kiteRig')
   page.close()
   continue
  page.check('#kiteUp')
  tap('tabWeather')
  page.eval_on_selector('#direction',"(e,value)=>{e.value=value;e.dispatchEvent(new Event('input'))}",66 if boat=='cutter' else 29)
  tap('tabSail')
  page.eval_on_selector('#kiteTrim',"e=>{e.value=61;e.dispatchEvent(new Event('input'))}")
  tap('close')
  page.reload()
  ready()
  page.evaluate("""async()=>{const {boat}=await import('/src/boats/yacht.js');window.kite=boat.getObjectByName('Asymmetric spinnaker')}""")
  page.wait_for_function("kite.visible&&kite.children[0].geometry.attributes.position.getY(1044)>4.9")
  assert page.evaluate("kite.children.filter(o=>o.visible&&o.name.includes('telltale')).length")==4
  if boat=='cutter':
   page.mouse.move(45,368)
   page.mouse.down()
   page.mouse.move(284,368,steps=6)
   page.mouse.up()
   page.wait_for_timeout(200)
  if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/spin-'+boat+'.png')
  settings()
  assert page.is_checked('#kiteUp') and page.input_value('#kiteTrim')=='61'
  # Douse ordinary sails and force the kite to collapse. Its flutter alone should drive the flap envelope.
  tap('tabWeather')
  page.eval_on_selector('#direction',"(e,value)=>{e.value=value;e.dispatchEvent(new Event('input'))}",271 if boat=='cutter' else 244)
  tap('close')
  for key in ('123' if boat=='cutter' else '12'):page.keyboard.press(key)
  tap('sound')
  page.wait_for_timeout(1100)
  page.wait_for_function("flaps.at(-1)>.01")
  tap('sound')
  page.evaluate("flaps.length=0")
  page.wait_for_timeout(200)
  assert page.evaluate("flaps.length")==0
  tap('sound')
  settings()
  page.uncheck('#kiteUp')
  tap('close')
  page.wait_for_function('!kite.visible')
  page.wait_for_function('flaps.at(-1)===0')
  assert not errors,errors
  page.close()
 b.close()
