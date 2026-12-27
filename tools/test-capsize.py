"""Sustained beam reach, no propulsion while capsized and righting in place."""
import json,os,sys
from playwright.sync_api import sync_playwright
from browser import chromium
url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
with sync_playwright() as p:
 b=chromium(p)
 for boat in ['sunfish','sloop']:
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  key='sailing-sim:v1:sail:dowling:'+boat
  record={'x':0,'z':100,'a':0,'speed':4,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[32,24,22],
   'waypoints':[[0,-220,1]],'leg':[0,100],'track':[0,1000],'fix':None,'direction':90,'strength':32}
  page.add_init_script("""if(!sessionStorage.seeded){
   sessionStorage.seeded=1
   localStorage.setItem(%s,%s)
   localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({lesson:true,auto:true}))
  }"""%(json.dumps(key),json.dumps(json.dumps(record))))
  page.goto(url+'?lake=dowling&boat='+boat+'&weather=clear&warp=4')
  page.wait_for_selector('#navLeg')
  page.click('#settings')
  page.click('#tabSail')
  assert not page.is_checked('#capsize')
  page.check('#capsize')
  page.click('#close')
  page.wait_for_selector('#rightBoat',timeout=15000)
  get=lambda:page.evaluate('key=>JSON.parse(localStorage.getItem(key))',key)
  stopped=get()
  assert stopped['speed']==0 and stopped['capsized'] in [-1,1]
  page.reload()
  page.wait_for_selector('#rightBoat')
  page.wait_for_function("parseInt(document.querySelector('#heel').textContent)>80")
  assert page.is_disabled('#motor')
  page.keyboard.press('q')
  assert page.is_hidden('#engine') and 'Right the boat' in page.inner_text('#motorHint')
  page.keyboard.down('d')
  page.wait_for_timeout(350)
  page.keyboard.up('d')
  assert float(page.inner_text('#speed'))==0
  page.tap('#rightBoat')
  upright=get()
  assert not upright['capsized'] and not page.is_checked('#auto')
  assert upright['trims'][0]==87 and (boat=='sunfish' or upright['trims'][1]==76)
  for k in ['x','z','a','waypoints']:assert upright[k]==stopped[k],k
  assert upright['waypoints']==record['waypoints']
  assert not errors,errors
  page.close()
 b.close()
