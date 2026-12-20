import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,mkdirSync,rmSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

// Real Git pushes to a disposable bare remote. Only the Pages build API is fake.
const cwd=mkdtempSync(join(tmpdir(),'promotion-'))
const options={cwd,encoding:'utf8',stdio:'pipe'}
const git=(...args)=>execFileSync('git',args,options).trim()
const write=(path,data)=>writeFileSync(join(cwd,path),data)
const remote=ref=>git('rev-parse','origin/'+ref)
try{
 git('init','-q','-b','main')
 git('config','user.email','test@example.org')
 git('config','user.name','Test')
 git('init','-q','--bare','remote.git')
 git('remote','add','origin',join(cwd,'remote.git'))
 for(const dir of ['tools','preview','docs','.github/workflows'])mkdirSync(join(cwd,dir),{recursive:true})
 for(const name of ['pages-tree.sh','preview-source.sh'])copyFileSync(resolve('tools',name),join(cwd,'tools',name))
 git('commit','--allow-empty','-m','production')
 const old=git('rev-parse','HEAD')
 git('branch','production')
 git('commit','--allow-empty','-m','candidate')
 const candidate=git('rev-parse','HEAD')
 git('branch','preview')
 const workflow='.github/workflows/test.yml'
 write(workflow,'name: tested\n')
 git('add',workflow)
 git('commit','-m','next')
 const next=git('rev-parse','HEAD')
 git('read-tree','--empty')
 write('index.html','live')
 write('preview/index.html','candidate')
 git('add','index.html','preview')
 const base=git('commit-tree',git('write-tree'),'-m','Publish preview from '+candidate)
 git('read-tree','HEAD')
 git('branch','gh-pages',base)
 git('push','origin','--all')
 write('docs/index.html','next')
 write('gh','#!/bin/sh\nif [ "$2" = "--method" ]; then exit 1; fi\nif [ -n "$BEFORE" ]; then echo "$BEFORE built"; exit 0; fi\necho "$(git rev-parse origin/gh-pages) ${STATE:-built}"\n')
 execFileSync('chmod',['+x','gh'],options)
 const env={
  ...process.env,PATH:cwd+':'+process.env.PATH,GITHUB_SHA:next,GITHUB_REF:'refs/heads/main',
  GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_ACTOR:'owner',GITHUB_REPOSITORY_OWNER:'owner',
  GITHUB_TRIGGERING_ACTOR:'owner',GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_ID:'42',GITHUB_REPOSITORY:'test/local',
  DESTINATION:'production',VERSION:'v1.1.0',APPROVED_SHA:candidate
 }
 const publish=(changes={})=>execFileSync('bash',[resolve('tools/publish-pages.sh')],{...options,env:{...env,...changes}})
 for(const input of [{GITHUB_ACTOR:'other'},{GITHUB_RUN_ATTEMPT:'2'},{APPROVED_SHA:next},{VERSION:'bad'},{STATE:'errored'},{GITHUB_REF:'refs/heads/preview'}])
  assert.throws(()=>publish(input))
 assert.equal(remote('gh-pages'),base)
 // Simulate a successful Pages push followed by a failed build request.
 assert.throws(()=>publish({BEFORE:base}),/Command failed/)
 const pending=remote('gh-pages')
 assert.notEqual(pending,base)
 assert.equal(remote('production'),old)
 assert.throws(()=>publish({DESTINATION:'preview'}),/Finish the previous promotion/)
 publish()
 assert.equal(remote('gh-pages'),pending)
 assert.equal(remote('production'),candidate)
 assert.equal(git('rev-parse','v1.1.0^{}'),candidate)
 assert.equal(git('show','origin/gh-pages:index.html'),'candidate')
 assert.equal(git('show','origin/gh-pages:preview/index.html'),'candidate')
 // A preview starts on main, then main changes its workflow while the tests run.
 git('clone','--no-local','--depth=1','-b','main','remote.git','runner')
 const pin=(action,changes={})=>execFileSync('bash',[resolve('tools/preview-source.sh'),action],
  {...options,cwd:join(cwd,'runner'),env:{...env,...changes}})
 const ref='refs/heads/pages-source/42'
 const pinned=()=>git('ls-remote','origin',ref).split('\t')[0]
 const preview={DESTINATION:'preview'}
 assert.throws(()=>pin('pin',{GITHUB_RUN_ID:'bad'}))
 assert.throws(()=>pin('pin',{GITHUB_SHA:candidate}))
 pin('pin')
 assert.equal(pinned(),next)
 pin('unpin') // Failed tests, no publication.
 assert.equal(pinned(),'')
 git('push','origin',candidate+':'+ref)
 assert.throws(()=>publish(preview),/Unexpected commit/)
 assert.throws(()=>pin('unpin'),/Unexpected commit/)
 assert.equal(pinned(),candidate)
 assert.equal(remote('gh-pages'),pending)
 git('push','origin',':'+ref)
 // Model GitHub denying a workflow update unless another branch has the same file.
 write('remote.git/hooks/pre-receive',`#!/bin/sh
while read old new ref; do
 case "$ref" in
  refs/heads/pages-source/43) echo 'Workflow permission denied' >&2; exit 1 ;;
  refs/heads/preview)
   blob=$(git rev-parse "$new:.github/workflows/test.yml") || exit 1
   for branch in refs/heads/main refs/heads/pages-source/42; do
    [ "$(git rev-parse "$branch:.github/workflows/test.yml" 2>/dev/null)" = "$blob" ] && exit 0
   done
   echo 'Workflow permission denied' >&2
   exit 1 ;;
 esac
done
`)
 execFileSync('chmod',['+x','remote.git/hooks/pre-receive'],options)
 pin('pin')
 pin('pin')
 write(workflow,'name: later\n')
 git('commit','-m','different workflow','--',workflow)
 git('push','origin','main')
 git('switch','--detach',next)
 assert.throws(()=>publish({...preview,GITHUB_RUN_ID:'43'}),/Workflow permission denied/)
 assert.equal(remote('gh-pages'),pending)
 assert.equal(remote('preview'),candidate)
 assert.throws(()=>publish({...preview,BEFORE:pending}),/Command failed/)
 const partial=remote('gh-pages')
 assert.notEqual(partial,pending)
 pin('unpin')
 assert.equal(pinned(),next)
 publish({...preview,GITHUB_RUN_ATTEMPT:'2'})
 assert.equal(remote('gh-pages'),partial)
 assert.equal(remote('preview'),next)
 pin('unpin')
 pin('unpin')
 assert.equal(pinned(),'')
 assert.equal(git('show','origin/gh-pages:index.html'),'candidate')
 assert.equal(git('show','origin/gh-pages:preview/index.html'),'next')
 assert.throws(()=>publish({APPROVED_SHA:next}))
 publish({APPROVED_SHA:next,VERSION:'v1.2.0'})
 assert.equal(remote('production'),next)
}finally{rmSync(cwd,{recursive:true,force:true})}
