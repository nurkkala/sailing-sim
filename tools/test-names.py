"""Every control has a name a screen reader can announce, on each boat."""
import os,sys
from playwright.sync_api import sync_playwright
from browser import chromium

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
ready="document.querySelector('#pressure').textContent.includes('inHg')"
# The accessible name as a browser works it out, near enough: aria-label, labelledby, a wrapping or matching label, text, then title.
unnamed="""()=>{
 const name=e=>{
  if(e.getAttribute('aria-label')?.trim())return e.getAttribute('aria-label')
  const by=e.getAttribute('aria-labelledby');if(by&&by.split(' ').some(id=>document.getElementById(id)?.textContent.trim()))return 'labelled'
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)){
   const label=e.closest('label')||(e.id&&document.querySelector('label[for="'+e.id+'"]'))
   if(label){const copy=label.cloneNode(true);copy.querySelectorAll('select,input,output').forEach(x=>x.remove());if(copy.textContent.trim())return copy.textContent}
  }else if(e.textContent.trim())return e.textContent
  return e.getAttribute('title')?.trim()||''
 }
 return [...document.querySelectorAll('button,[role=button],[role=slider],input,select,a[href],[tabindex="0"]')].filter(e=>!name(e)).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className?'.'+String(e.className).split(' ')[0]:'')+' '+e.outerHTML.slice(0,90))
}"""
with sync_playwright() as p:
 b=chromium(p)
 for lake,boat in (('apostles','cutter'),('dowling','sunfish'),('harriet','sloop'),('dowling','hobie')):
  page=b.new_page(viewport={'width':1000,'height':720})
  page.set_default_timeout(90000)
  page.goto(url+'?lake=%s&boat=%s&weather=clear'%(lake,boat))
  page.wait_for_function(ready)
  # Open the panels that build controls as they go, so those are checked too.
  page.evaluate("document.getElementById('motor').click()")
  page.evaluate("document.getElementById('wxToggle').click()")
  page.wait_for_timeout(500)
  missing=page.evaluate(unnamed)
  assert not missing,(boat,missing)
  # The canvases that carry information say what they are.
  for canvas in ('scene','tape','mini','chart','scopeMap','polar'):
   assert page.evaluate("id=>{const c=document.getElementById(id);return !!(c.getAttribute('aria-label')||c.getAttribute('aria-describedby')||c.getAttribute('aria-hidden')||c.closest('[aria-label],[title]'))}",canvas),canvas
  page.close()
 b.close()
print('Every control is named')
