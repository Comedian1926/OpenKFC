// Offline reference for the static terrain underneath the lamp canvas.
// Roofs, bridge buildings, stalls and other blockers are applied separately.
import {ground} from '../src/travel.js'
import {writeShelterBase} from '../src/lighting/shelterBase.js'
import {shelter} from '../src/weather.js'
import {writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export function bakeShelter(size=1024){
  const spans=[],scale=size/256,mid=size/2
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const h=Math.round(5*(ground((x+.5-mid)/scale,(z+.5-mid)/scale)+2))
    const i=spans.length
    if(i&&spans[i-1]===h)spans[i-2]++
    else spans.push(1,h)
  }
  return spans
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const size=1024,spans=bakeShelter(size)
  const bytes=JSON.stringify(spans)
  const ref=new Uint8ClampedArray(4*size*size).fill(103),decoded=ref.slice()
  const samples=[]
  for(let i=0;i<5;i++){
    const t=performance.now()
    shelter(ref,size,[])
    const sampled=performance.now()
    const ok=writeShelterBase(decoded,size,spans)
    const end=performance.now()
    assert.ok(ok)
    assert.deepEqual(decoded,ref)
    samples.push({liveMs:sampled-t,decodedMs:end-sampled})
  }
  if(process.argv[2])await writeFile(process.argv[2],bytes+'\n',{flag:'wx'})
  console.log(JSON.stringify({size,spans:spans.length/2,bytes:bytes.length,
    rgbaHash:createHash('sha256').update(decoded).digest('hex'),samples},null,2))
}
