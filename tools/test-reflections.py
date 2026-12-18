"""Check the rendered mirror independently from the direct view of a passing vessel."""
import os
from playwright.sync_api import sync_playwright
from browser import chromium

dev=os.environ.get('DEV_URL','http://127.0.0.1:5173/')
with sync_playwright() as p:
 b=chromium(p)
 page=b.new_page(viewport={'width':390,'height':520},has_touch=True,device_scale_factor=1.5)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if 'Shader Error' in m.text else None)
 page.add_init_script("localStorage.setItem('sailing-sim:v1:settings',JSON.stringify({graphics:'balanced',lesson:true}))")
 page.goto(dev+'?lake=harriet&boat=sloop&weather=clear')
 page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')")
 page.evaluate("""async()=>{
  const {scene,cam,sea}=await import('/src/world/world.js')
  const {drawTraffic}=await import('/src/world/traffic.js')
  let renderer,mirrors=0,ship
  scene.onBeforeRender=(r,s,c)=>{
   renderer=r
   if(c!==cam)mirrors++
   if(ship)ship.visible=c!==cam
  }
  window.framesFor=async level=>{
   const select=document.querySelector('#graphics')
   select.value=level
   select.dispatchEvent(new Event('change'))
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   await frame()
   const start=await frame(),before=mirrors,frames=12
   let end
   for(let i=0;i<frames;i++)end=await frame()
   return [(end-start)/frames,mirrors-before]
  }
  window.compare=([night,lift])=>{
   // Stop simulation draws so only the mirror changes between samples.
   document.getElementById('settings').click()
   const gl=renderer.getContext()
   function pixels(){
    renderer.render(scene,cam)
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const bytes=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    return bytes
   }
   const diff=(a,b)=>a.reduce((n,v,i)=>n+(Math.abs(v-b[i])>3),0)
   const eye=cam.position,dir=cam.getWorldDirection(eye.clone())
   const x=eye.x+dir.x*27-dir.z*5,z=eye.z+dir.z*27+dir.x*5
   drawTraffic([],x,z,0)
   cam.position.y+=lift
   const base=pixels()
   const trees=[]
   scene.traverse(o=>{if(o.userData.forest&&o.visible)trees.push(o)})
   // Suppress the trees only during the mirror pass.
   const draw=scene.onBeforeRender
   scene.onBeforeRender=(r,s,c)=>{
    draw(r,s,c)
    for(const o of trees)o.visible=c===cam
   }
   const bare=pixels()
   scene.onBeforeRender=draw
   for(const o of trees)o.visible=true
   drawTraffic([{id:'test',x,z,sail:false,course:90}],x,z,0,night,eye)
   ship=scene.children.at(-1)
   const reflected=pixels()
   const old=sea.material.uniforms.time.value
   sea.material.uniforms.time.value+=2
   const waves=pixels()
   sea.material.uniforms.time.value=old
   ship.position.y=-60
   const clipped=pixels()
   cam.position.y-=lift
   ship=null
   drawTraffic([],x,z,0)
   document.getElementById('close').click()
   return [diff(base,reflected),diff(reflected,waves),diff(base,clipped),diff(base,bare)]
  }
 }""")
 for level,expected in [('low',4),('balanced',12)]:
  ms,passes=page.evaluate('level=>framesFor(level)',level)
  print(level,round(ms,2),'ms/frame',passes,'mirror passes',flush=True)
  assert passes==expected
 for night,lift in [(False,0),(False,2),(True,0)]:
  if night:
   page.eval_on_selector('#dateTime',"""e=>{e.value='2026-07-18T23:00';e.dispatchEvent(new Event('change'))}""")
   page.wait_for_selector('body.night')
   page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
  ship,waves,clipped,shore=page.evaluate('args=>compare(args)',[night,lift])
  print('night',night,'lift',lift,'changed channels',ship,waves,clipped,shore,flush=True)
  assert ship>50 and waves>500 and clipped==0 and shore>50
 assert not errors,errors
 b.close()
