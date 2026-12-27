import {BufferAttribute,BufferGeometry,Group,Mesh} from 'three'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'
import {residentialCells} from '../loading/residentialCells.js'
import {blocks,residentialPlans} from '../capital/wards.js'
import {buildingQueue,buildingPages} from '../loading/buildingQueue.js'
import {streamBytes,decodeStream,inflatePage} from '../loading/buildingStreams.js'
import {expand,unpack} from '../loading/archive.js'

export async function readBuildings(input,createWorker,stats={hits:0,pages:0,bytes:0,failures:0},pageBytes){
  await codec.ready
  const data=unpack(input)
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength)
  const version=view.getUint32(0)
  if(version!==0x4b464232&&version!==0x4b464233)throw Error('Invalid building archive')
  const start=8+view.getUint32(4,true)
  const layout=JSON.parse(new TextDecoder().decode(data.subarray(8,start)))
  const entries=new Map(version===0x4b464233?layout.entries:layout)
  let cells,lots
  if(version===0x4b464233){
    lots=blocks()
    if(JSON.stringify(layout.plans)!==JSON.stringify(residentialPlans(lots)))
      throw Error('Residential plots changed')
    cells=residentialCells(data,start,layout.pages,createWorker,270,0,input.pages)
    stats.cells=cells.stats
    stats.deferredOnly=0
  }
  let queue,packed,lastPage,lastSource
  if(data.length===start&&input.pages?.has(0)){
    const available=cells?Math.min(...layout.pages.map(p=>Object.values(p.parts[0].attrs)[0][0][2])):
      Math.max(...Array.from(input.pages,([offset,page])=>offset+page.length))
    packed=buildingPages(entries,available)
    for(const page of packed.pages){
      page.chunk=input.pages.get(page.first)
      if(page.chunk?.length!==page.end-page.first)throw Error('Invalid shell page')
    }
  }
  if(createWorker){
    try{queue=buildingQueue(data,start,entries,createWorker,stats,pageBytes,packed)}
    catch{stats.failures++}
  }
  return {
    cells,lots,
    close:queue?.close,
    checkpoint:queue?.checkpoint,
    size:entries.size,
    get(key,materials){
      const entry=entries.get(key)
      if(!entry)return
      const [name,items,inscriptions]=entry
      for(const [args,expected] of inscriptions){
        const uv=materials.label(...args)
        // A new label elsewhere may move these UVs. Regenerate this shop
        // using the live atlas instead of displaying another shop's plaque.
        if(uv.some((v,i)=>v!==expected[i]))return
      }
      if(!items.length&&cells)stats.deferredOnly++
      const decoded=items.length?queue?.take(key):null
      function stream(info){
        if(decoded?.has(info))return decoded.get(info)
        if(packed){
          const page=packed.pages[packed.lookup.get(key)]
          if(page!==lastPage){
            lastSource=inflatePage(page.chunk.bytes,page.chunk.length)
            lastPage=page
          }
          return decodeStream(lastSource,-page.first,info)
        }
        streamBytes(info,data.length-start)
        return decodeStream(data,start,info)
      }
      const group=new Group()
      group.name=name
      for(const {attrs,indices,slot,userData,castShadow} of items){
        if(!materials[slot])throw Error('Missing building material '+slot)
        const geo=new BufferGeometry()
        for(const [attr,info] of Object.entries(attrs))
          geo.setAttribute(attr,new BufferAttribute(stream(info),info[0]))
        geo.setIndex(new BufferAttribute(stream(indices.index),1))
        if(indices.shadowIndex)geo.userData.shadowIndex=stream(indices.shadowIndex)
        if(indices.farIndex)geo.userData.farIndex=new BufferAttribute(stream(indices.farIndex),1)
        const mesh=new Mesh(geo,materials[slot])
        mesh.name=mesh.material.name
        mesh.userData={...userData}
        mesh.castShadow=castShadow
        mesh.receiveShadow=true
        group.add(mesh)
      }
      return group
    }
  }
}

async function load(url,createWorker,stats,pageBytes){
  if(!codec.supported)return null
  try{
    const response=await fetch(url)
    if(!response.ok)throw Error('HTTP '+response.status)
    return await readBuildings(await expand(response),createWorker,stats,pageBytes)
  }catch(error){
    console.warn('预建建筑读取失败，使用本地建模',error.message)
    return null
  }
}

// Load the second bundle alongside construction of the first. Release each
// compressed backing store when the corresponding district has been placed.
export function buildingPacks(createWorker){
  const stats={hits:0,pages:0,bytes:0,failures:0}
  const core=load(new URL('./core-shells.bin',import.meta.url),createWorker,stats)
  const outer=load(new URL('./outer-cells.bin',import.meta.url),createWorker,stats)
  // The shop kits are consumed together. Two pages fit the queue's
  // lookahead, so the checkpoint waits for the last kit before assembly.
  stats.frontages={hits:0,pages:0,bytes:0,failures:0}
  const frontages=()=>load(new URL('./frontage-kits.bin',import.meta.url),createWorker,stats.frontages,24*1024*1024)
  return {core,outer,stats,frontages}
}
