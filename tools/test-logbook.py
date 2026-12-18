"""Captain's log: totals for the sail in progress, entries for finished sails, pauses and relocations left out, deletion and reloads."""
import json,os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
key='sailing-sim:v1:sail:dowling:sunfish'
with sync_playwright() as p:
 b=chromium(p)
 context=b.new_context(viewport={'width':1000,'height':800})
 # A sail already ten minutes and 1400 m old, so the test need not sail that long.
 record={'x':0,'z':100,'a':0,'speed':0,'simTime':600,'epoch':1784386800000,'locationId':0,'trims':[38,27,22],'waypoints':[],'track':[0,1000],'fix':None,
  'raised':[False,False,False],'motor':True,'throttle':1,'totals':{'seconds':580,'metres':1400,'windSum':580*9,'topSpeed':4.4,'topWind':13,'started':1784386800000}}
 context.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem(%s,%s)}"%(json.dumps(key),json.dumps(json.dumps(record))))
 page=context.new_page()
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 el=lambda id:page.locator('#'+id)
 click=lambda id:page.evaluate("id=>document.getElementById(id).click()",id)
 def log():
  click('pause');click('openLog')
  el('journal').wait_for(state='visible')
  return el('journalSail').text_content()
 # The second sail: a minute and a half and 160 m when seeded, plus the moment it ran before being logged.
 short_entry=lambda text:re.search(r'· 2 min · (1[6-9]\d m|0\.1\d NM) ·',text.replace('2026','2026 · '))
 def figures(text):
  h=re.match(r'(?:(\d+) h )?(\d+) min · ([\d.]+) (NM|m)',text)
  assert h,text
  return int(h.group(1) or 0)*60+int(h.group(2)),float(h.group(3))*(1852 if h.group(4)=='NM' else 1)
 page.goto(url+'?lake=dowling&boat=sunfish&weather=clear')
 page.wait_for_function(ready)
 page.wait_for_function("+document.querySelector('#speed').textContent>3")
 page.wait_for_timeout(6000)
 first=log()
 minutes,metres=figures(first)
 assert minutes==10 and 1400<metres<1480,first
 assert 'avg' in first and 'Fair weather' in first and el('journalClose').is_enabled()
 assert el('journalList').locator('li').count()==0
 print('This sail:',first)
 # Paused with the log open: nothing accrues.
 page.wait_for_timeout(5000)
 click('journalDone');again=log()
 assert abs(figures(again)[1]-metres)<19,(first,again)
 click('journalDone')
 # Moving the boat across the lake adds no distance.
 page.keyboard.press('m')
 click('moveBoat')
 r=el('chart').bounding_box()
 for rx,ry in ((.5,.62),(.46,.4),(.54,.5)):
  page.mouse.click(r['x']+r['width']*rx,r['y']+r['height']*ry)
  if el('jump').is_enabled():break
 click('jump')
 page.wait_for_timeout(1500)
 moved=figures(log())[1]
 assert moved-metres<40,(metres,moved)
 # Restarting ends the sail and writes the entry.
 click('journalDone')
 click('pause');page.locator('#break .reset').click()
 page.wait_for_timeout(500)
 assert log()=='Not under way yet.' or figures(el('journalSail').text_content())[1]<30
 rows=el('journalList').locator('li')
 assert rows.count()==1
 entry=rows.first.text_content()
 assert entry.startswith('Dowling Lake · Sunfish · Jul 18, 2026') and re.search(r'10 min · 0\.7\d NM · avg [\d.]+ kn · top [\d.]+ kn · Fair weather, wind \d+ kn, peak \d+',entry),entry
 print('Logged:',entry.replace('Delete',''))
 # A second entry by hand, once the new sail is worth one.
 assert el('journalClose').is_disabled()
 click('journalDone')
 page.keyboard.press('1');page.keyboard.press('e')
 page.wait_for_timeout(1000)
 # Carry the totals forward through a saved sail rather than motoring for a minute.
 page.evaluate("""k=>{sessionStorage.removeItem('seeded')}""",key)
 short=dict(record,totals={'seconds':90,'metres':160,'windSum':90*7,'topSpeed':4,'topWind':9,'started':1784390400000})
 page.evaluate("([k,v])=>{window.addEventListener('pagehide',()=>localStorage.setItem(k,v));}",[key,json.dumps(short)])
 context.add_init_script("if(!sessionStorage.again){sessionStorage.again=1;localStorage.setItem(%s,%s)}"%(json.dumps(key),json.dumps(json.dumps(short))))
 page.reload()
 page.wait_for_function(ready)
 # The first entry survived the reload.
 log()
 assert el('journalList').locator('li').count()==1 and el('journalClose').is_enabled(),(el('journalList').locator('li').count(),el('journalSail').text_content())
 click('journalClose')
 page.wait_for_function("document.querySelectorAll('#journalList li').length===2")
 assert el('journalList').locator('li').first.text_content().startswith('Dowling Lake · Sunfish') and short_entry(el('journalList').locator('li').first.text_content())
 assert el('journalClose').is_disabled()
 # Delete the older one only.
 el('journalList').locator('li').nth(1).locator('button').click()
 page.wait_for_function("document.querySelectorAll('#journalList li').length===1")
 assert short_entry(el('journalList').locator('li').first.text_content())
 click('journalDone')
 page.reload()
 page.wait_for_function(ready)
 log()
 assert el('journalList').locator('li').count()==1 and short_entry(el('journalList').locator('li').first.text_content())
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/journal.png')
 # Damaged storage is ignored.
 page.evaluate("localStorage.setItem('sailing-sim:v1:log','{oops')")
 page.reload()
 page.wait_for_function(ready)
 log()
 assert el('journalList').locator('li').count()==0
 assert not errors,errors
 # Settings must archive a qualifying trip before clearing its slot.
 click('journalDone')
 page.evaluate("k=>sessionStorage.removeItem('again')",key)
 page.reload();page.wait_for_function(ready)
 click('settings')
 with page.expect_navigation():click('launch')
 page.wait_for_function(ready)
 saved=page.evaluate("JSON.parse(localStorage.getItem('sailing-sim:v1:log'))")
 assert len(saved)==1 and saved[0]['metres']>=160 and saved[0]['boat']=='Sunfish',saved
 assert not errors,errors
 print('Logbook passed')
 b.close()
