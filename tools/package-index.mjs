import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'

// Include only files in this build. Size is uncompressed storage per
// package, including its independent copy of the shell and textures.
export function packageIndex(){
 return {
  name:'lake-packages',
  apply:'build',
  writeBundle({dir}){
   const groups={apostles:['coast','depth','bayfield'],harriet:['lakes','harriet'],dowling:['lakes','dowling'],portage:['portage']}
   const shared=['index.html','manifest.webmanifest','THIRD_PARTY_NOTICES.txt']
   const chunks={}
   for(const file of readdirSync(dir))if(/\.(webp|jpg)$/.test(file))shared.push(file)
   for(const file of readdirSync(join(dir,'icons')))shared.push('icons/'+file)
   for(const file of readdirSync(join(dir,'assets'))){
    const key=Object.values(groups).flat().find(name=>file.startsWith(name+'-')&&file.endsWith('.js'))
    if(key)chunks[key]='assets/'+file
    else shared.push('assets/'+file)
   }
   const index={}
   for(const [id,keys] of Object.entries(groups)){
    const files=[...shared,...keys.map(k=>chunks[k])].sort()
    if(files.includes(undefined))throw Error('Missing chart chunk for '+id)
    const hash=createHash('sha256')
    let bytes=0
    for(const file of files){
     const data=readFileSync(join(dir,file))
     bytes+=data.length
     hash.update(file).update(data)
    }
    index[id]={bytes,version:hash.digest('hex').slice(0,16),files}
   }
   writeFileSync(join(dir,'lake-packages.json'),JSON.stringify(index))
  }
 }
}
