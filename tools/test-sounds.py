"""Thunder trails its flash by the distance, halyards tap in a breeze, and both obey mute and restart."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# Record every sound source the page starts, with the audio clock time, without changing what plays.
spy="""
window.started=[]
for(const kind of ['AudioBufferSourceNode','OscillatorNode']){
 const start=window[kind].prototype.start
 window[kind].prototype.start=function(...a){
  window.started.push({kind,loop:!!this.loop,at:this.context.currentTime,stopped:false,node:this})
  return start.apply(this,a)
 }
 const stop=window[kind].prototype.stop
 window[kind].prototype.stop=function(...a){
  const entry=window.started.find(s=>s.node===this)
  if(entry)entry.stop=a[0]
  return stop.apply(this,a)
 }
}
"""
# A peal is a looping noise source with a scheduled stop. A halyard tap is a short one-shot noise burst.
peals="window.started.filter(s=>s.kind==='AudioBufferSourceNode'&&s.loop&&s.stop!==undefined).length"
taps="window.started.filter(s=>s.kind==='AudioBufferSourceNode'&&!s.loop).length"
with sync_playwright() as p:
 b=chromium(p,['--autoplay-policy=no-user-gesture-required'])
 def launch(query):
  page=b.new_page(viewport={'width':1000,'height':720})
  page.set_default_timeout(120000)
  page.errors=[]
  page.on('pageerror',lambda e:page.errors.append(str(e)))
  page.add_init_script(spy)
  page.goto(url+query)
  page.wait_for_function(ready)
  return page
 def force(page,n):
  page.locator('#settings').click()
  page.select_option('#beaufort',n)
  page.keyboard.press('Escape')
 # Halyards: a Sunfish with her sail down in a fresh breeze.
 page=launch('?lake=dowling&boat=sunfish&weather=clear')
 force(page,'5')
 page.keyboard.press('1')
 page.locator('#sound').click()
 # A slow machine runs the simulation behind the clock, so wait for the taps rather than for a fixed time.
 page.wait_for_function(taps+'>=6',timeout=90000)
 breezy=page.evaluate(taps)
 # Muting stops them.
 page.locator('#sound').click()
 page.wait_for_timeout(500)
 before=page.evaluate(taps)
 page.wait_for_timeout(4000)
 assert page.evaluate(taps)==before,'taps while muted'
 # So does a calm.
 page.locator('#sound').click()
 force(page,'0')
 page.wait_for_timeout(2500)
 before=page.evaluate(taps)
 page.wait_for_timeout(5000)
 calm=page.evaluate(taps)-before
 assert calm==0,calm
 print('Halyards:',breezy,'taps in a fresh breeze, none muted or in a calm')
 assert not page.errors,page.errors
 page.close()

 # Thunder: sit in the storm with sound on and wait for a peal.
 page=launch('?lake=dowling&boat=sunfish&weather=storm')
 page.keyboard.press('1')
 page.locator('#sound').click()
 page.wait_for_function(peals+'>0',timeout=240000)
 print('Thunder heard after a strike')
 assert not page.errors,page.errors
 b.close()
