"""Wind drops in the lee of a shore on every chart and comes back when the wind reverses."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
lakes=json.loads(Path('data/lakes.json').read_text())
coast=json.loads(Path('data/coast.json').read_text())
def westShore(lake):
 # The westernmost point of the lake outline. Water lies just east of it.
 edge=next(area for area in lakes[lake]['land'] if area.get('surround'))['edge']
 x,z=min(edge,key=lambda p:p[0])[:2]
 return [(x+off,z) for off in (45,60,80,110)],(x+330,z)
def islandLee():
 # East of Devils Island, with open water farther east still.
 edge=next(area for area in coast['land'] if area['name']=='Devils')['edge']
 x,z=max(edge,key=lambda p:p[0])[:2]
 return [(x+off,z) for off in (120,160,220)],(x+2600,z)
cases=[('dowling','sunfish',*westShore('dowling')),('harriet','sunfish',*westShore('harriet')),('apostles','cutter',*islandLee())]
with sync_playwright() as p:
 b=chromium(p)
 def wind(lake,boat,spot,direction):
  # A saved sail puts the boat on the spot with her sails down and the wind set.
  context=b.new_context(viewport={'width':900,'height':640})
  record={'x':spot[0],'z':spot[1],'a':0,'speed':0,'simTime':30,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],'waypoints':[],
   'track':[round(spot[0]*10),round(spot[1]*10)],'fix':None,'raised':[False,False,False],'motor':False,'throttle':0,'strength':20,'direction':direction}
  context.add_init_script("localStorage.setItem(%s,%s)"%(json.dumps('sailing-sim:v1:sail:%s:%s'%(lake,boat)),json.dumps(json.dumps(record))))
  page=context.new_page()
  page.set_default_timeout(90000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  # Six times faster: the local wind settles in one second rather than six.
  page.goto(url+'?lake=%s&boat=%s&weather=clear&warp=6'%(lake,boat))
  page.wait_for_function(ready)
  resumed=page.evaluate("localStorage.getItem(%s)!==null"%json.dumps('sailing-sim:v1:sail:%s:%s'%(lake,boat)))
  page.wait_for_timeout(1500)
  samples=[]
  for i in range(8):
   samples.append(float(page.locator('#wind').inner_text()))
   page.wait_for_timeout(350)
  assert not errors,errors
  context.close()
  return resumed and sum(samples)/len(samples)
 for lake,boat,near,far in cases:
  # Take the first spot off the bank that the chart accepts as water.
  for spot in near:
   lee=wind(lake,boat,spot,270)
   if lee:break
  assert lee,'No water found in the lee on '+lake
  open_=wind(lake,boat,far,270)
  reversed_=wind(lake,boat,spot,90)
  assert open_ and reversed_
  print('%s: %.1f kn in the lee, %.1f kn in open water, %.1f kn at the same spot with the wind reversed'%(lake,lee,open_,reversed_))
  # A low island a boat length or two upwind takes less out of the wind than a wooded shore.
  assert lee<(.9 if lake=='apostles' else .8)*open_,(lake,lee,open_)
  assert reversed_>(1.1 if lake=='apostles' else 1.25)*lee,(lake,lee,reversed_)
 b.close()
