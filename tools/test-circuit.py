import os,json
from browser import chromium
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page()
 page.goto(os.environ['DEV_URL']+'?lake=apostles&boat=cutter')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 results=page.evaluate("""async()=>{
  const {circuit,gates}=await import('/src/sim/circuit.js')
  const {sound}=await import('/src/places/sounder.js')
  const {gap,inBounds,onLand}=await import('/src/places/geography.js')
  const results=[]
  for(const [i,[name,x,z]] of circuit.entries()){
   const [,u,v]=circuit[i+1]||circuit[i]
   const {left,right}=gates[i]
   for(let k=0;k<=32;k++){
    const a=left[0]+k*(right[0]-left[0])/32,b=left[1]+k*(right[1]-left[1])/32
    if(!inBounds(a,b)||onLand(a,b)||gap(a,b)<50||!(sound(a,b)>1.37))throw Error(name+' gate '+k+' depth '+sound(a,b))
   }
   const count=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/25))
   let min=1000,missing=0
   for(let j=0;j<=count;j++){
    const a=x+(u-x)*j/count,b=z+(v-z)*j/count
    const depth=sound(a,b)
    if(!inBounds(a,b)||gap(a,b)<50)throw Error(name)
    if(depth==null)missing++
    else min=Math.min(min,depth)
   }
   results.push([name,sound(x,z),min,missing])
  }
  return results
 }""")
 for name,depth,minimum,missing in results:assert minimum>1.37 and not missing,(name,minimum,missing)
 # Cross the start and finish in the live simulator. The middle legs are exercised in the logic test.
 points=page.evaluate("""async()=>{const {gates}=await import('/src/sim/circuit.js');return [gates[0],gates.at(-1)]}""")
 page.close()
 key='sailing-sim:v1:sail:apostles:cutter'
 for final,gate in enumerate(points):
  page=b.new_page()
  x,z=gate['x'],gate['z']+35
  record={'x':x,'z':z,'a':0,'speed':5,'simTime':30,'epoch':1784386800000,'locationId':7,'trims':[38,27,22],
   'waypoints':[],'track':[x*10,z*10],'fix':None,'raised':[False,False,False],'motor':True,'throttle':1}
  if final:record['circuit']={'next':20,'seconds':54000,'metres':160000,'jumps':1}
  page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem(%s,%s)}"%(json.dumps(key),json.dumps(json.dumps(record))))
  page.goto(os.environ['DEV_URL']+'?lake=apostles&boat=cutter&weather=clear&warp=3')
  page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
  if not final:
   page.click('#map')
   page.click('#circuit summary')
   assert page.locator('#gateList li').count()==21
   page.click('#circuitToggle')
   page.click('#close')
  text='Finished' if final else 'Basswood west'
  page.wait_for_function("s=>document.querySelector('#navLeg').textContent.includes(s)",arg=text)
  page.reload()
  page.wait_for_function("s=>document.querySelector('#navLeg').textContent.includes(s)",arg=text)
  if final:
   result=page.inner_text('#navLeg')
   assert all(token in result for token in ['21/21','15 h','NM','1 jump']),result
  page.close()
 b.close()
