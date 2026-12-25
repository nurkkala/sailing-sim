// Build once, serve the build on port 3000 and run every tools/test-*.mjs and tools/test-*.py.
// `npm test -- sunfish pages` runs only the tests whose names contain one of the words.
import {spawn} from 'node:child_process'
import {mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build,createServer,preview} from 'vite'
import {runTests,workerCount} from './workers.mjs'

const root=dirname(dirname(fileURLToPath(import.meta.url)))
process.chdir(root)
const only=process.argv.slice(2)
// A long test that takes its sections as arguments runs as several entries, so workers can share it.
const parts={'test-persistence.py':[['apostles'],['harriet'],['wind','speed'],['corrupt','unavailable']]}
// KIND=unit runs only the logic tests, which need no browser or server and finish in a second or two. KIND=browser runs the rest.
const kind=process.env.KIND||'all',smoke=kind==='smoke'
// The smoke job serves the exact downloaded Pages artifact. Missing checks must fail.
if(smoke&&(only.length||process.env.SHARD))throw Error('Preview smoke checks cannot be filtered or sharded')
let tests=smoke?['install','pages','sailing','settings'].map(name=>['test-'+name+'.py']):
 readdirSync('tools').filter(f=>/^test-.*\.(mjs|py)$/.test(f)&&(!only.length||only.some(w=>f.includes(w)))&&(kind==='all'||(kind==='unit')===f.endsWith('.mjs'))).sort()
 .flatMap(f=>(parts[f]||[[]]).map(args=>[f,...args]))
// SHARD=2/6 runs the second of six roughly equal shares, so several machines can split the suite.
// Rough seconds on a hosted runner for the slow ones. Anything else counts as half a minute.
const cost={
 'test-ashore.py':60,'test-deck.py':95,'test-portage.py':70,
 'test-access.py':160,
 'test-adventures.py':70,
 'test-bayfield.py':41,
 'test-close-approach.py':104,
 'test-depths.py':38,
 'test-dowling.py':53,
 'test-edit-route.py':26,
 'test-first-sail.py':198,
 'test-fleet.py':64,
 'test-graphics.py':77,
 'test-harriet.py':30,
 'test-hobie.py':32,
 'test-install.py':0,
 'test-landscape.py':129,
 'test-logbook.py':57,
 'test-mooring.py':75,
 'test-motor.py':72,
 'test-names.py':30,
 'test-nav-lights.py':98,
 'test-night.py':45,
 'test-pages.py':8,
 'test-persistence.py apostles':188,
 'test-persistence.py corrupt unavailable':151,
 'test-persistence.py harriet':286,
 'test-persistence.py wind speed':110,
 'test-pinch.py':41,
 'test-polar.py':19,
 'test-raindrops.py':80,
 'test-reef.py':93,
 'test-sailing.py':22,
 'test-saved-routes.py':25,
 'test-settings.py':28,
 'test-shelter.py':77,
 'test-shoal-alarm.py':87,
 'test-sounds.py':74,
 'test-track-error.py':117,
 'test-units.py':45,
 'test-waypoints.py':26,
 'test-weather.py':29,
}
const [share,shares]=(process.env.SHARD||'1/1').split('/').map(Number)
if(shares>1){
 const bins=Array.from({length:shares},()=>({load:0,tests:[]}))
 const weigh=t=>t[0].endsWith('.mjs')?1:cost[t.join(' ')]||30
 for(const t of [...tests].sort((a,b)=>weigh(b)-weigh(a))){
  const bin=bins.reduce((least,b)=>b.load<least.load?b:least)
  bin.tests.push(t);bin.load+=weigh(t)
 }
 tests=bins[share-1].tests.sort()
}
const jobs=workerCount(process.env,process.platform)
const limit=(Number(process.env.TEST_TIMEOUT)||900)*1000
const run=([file,...args],env)=>new Promise(done=>{
 const child=spawn(file.endsWith('.py')?'python3':process.execPath,[join('tools',file),...args],{env,stdio:['ignore','pipe','pipe']})
 let out=''
 for(const s of [child.stdout,child.stderr])s.on('data',d=>out+=d)
 const timer=setTimeout(()=>{out+=`\nTimed out after ${limit/1000} s`;child.kill('SIGKILL')},limit)
 child.on('error',e=>{out+=e;clearTimeout(timer);done([false,out])})
 child.on('close',code=>{clearTimeout(timer);done([code===0,out])})
})

const out=smoke?join(root,'docs'):mkdtempSync(join(tmpdir(),'sailing-sim-'))
const servers=[]
let failed=[]
try{
 // CI installs only Chromium, so test-waypoints.py uses it unless ENGINE says otherwise.
 const env={ENGINE:'chromium',...process.env,PAGES_BUILD:out}
 // Logic tests alone need neither a build nor a server.
 if(tests.some(t=>t[0].endsWith('.py'))){
  if(!smoke)await build({logLevel:'error',build:{outDir:out,emptyOutDir:true}})
  servers.push(await preview({logLevel:'warn',build:{outDir:out},preview:{host:'127.0.0.1',port:3000,strictPort:true}}))
  // Some tests read module variables, which only the unbundled source exposes.
  if(!smoke){
   const dev=await createServer({logLevel:'warn',server:{host:'127.0.0.1',port:0}})
   servers.push(await dev.listen())
   env.DEV_URL=`http://127.0.0.1:${dev.httpServer.address().port}/`
  }
 }
 if(jobs>1)console.log(`Running up to ${jobs} tests at a time`)
 await runTests(tests,jobs,async test=>{
  const start=Date.now(),name=test.join(' ')
  const [ok,text]=await run(test,env)
  console.log(`${ok?'PASS':'FAIL'} tools/${name} (${((Date.now()-start)/1000).toFixed(1)} s)`)
  if(!ok||process.env.VERBOSE)console.log(text.trimEnd().replace(/^/gm,'  '))
  if(!ok)failed.push(name)
 })
}finally{
 for(const s of servers)await s.close()
 if(!smoke)rmSync(out,{recursive:true,force:true})
}
console.log(failed.length?`${failed.length} of ${tests.length} tests failed: ${failed.join(', ')}`:`All ${tests.length} tests passed`)
process.exit(failed.length?1:0)
