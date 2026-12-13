"""Export a named route as GPX and import it back on each lake, with faulty files and points flagged before anything changes."""
import json,math,os,re,sys,tempfile
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
folder=tempfile.mkdtemp()
def write(name,text):
 path=os.path.join(folder,name)
 open(path,'w').write(text)
 return path
with sync_playwright() as p:
 b=chromium(p)
 for lake,boat in (('dowling','sunfish'),('harriet','sloop'),('apostles','cutter')):
  context=b.new_context(viewport={'width':1000,'height':800},accept_downloads=True)
  page=context.new_page()
  page.set_default_timeout(90000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('dialog',lambda d:d.accept('Evening <loop> & back'))
  el=lambda id:page.locator('#'+id)
  key='sailing-sim:v1:sail:%s:%s'%(lake,boat)
  def saved(count=3):
   # Wait for the save to land rather than for a fixed time.
   page.wait_for_function("JSON.parse(localStorage.getItem(%s)||'{}').waypoints?.length===%d"%(json.dumps(key),count))
   return json.loads(page.evaluate("localStorage.getItem(%s)"%json.dumps(key)))['waypoints']
  page.goto(url+'?lake=%s&boat=%s&weather=clear'%(lake,boat))
  page.wait_for_function(ready)
  page.keyboard.press('m')
  el('chart').wait_for(state='visible')
  assert el('exportRoute').is_disabled()
  r=el('chart').bounding_box()
  for rx,ry in ((.5,.5),(.54,.62),(.44,.56),(.5,.4),(.58,.5),(.46,.66),(.4,.45),(.62,.42)):
   page.mouse.click(r['x']+r['width']*rx,r['y']+r['height']*ry)
   if el('routeCount').text_content()=='3 waypoints':break
  assert el('routeCount').text_content()=='3 waypoints',el('routeCount').text_content()
  el('sailRoute').click();page.keyboard.press('m');el('chart').wait_for(state='visible')
  original=saved()
  assert len(original)==3

  # Export: a named WGS84 route.
  with page.expect_download() as got:el('exportRoute').click()
  assert got.value.suggested_filename=='evening-loop-back.gpx',got.value.suggested_filename
  text=open(got.value.path()).read()
  assert '<rte><name>Evening &lt;loop&gt; &amp; back</name>' in text and text.count('<rtept ')==3
  exported=write(lake+'.gpx',text)

  # Import over an empty route: previewed first, nothing changes until accepted.
  el('resetRoute').click()
  assert el('routeCount').text_content()=='Tap water to add a waypoint'
  el('routeFile').set_input_files(exported)
  el('importTools').wait_for(state='visible')
  assert el('importName').text_content()=='Evening <loop> & back'
  assert '3 points · All in open water' in el('importInfo').text_content(),el('importInfo').text_content()
  assert el('routeCount').text_content()=='Tap water to add a waypoint'
  # Cancel leaves the route empty.
  el('importCancel').click()
  el('importTools').wait_for(state='hidden')
  assert el('routeCount').text_content()=='Tap water to add a waypoint'
  el('routeFile').set_input_files(exported)
  el('importConfirm').click()
  el('importTools').wait_for(state='hidden')
  assert el('routeCount').text_content()=='3 waypoints'
  back=saved()
  worst=max(math.hypot(a[0]-c[0],a[1]-c[1]) for a,c in zip(original,back))
  assert [m[2] for m in back]==[1,2,3] and worst<1,worst
  print(lake,'round trip within %.2f m'%worst)

  # A file with one point on land and one far off the chart: both flagged, only the good ones offered.
  lat,lon=re.search(r'lat="([-\d.]+)" lon="([-\d.]+)"',text).groups()
  # On Dowling the second point is ashore by the east road. On the others it is simply somewhere unusable.
  shore={'dowling':(46.47406,-92.0400),'harriet':(44.9300,-93.3200),'apostles':(46.8110,-90.8150)}[lake]
  mixed=write('mixed.gpx','<gpx><rte><name>Mixed</name><rtept lat="%s" lon="%s"/><rtept lat="%s" lon="%s"/><rtept lat="10" lon="10"/></rte></gpx>'%(lat,lon,*shore))
  el('routeFile').set_input_files(mixed)
  el('importTools').wait_for(state='visible')
  info=el('importInfo').text_content()
  assert '3 points' in info and 'off the chart' in info and 'replaces your 3 waypoints' in info,info
  if lake=='dowling':assert '1 off the chart' in info and '1 on land' in info,info
  assert el('importConfirm').text_content()=='Use 1 good' and el('routeCount').text_content()=='3 waypoints'
  if lake=='dowling' and os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/import.png')
  el('importConfirm').click()
  assert el('routeCount').text_content()=='1 waypoint'
  # Nothing usable: the route cannot be accepted.
  el('routeFile').set_input_files(write('far.gpx','<gpx><wpt lat="10" lon="10"/></gpx>'))
  el('importTools').wait_for(state='visible')
  assert el('importConfirm').is_disabled() and 'Nothing here can be sailed' in el('importInfo').text_content()
  el('importCancel').click()
  # Malformed files say why and change nothing.
  for name,content,reason in (('notes.gpx','just some text','not a GPX file'),('track.gpx','<gpx><trk><trkseg><trkpt lat="1" lon="1"/></trkseg></trk></gpx>','recorded track'),
    ('bad.gpx','<gpx><rte><rtept lat="north" lon="1"/></rte></gpx>','Point 1')):
   el('routeFile').set_input_files(write(name,content))
   page.wait_for_function("document.querySelector('#leg').textContent.includes(%s)"%json.dumps(reason))
   assert el('importTools').is_hidden() and el('routeCount').text_content()=='1 waypoint'
  assert not errors,errors
  context.close()
 b.close()
print('GPX routes passed')
