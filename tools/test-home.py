"""Relaunch the manifest URL after quitting with a non-default sail."""
import os,tempfile
from playwright.sync_api import sync_playwright
from browser import chromium

url=os.environ.get('BASE_URL','http://127.0.0.1:3000/')
with tempfile.TemporaryDirectory() as profile,sync_playwright() as p:
 def launch(query='',installed=True):
  context=chromium(p,profile=profile)
  page=context.pages[0]
  page.set_viewport_size({'width':390,'height':844})
  if installed:page.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
  page.goto(url+query)
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  if page.is_visible('#lessonLater'):page.click('#lessonLater')
  print(page.inner_text('#lakeTitle'),page.inner_text('#vesselTitle'),flush=True)
  return context,page
 context,page=launch('?lake=dowling&boat=sunfish')
 page.click('#map')
 r=page.locator('#chart').bounding_box()
 page.mouse.click(r['x']+r['width']*.5,r['y']+r['height']*.5)
 assert page.text_content('#routeCount')=='1 waypoint'
 page.wait_for_function("JSON.parse(localStorage.getItem('sailing-sim:v1:sail:dowling:sunfish'))?.waypoints.length===1")
 context.close()
 context,page=launch()
 assert page.text_content('#lakeTitle')=='Dowling Lake' and page.text_content('#vesselTitle')=='Sunfish'
 page.click('#map')
 assert page.text_content('#routeCount')=='1 waypoint'
 context.close()
 context,page=launch('?lake=harriet')
 assert page.text_content('#lakeTitle')=='Lake Harriet'
 context.close()
 context,page=launch(installed=False)
 assert page.text_content('#lakeTitle')=='Apostle Islands'
 context.close()
