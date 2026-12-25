import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

// Exercise real local and remote refs without starting a browser or contacting GitHub.
const root=mkdtempSync(join(tmpdir(),'request-preview-'))
const cwd=join(root,'work')
const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:'pipe'}).trim()
const stub=(name,script)=>writeFileSync(join(root,name),'#!/bin/bash\nset -eu\n'+script,{mode:0o755})
const request=mode=>execFileSync('bash',[resolve('tools/request-preview.sh')],{
 cwd,encoding:'utf8',stdio:'pipe',
 env:{...process.env,PATH:root+':'+process.env.PATH,KIND:'unit',SHARD:'1/8',MODE:mode}
})
try{
 mkdirSync(cwd)
 git('init','-q','-b','main')
 git('config','user.email','test@example.org')
 git('config','user.name','Test')
 git('init','-q','--bare','../remote.git')
 git('remote','add','origin','../remote.git')
 git('commit','--allow-empty','-m','base')
 const base=git('rev-parse','HEAD')
 git('commit','--allow-empty','-m','candidate')
 const sha=git('rev-parse','HEAD')
 git('push','origin','main')
 stub('npm',`
[[ "$*" == test && -z \${KIND-} && -z \${SHARD-} ]]
echo "full tests"
case "$MODE" in
 fail) exit 1 ;;
 edit) touch new-file ;;
 move) git --git-dir=../remote.git update-ref refs/heads/main refs/heads/main^ ;;
esac`)
 stub('gh','echo "dispatch $*"')
 assert.equal(request('pass').trim(),`Testing preview ${sha} locally\nfull tests\ndispatch workflow run test.yml --ref main -f destination=preview -f tested_sha=${sha}`)
 const refused=error=>error.status!==0&&!error.stdout.includes('dispatch')
 assert.throws(()=>request('fail'),refused)
 assert.throws(()=>request('edit'),refused)
 assert.throws(()=>request('pass'),e=>refused(e)&&!e.stdout.includes('full tests'))
 rmSync(join(cwd,'new-file'))
 assert.throws(()=>request('move'),e=>refused(e)&&e.stdout.includes('full tests'))
 assert.equal(git('--git-dir=../remote.git','rev-parse','main'),base)
 assert.throws(()=>request('pass'),e=>refused(e)&&!e.stdout.includes('full tests'))
}finally{
 rmSync(root,{recursive:true,force:true})
}
