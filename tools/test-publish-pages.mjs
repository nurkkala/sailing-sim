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
 for(const dir of ['tools','preview','docs'])mkdirSync(join(cwd,dir))
 copyFileSync(resolve('tools/pages-tree.sh'),join(cwd,'tools/pages-tree.sh'))
 git('commit','--allow-empty','-m','production')
 const old=git('rev-parse','HEAD')
 git('branch','production')
 git('commit','--allow-empty','-m','candidate')
 const candidate=git('rev-parse','HEAD')
 git('branch','preview')
 git('commit','--allow-empty','-m','next')
 const next=git('rev-parse','HEAD')
 write('index.html','live')
 write('preview/index.html','candidate')
 git('add','index.html','preview')
 const base=git('commit-tree',git('write-tree'),'-m','Publish preview from '+candidate)
 git('branch','gh-pages',base)
 git('push','origin','--all')
 write('docs/index.html','next')
 write('gh','#!/bin/sh\nif [ "$2" = "--method" ]; then exit 1; fi\nif [ -n "$BEFORE" ]; then echo "$BEFORE built"; exit 0; fi\necho "$(git rev-parse origin/gh-pages) ${STATE:-built}"\n')
 execFileSync('chmod',['+x','gh'],options)
 const publish=(changes={})=>execFileSync('bash',[resolve('tools/publish-pages.sh')],{...options,env:{
  ...process.env,PATH:cwd+':'+process.env.PATH,GITHUB_SHA:next,GITHUB_REF:'refs/heads/main',
  GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_ACTOR:'owner',GITHUB_REPOSITORY_OWNER:'owner',
  GITHUB_TRIGGERING_ACTOR:'owner',GITHUB_RUN_ATTEMPT:'1',GITHUB_REPOSITORY:'test/local',
  DESTINATION:'production',VERSION:'v1.1.0',APPROVED_SHA:candidate,...changes
 }})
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
 publish({DESTINATION:'preview'})
 assert.equal(remote('preview'),next)
 assert.equal(git('show','origin/gh-pages:index.html'),'candidate')
 assert.equal(git('show','origin/gh-pages:preview/index.html'),'next')
 assert.throws(()=>publish({APPROVED_SHA:next}))
 publish({APPROVED_SHA:next,VERSION:'v1.2.0'})
 assert.equal(remote('production'),next)
}finally{rmSync(cwd,{recursive:true,force:true})}
