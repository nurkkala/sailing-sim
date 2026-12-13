// Build once, serve the build on port 3000 and run every tools/test-*.mjs and tools/test-*.py.
// `npm test -- sunfish pages` runs only the tests whose names contain one of the words.
import {spawn} from 'node:child_process'
import {mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build,createServer,preview} from 'vite'

const root=dirname(dirname(fileURLToPath(import.meta.url)))
process.chdir(root)
const only=process.argv.slice(2)
// A long test that takes its sections as arguments runs as several entries, so workers can share it.
const parts={'test-persistence.py':[['apostles'],['harriet'],['wind','speed','corrupt','unavailable']]}
const tests=readdirSync('tools').filter(f=>/^test-.*\.(mjs|py)$/.test(f)&&(!only.length||only.some(w=>f.includes(w)))).sort()
 .flatMap(f=>(parts[f]||[[]]).map(args=>[f,...args]))
// JOBS workers run tests side by side. The browser tests draw in software, so allow a core or so for each.
const jobs=Math.max(1,Number(process.env.JOBS)||1)
const limit=(Number(process.env.TEST_TIMEOUT)||900)*1000
const run=([file,...args],env)=>new Promise(done=>{
 const child=spawn(file.endsWith('.py')?'python3':process.execPath,[join('tools',file),...args],{env,stdio:['ignore','pipe','pipe']})
 let out=''
 for(const s of [child.stdout,child.stderr])s.on('data',d=>out+=d)
 const timer=setTimeout(()=>{out+=`\nTimed out after ${limit/1000} s`;child.kill('SIGKILL')},limit)
 child.on('error',e=>{out+=e;clearTimeout(timer);done([false,out])})
 child.on('close',code=>{clearTimeout(timer);done([code===0,out])})
})

const out=mkdtempSync(join(tmpdir(),'sailing-sim-'))
const servers=[]
let failed=[]
try{
 await build({logLevel:'error',build:{outDir:out,emptyOutDir:true}})
 servers.push(await preview({logLevel:'warn',build:{outDir:out},preview:{host:'127.0.0.1',port:3000,strictPort:true}}))
 // test-pinch.py reads module variables, which only the unbundled source exposes.
 const dev=await createServer({logLevel:'warn',server:{host:'127.0.0.1',port:0}})
 servers.push(await dev.listen())
 // CI installs only Chromium, so test-waypoints.py uses it unless ENGINE says otherwise.
 const env={ENGINE:'chromium',...process.env,DEV_URL:`http://127.0.0.1:${dev.httpServer.address().port}/`}
 const queue=[...tests]
 const worker=async()=>{
  for(let test;test=queue.shift();){
   const start=Date.now(),name=test.join(' ')
   const [ok,text]=await run(test,env)
   console.log(`${ok?'PASS':'FAIL'} tools/${name} (${((Date.now()-start)/1000).toFixed(1)} s)`)
   if(!ok||process.env.VERBOSE)console.log(text.trimEnd().replace(/^/gm,'  '))
   if(!ok)failed.push(name)
  }
 }
 await Promise.all(Array.from({length:jobs},worker))
}finally{
 for(const s of servers)await s.close()
 rmSync(out,{recursive:true,force:true})
}
console.log(failed.length?`${failed.length} of ${tests.length} tests failed: ${failed.join(', ')}`:`All ${tests.length} tests passed`)
process.exit(failed.length?1:0)
