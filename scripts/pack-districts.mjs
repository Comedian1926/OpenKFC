// Split the existing baked archives at build time. The ordering and original
// Meshopt offsets are shared with the unmodified Node and development paths.
import {buildingPages} from '../src/loading/buildingQueue.js'
import {gunzipSync,gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'

export function packDistricts(input){
  const raw=gunzipSync(input)
  const start=8+raw.readUInt32LE(4)
  const layout=JSON.parse(raw.subarray(8,start))
  const pages=layout.pages??[...layout.low.pages,...layout.high.pages]
  const spans=new Map()
  for(const {parts} of pages){
    const first=Object.values(parts[0].attrs)[0][0][2]
    const last=parts.at(-1).index,end=last[2]+last[3]
    if(spans.has(first)&&spans.get(first)!==end)throw Error('Conflicting district offsets')
    spans.set(first,end)
  }
  // Keep the fixed outer shells on the worker's natural page boundaries.
  // Only the placement and collision metadata is required before decoding.
  if(layout.entries&&Array.isArray(layout.entries)){
    for(const {first,end} of buildingPages(layout.entries,raw.length-start).pages){
      if(spans.has(first))throw Error('Overlapping shell and district')
      spans.set(first,end)
    }
  }
  const sorted=[...spans].sort(([a],[b])=>a-b)
  const prefix=start+sorted[0][0]
  const boot=gzipSync(raw.subarray(0,prefix),{level:7})
  const header=Buffer.alloc(12+sorted.length*12)
  header.write('KFD1')
  header.writeUInt32LE(boot.length,4)
  header.writeUInt32LE(sorted.length,8)
  const chunks=[header,boot]
  let cursor=prefix
  for(const [i,[from,to]] of sorted.entries()){
    if(start+from!==cursor||from>=to||start+to>raw.length)throw Error('Non-contiguous district pages')
    const bytes=gzipSync(raw.subarray(start+from,start+to),{level:7})
    header.writeUInt32LE(from,12+i*12)
    header.writeUInt32LE(to-from,16+i*12)
    header.writeUInt32LE(bytes.length,20+i*12)
    chunks.push(bytes)
    cursor=start+to
  }
  if(cursor!==raw.length)throw Error('Unaccounted district data')
  return Buffer.concat(chunks)
}

// Emit content-addressed resources through Rollup so both offline formats
// get the same files. Do not overwrite the source archives or the dev server.
export function districtAssets(){
  return {
    name:'blade-district-pages',apply:'build',enforce:'pre',
    transform(code,id){
      if(!/\/(buildingArchive|palaceArchive|wallAssets)\.js$/.test(id))return
      return code.replace(/new URL\('([.\/\w-]+\/(?:palace|wall-pages|outer-cells)\.bin)',import\.meta\.url\)/g,(_,path)=>{
        const file=resolve(dirname(id),path)
        this.addWatchFile(file)
        const ref=this.emitFile({type:'asset',name:basename(file),source:packDistricts(readFileSync(file))})
        return 'import.meta.ROLLUP_FILE_URL_'+ref
      })
    }
  }
}
