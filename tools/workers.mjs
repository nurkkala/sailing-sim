export function workerCount(env,platform){
 if(env.JOBS){
  const n=Number(env.JOBS)
  return Number.isSafeInteger(n)&&n>0?n:1
 }
 const mac=platform==='darwin'&&!env.CI&&!env.SHARD
 return mac&&(env.GPU??'1')==='1'&&env.KIND!=='unit'?8:1
}

export async function runTests(tests,jobs,run){
 const queue=[...tests]
 // With competing renderers the camera drag can miss every side light.
 const lights=queue.findIndex(([file])=>file==='test-nav-lights.py')
 if(jobs>1&&lights>=0)await run(queue.splice(lights,1)[0])
 const worker=async()=>{
  for(let test;test=queue.shift();)await run(test)
 }
 await Promise.all(Array.from({length:Math.min(jobs,queue.length)},worker))
}
