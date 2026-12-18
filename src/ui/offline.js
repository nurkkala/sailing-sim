// Publish the cache pointer only after every file is available. A failed
// update leaves the previous playable version intact.
export function offlineLakes(waters){
 const $=id=>document.getElementById(id)
 const panel=$('offlineLakes'),list=$('lakeList'),notice=$('packageNote')
 if(!import.meta.env.PROD||window.sailingAssets||!window.isSecureContext||!('serviceWorker' in navigator)||!('caches' in window))return
 const base=new URL('./',location.href).href,prefix='sailing-sim:offline:'+base
 async function available(){
  if(navigator.onLine)return
  try{
   const directory=await caches.open(prefix)
   const keys=await directory.keys()
   if(navigator.onLine)return
   for(const option of $('water').options)option.disabled=!keys.some(k=>k.url===base+'saved/'+option.value)
  }catch{for(const option of $('water').options)option.disabled=true}
  $('launch').disabled=$('water').selectedOptions[0]?.disabled
 }
 addEventListener('online',()=>{
  for(const option of $('water').options)option.disabled=false
  $('launch').disabled=false
 })
 addEventListener('offline',available)
 $('water').addEventListener('change',available)
 $('settings').addEventListener('click',available)
 available()
 let busy=false
 panel.hidden=false
 panel.ontoggle=()=>{if(panel.open&&!busy)refresh()}
 async function refresh(){
  busy=true
  list.replaceChildren()
  notice.textContent='Checking downloads…'
  try{
   const directory=await caches.open(prefix)
   const response=await fetch('lake-packages.json',{cache:'no-cache'})
   if(!response.ok)throw Error()
   const index=await response.json()
   for(const [id,{name}] of Object.entries(waters)){
    const key=base+'saved/'+id
    const record=await directory.match(key)
    const saved=record&&await record.json()
    const pkg=index[id],row=document.createElement('div'),label=document.createElement('span')
    row.append(label)
    const size=(pkg.bytes/1e6).toFixed(1)+' MB'
    const stale=saved&&saved.version!==pkg.version
    label.textContent=name+' · '+size
    const state=document.createElement('small')
    state.textContent=stale?'Update available':saved?'Downloaded':''
    label.append(state)
    function button(title,action){
     const b=document.createElement('button')
     b.textContent=title
     b.setAttribute('aria-label',title+' '+name)
     b.onclick=async()=>{
      if(busy)return
      busy=true
      for(const el of list.querySelectorAll('button'))el.disabled=true
      try{
       await action()
       await available()
       await refresh()
      }catch{
       notice.textContent='Could not finish. Check your connection and free space, then retry.'
       for(const el of list.querySelectorAll('button'))el.disabled=false
      }finally{busy=false}
     }
     row.append(b)
    }
    button(saved?'Update':'Download',async()=>{
     notice.textContent='Downloading '+name+'…'
     await navigator.serviceWorker.register('./offline-worker.js',{scope:'./'})
     await navigator.serviceWorker.ready
     const next=prefix+':'+id+':'+crypto.randomUUID()
     try{
      const cache=await caches.open(next)
      await cache.addAll([...pkg.files,'lake-packages.json'].map(file=>new Request(new URL(file,base),{cache:'no-store'})))
      // A deployment during download can pair a new shell with old chunks.
      const html=await (await cache.match(new URL('index.html',base))).text()
      const cached=await (await cache.match(new URL('lake-packages.json',base))).json()
      if(cached[id].version!==pkg.version||!pkg.files.filter(f=>f.startsWith('assets/index-')).every(f=>html.includes(f)))throw Error('Build changed')
      await directory.put(key,Response.json({name:next,version:pkg.version}))
     }catch(error){
      await caches.delete(next)
      throw error
     }
     if(saved)await caches.delete(saved.name)
    })
    if(saved)button('Remove',async()=>{
     await directory.delete(key)
     await caches.delete(saved.name)
    })
    row.dataset.lake=id
    list.append(row)
   }
   notice.textContent='Each lake includes the app and textures. Live weather and AIS require a connection.'
  }catch{
   notice.textContent='Downloads unavailable. Reconnect and reopen this list.'
  }finally{busy=false}
 }
}
