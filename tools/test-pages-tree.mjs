import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

// Exercise the workflow's tree operations without a network or a release branch.
const cwd=mkdtempSync(join(tmpdir(),'pages-'))
const run=(cmd,...args)=>execFileSync(cmd,args,{cwd,encoding:'utf8'}).trim()
const git=(...args)=>run('git',...args)
try{
 git('init','-q')
 for(const dir of ['preview','docs'])mkdirSync(join(cwd,dir))
 for(const [path,value] of [['index.html','production'],['preview/index.html','old'],['docs/index.html','new'],['docs/.nojekyll','']])writeFileSync(join(cwd,path),value)
 git('add','index.html','preview')
 const base=git('write-tree')
 git('add','--force','--','docs/')
 const build=git('write-tree','--prefix=docs/')
 for(const destination of ['preview','production']){
  const tree=run('bash',resolve('tools/pages-tree.sh'),destination,base,build)
  assert.equal(git('show',tree+':index.html'),destination==='production'?'new':'production')
  assert.equal(git('show',tree+':preview/index.html'),destination==='preview'?'new':'old')
  git('cat-file','-e',tree+':'+(destination==='preview'?'preview/':'')+'.nojekyll')
 }
}finally{rmSync(cwd,{recursive:true,force:true})}
