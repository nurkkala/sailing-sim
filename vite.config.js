import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {packageIndex} from './tools/package-index.mjs'

// Use the checkout actually being built, including when Actions tests an older release.
function revision(){
 if(!existsSync('.git'))return ''
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
 try{
  return git('rev-parse','HEAD')+(git('status','--porcelain')?'+':'')
 }catch{return ''}
}

// `--mode offline` keeps every lake in one script for the standalone page.
export default ({mode})=>({
  base:'./',
  define:{__BUILD_REVISION__:JSON.stringify(revision())},
  plugins:mode==='offline'?[]:[packageIndex()],
  build:{chunkSizeWarningLimit:650,rolldownOptions:mode==='offline'?{output:{codeSplitting:false}}:{}}
})
