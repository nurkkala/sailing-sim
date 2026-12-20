// The live site and preview share an origin. Keep every lookup inside
// this registration's path and never cache external weather or traffic.
const base=self.registration.scope
const prefix='sailing-sim:offline:'+base
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))

async function offline(request){
 const url=new URL(request.url)
 const directory=await caches.open(prefix)
 const keys=await directory.keys()
 const page=request.mode==='navigate'
 if(page){
  const lake=url.searchParams.get('lake')||'apostles'
  const match=keys.find(key=>key.url===base+'saved/'+lake)
  // Tell the app that this is a fallback, not an explicit lake bookmark.
  if(!url.search&&keys.length){
   url.searchParams.set('lake',match?lake:keys[0].url.slice((base+'saved/').length))
   url.searchParams.set('offlineHome','1')
   return Response.redirect(url.href)
  }
  if(!match){
   if(!keys.length||url.searchParams.has('lake'))return new Response('This lake is not downloaded. Reconnect and open Settings → Boat → Offline lakes.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})
   // A home-screen launch has no lake parameter. Preserve the remaining
   // options, especially an explicit choice of real AIS traffic.
   url.searchParams.set('lake',keys[0].url.slice((base+'saved/').length))
   return Response.redirect(url.href)
  }
  keys.splice(0,keys.length,match)
 }
 for(const key of keys){
  const info=await directory.match(key)
  if(!info)continue
  const {name}=await info.json()
  const response=await caches.match(page?base+'index.html':request,{cacheName:name})
  if(response)return response
 }
 return Response.error()
}

self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET'||!r.url.startsWith(base)||r.cache==='no-store')return
 const path=new URL(r.url).pathname.slice(new URL(base).pathname.length)
 if(!/^(?:index\.html|assets\/[^/]+|icons\/[^/]+|[\w-]+\.(?:webp|jpg|webmanifest)|lake-packages\.json)?$/.test(path))return
 event.respondWith(fetch(r).catch(()=>offline(r)))
})
