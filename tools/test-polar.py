"""Target speed beside the speed readout and the polar panel, on a phone."""
import os,re,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(**p.devices['iPhone 13'])
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 el=lambda id:page.locator('#'+id)
 text=lambda id:el(id).text_content()
 page.goto(url+'?lake=apostles&boat=cutter&weather=clear')
 page.wait_for_function(ready)
 target=lambda:float(re.fullmatch(r' / ([\d.]+)',text('speedTarget')).group(1))
 # Under sail a target shows beside the speed, and a settled boat makes close to it.
 page.wait_for_function("/^ \\/ [\\d.]+$/.test(document.querySelector('#speedTarget').textContent)")
 page.locator('#auto').evaluate("box=>{box.checked=true}")
 page.wait_for_function("(()=>{const t=parseFloat(document.querySelector('#speedTarget').textContent.slice(3)),s=+document.querySelector('#speed').textContent;return t>3&&Math.abs(s-t)<.5})()",timeout=120000)
 full=target()
 print('Cutter under full sail: making',text('speed'),'target',full)
 # The label still fits its box.
 assert page.evaluate("(()=>{const s=document.querySelector('#log');return s.scrollWidth<=s.clientWidth+1})()")
 # Dousing the jib and staysail lowers the target. Bare poles and the motor hide it.
 page.keyboard.press('2');page.keyboard.press('3')
 page.wait_for_function("parseFloat(document.querySelector('#speedTarget').textContent.slice(3))<%s"%(full-.5))
 reduced=target()
 page.keyboard.press('1')
 page.wait_for_function("document.querySelector('#speedTarget').textContent===''")
 page.keyboard.press('1');page.keyboard.press('2');page.keyboard.press('3')
 page.wait_for_function("document.querySelector('#speedTarget').textContent!==''")
 page.keyboard.press('e')
 page.wait_for_function("document.querySelector('#speedTarget').textContent===''")
 # The polar panel under power says there is no target.
 el('log').tap()
 el('polar').wait_for(state='visible')
 assert 'Under power' in text('polarNow'),text('polarNow')
 page.evaluate("document.querySelector('#polarDone').click()")
 page.evaluate("document.querySelector('#motor').click()")
 page.wait_for_function("document.querySelector('#speedTarget').textContent!==''")
 page.wait_for_timeout(1500)
 # Under sail it draws the curve and names the best angles.
 el('log').tap()
 el('polar').wait_for(state='visible')
 assert re.search(r'Wind \d+° off the bow · Target [\d.]+ kn · Making [\d.]+ kn',text('polarNow')),text('polarNow')
 best=re.search(r'Best upwind (\d+)° · ([\d.]+) kn made good to windward\. Best downwind (\d+)° · ([\d.]+) kn',text('polarBest'))
 assert best and 38<=int(best.group(1))<=62 and int(best.group(3))>=140,text('polarBest')
 # Something was drawn: the curve colour is on the canvas, and the canvas fits the phone.
 drawn=page.evaluate("""()=>{const c=document.querySelector('#polar'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0
  for(let i=0;i<d.length;i+=4)if(d[i]<160&&d[i+1]>200&&d[i+2]>200&&d[i+3]>200)n++;return n}""")
 assert drawn>400,drawn
 box=el('polar').bounding_box();assert box['x']>=0 and box['x']+box['width']<=390
 assert 'Island Packet 38' in text('polarName') and 'kn wind' in text('polarName')
 if os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/polar.png')
 print('Reduced sail target',reduced,'·',text('polarBest'))
 assert not errors,errors
 b.close()
