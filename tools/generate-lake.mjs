import {readFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {generate} from './lake-mesh.mjs'

const options=Object.fromEntries(['id','at','launch','draft'].map(k=>[k,{type:'string'}]))
const {values:{id,at,launch,draft},positionals}=parseArgs({options,allowPositionals:true})
function point(value){
 if(value===undefined)return
 const pair=value.split(',')
 if(pair.length!==2||pair.some(v=>!v.trim()))throw Error('Use longitude,latitude')
 return pair.map(Number)
}
try{
 if(positionals.length!==1)throw Error('Usage: node tools/generate-lake.mjs outline.geojson --at=lon,lat OR --id=name [--launch=lon,lat] [--draft=metres]')
 const result=generate(JSON.parse(readFileSync(positionals[0],'utf8')),{id,at:point(at),launch:point(launch),draft:draft===undefined?undefined:Number(draft)})
 if(!result.terrainSamples)console.error('No terrain samples. Using schematic banks.')
 if(!result.launch.verified)console.error('No sounding at launch. Candidate only, no playable start exported.')
 console.log(JSON.stringify(result))
}catch(e){
 console.error(e.message)
 process.exitCode=1
}
