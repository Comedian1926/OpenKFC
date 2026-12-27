// Split the existing baked archives at build time. The ordering and original
// Meshopt offsets are shared with the unmodified Node and development paths.
import {buildingPages} from '../src/loading/buildingQueue.js'
import {gunzipSync,gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'

export function packDistricts(input,splitPalace=false){
  const raw=gunzipSync(input)
  const start=8+raw.readUInt32LE(4)
  const layout=JSON.parse(raw.subarray(8,start))
  const pages=Array.isArray(layout)?[]:layout.pages??[...layout.low.pages,...layout.high.pages]
  const spans=new Map()
  for(const {parts} of pages){
    const first=Object.values(parts[0].attrs)[0][0][2]
    const last=parts.at(-1).index,end=last[2]+last[3]
    if(spans.has(first)&&spans.get(first)!==end)throw Error('Conflicting district offsets')
    spans.set(first,end)
  }
  // Keep the fixed outer shells on the worker's natural page boundaries.
  // Only the placement and collision metadata is required before decoding.
  const entries=Array.isArray(layout)?layout:layout.entries
  if(Array.isArray(entries)){
    for(const {first,end} of buildingPages(entries,raw.length-start).pages){
      if(spans.has(first))throw Error('Overlapping shell and district')
      spans.set(first,end)
    }
  }
  const sorted=[...spans].sort(([a],[b])=>a-b)
  const prefix=start+sorted[0][0]
  const boot=gzipSync(raw.subarray(0,prefix),{level:7})
  let cursor=prefix
  for(const [from,to] of sorted){
    if(start+from!==cursor||from>=to||start+to>raw.length)throw Error('Non-contiguous district pages')
    cursor=start+to
  }
  if(cursor!==raw.length)throw Error('Unaccounted district data')
  if(splitPalace){
    // The two palace layouts share fixed structures and some cell pages.
    // Classify by original offset, not page order or draw references.
    const offsets=tier=>new Set(tier.pages.map(p=>Object.values(p.parts[0].attrs)[0][0][2]))
    const low=offsets(layout.low),high=offsets(layout.high)
    const groups={common:[],low:[],high:[]}
    for(const span of sorted){
      const [key]=span
      const group=low.has(key)?high.has(key)?'common':'low':'high'
      groups[group].push(span)
    }
    return Object.fromEntries(Object.entries(groups).map(([key,spans])=>
      [key,packPages(raw,start,spans,key==='common'?boot:Buffer.alloc(0))]))
  }
  return packPages(raw,start,sorted,boot)
}

function packPages(raw,start,sorted,boot){
  if(!sorted.length)throw Error('Empty district page group')
  const header=Buffer.alloc(12+sorted.length*12)
  header.write('KFD1')
  header.writeUInt32LE(boot.length,4)
  header.writeUInt32LE(sorted.length,8)
  const chunks=[header,boot]
  for(const [i,[from,to]] of sorted.entries()){
    const bytes=gzipSync(raw.subarray(start+from,start+to),{level:7})
    header.writeUInt32LE(from,12+i*12)
    header.writeUInt32LE(to-from,16+i*12)
    header.writeUInt32LE(bytes.length,20+i*12)
    chunks.push(bytes)
  }
  return Buffer.concat(chunks)
}

// Emit content-addressed resources through Rollup so both offline formats
// get the same files. Do not overwrite the source archives or the dev server.
export function districtAssets(){
  return {
    name:'blade-district-pages',apply:'build',enforce:'pre',
    transform(code,id){
      if(!/\/(buildingArchive|palaceArchive|wallAssets)\.js$/.test(id))return
      return code.replace(/new URL\('([.\/\w-]+\/(?:palace|wall-pages|outer-cells|core-shells)\.bin)',import\.meta\.url\)/g,(_,path)=>{
        const file=resolve(dirname(id),path)
        this.addWatchFile(file)
        const emit=(name,source)=>'import.meta.ROLLUP_FILE_URL_'+this.emitFile({type:'asset',name,source})
        const input=readFileSync(file)
        if(basename(file)==='palace.bin'){
          const groups=packDistricts(input,true)
          return '({'+Object.entries(groups).map(([k,v])=>k+':'+emit('palace-'+k+'.bin',v)).join(',')+'})'
        }
        return emit(basename(file),packDistricts(input))
      })
    }
  }
}
