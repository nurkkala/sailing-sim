"""Export the sailed track as GPX from the chart plotter, broken at a relocation."""
import os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(viewport={'width':1000,'height':760},accept_downloads=True)
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 el=lambda id:page.locator('#'+id)
 # Nothing to export until she has sailed somewhere.
 page.keyboard.press('m')
 el('chart').wait_for(state='visible')
 assert el('exportTrack').is_disabled()
 page.keyboard.press('Escape')
 # Motor far enough to lay down several track points.
 page.keyboard.press('1');page.keyboard.press('e')
 # Wait for way on first, so a slow machine still lays down enough of a track.
 page.wait_for_function("+document.querySelector('#speed').textContent>1.5")
 page.wait_for_timeout(22000)
 # Relocate, then sail on.
 page.keyboard.press('m')
 el('moveBoat').click()
 r=el('chart').bounding_box()
 moved=False
 for rx,ry in ((.5,.62),(.54,.5),(.46,.4),(.5,.5)):
  page.mouse.click(r['x']+r['width']*rx,r['y']+r['height']*ry)
  if el('jump').is_enabled():
   el('jump').click();moved=True;break
 assert moved
 page.wait_for_timeout(600)
 page.keyboard.press('e')
 page.wait_for_function("+document.querySelector('#speed').textContent>1.5")
 page.wait_for_timeout(22000)
 page.keyboard.press('m')
 el('chart').wait_for(state='visible')
 assert el('exportTrack').is_enabled()
 with page.expect_download() as got:
  el('exportTrack').click()
 download=got.value
 name=download.suggested_filename
 assert re.fullmatch(r'sailing-dowling-\d{4}-\d\d-\d\d\.gpx',name),name
 text=open(download.path()).read()
 assert text.startswith('<?xml version="1.0" encoding="UTF-8"?>') and 'xmlns="http://www.topografix.com/GPX/1/1"' in text
 segments=re.findall(r'<trkseg>(.*?)</trkseg>',text,re.S)
 assert len(segments)==2,len(segments)
 points=[[(float(a),float(c),t) for a,c,t in re.findall(r'lat="([-\d.]+)" lon="([-\d.]+)"><time>([^<]+)</time>',s)] for s in segments]
 # How many points depends on how fast this machine runs the simulation. Two make a segment.
 assert all(len(s)>=2 for s in points),[len(s) for s in points]
 for s in points:
  # On Dowling Lake, in time order, a few metres apart: no line across the jump.
  assert all(46.468<a<46.480 and -92.052<c<-92.038 for a,c,t in s),s[0]
  assert [t for a,c,t in s]==sorted(t for a,c,t in s)
  assert all(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ',t) for a,c,t in s)
  steps=[((s[i][0]-s[i-1][0])*111172)**2+((s[i][1]-s[i-1][1])*76600)**2 for i in range(1,len(s))]
  assert max(steps)**.5<40,max(steps)**.5
 print(name,'with',[len(s) for s in points],'points in two segments')
 # Clearing the track empties the export as well.
 el('clearTrack').click()
 assert el('exportTrack').is_disabled()
 assert not errors,errors
 b.close()
