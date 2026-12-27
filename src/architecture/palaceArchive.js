import {BufferAttribute,BufferGeometry,Group,Mesh} from 'three'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'
import {expand,unpack} from '../loading/archive.js'
import {residentialCells,vertex} from '../loading/residentialCells.js'
import {decodeStream,streamBytes} from '../loading/buildingStreams.js'
import {place} from '../craft.js'
import {courtOffset} from '../capital/scale.js'
import {removeStateRoof} from '../landmarks/palace.js'

// Keep collision, placement and the original gate joins independent of
// residency. No asynchronous work is needed to land on a roof or a stair.
export async function readPalace(input,low,createWorker,daqing=false){
  await codec.ready
  const data=unpack(input),view=new DataView(data.buffer,data.byteOffset,data.byteLength)
  if(view.getUint32(0)!==0x4b465031)throw Error('Invalid palace archive')
  const start=8+view.getUint32(4,true)
  const layout=JSON.parse(new TextDecoder().decode(data.subarray(8,start)))[low?'low':'high']
  if(layout.offset!==courtOffset)throw Error('Palace origin changed')
  if(daqing)removeStateRoof(layout,low)
  const {order,pages,structures,collisions}=layout
  // Budget one complete palace for a short return. The fine roof uses
  // separate Uint16 panels. The low tier has no detailed barrel courses.
  const cells=residentialCells(data,start,pages,createWorker,435,(low?56:104)*1048576,input.pages)
  const merged=new WeakSet()
  const stream=info=>{
    streamBytes(info,data.length-start)
    return decodeStream(data,start,info)
  }
  function original(part,materials){
    const g=new BufferGeometry()
    for(const [key,[info,type,size]] of Object.entries(part.attrs))
      g.setAttribute(key,vertex(stream(info),type,size,part.count))
    part.relocate?.(g.attributes.position)
    g.setIndex(new BufferAttribute(stream(part.index),1))
    if(part.farIndex)g.userData.farIndex=Array.from(stream(part.farIndex))
    if(part.shadowIndex)g.userData.shadowIndex=stream(part.shadowIndex)
    return new Mesh(g,materials[part.slot])
  }
  function restore({root,materials,structures:lots,obstacle,market,pave}){
    const prepared=new Group(),draws=[]
    cells.attach(prepared,materials)
    let cursor=0
    for(const page of pages)for(const p of page.parts){
      const mesh=prepared.children[cursor++]
      if(p.coverage)mesh.userData.roofCoverage=p.coverage
      merged.add(mesh)
      draws[p.ref]=mesh
    }
    for(const entry of order){
      if(entry.pave){pave();continue}
      if(entry.lamp){place(root,market.lantern(0),...entry.lamp);continue}
      const frame=new Group()
      frame.matrix.fromArray(entry.matrix)
      frame.matrixAutoUpdate=false
      root.add(frame)
      for(const part of entry.items)frame.add(part.ref==null?original(part,materials):draws[part.ref])
    }
    for(const args of collisions)obstacle(...args)
    lots.push(...structures)
  }
  return {cells,merged,restore}
}

export async function loadPalace(low,createWorker,landmarks){
  if(!codec.supported)return
  try{
    const response=await fetch(new URL('./palace.bin',import.meta.url))
    if(!response.ok)throw Error('HTTP '+response.status)
    const [data,models]=await Promise.all([expand(response),landmarks])
    return await readPalace(data,low,createWorker,!!models?.status('daqing'))
  }catch(error){
    console.warn('宫城预建读取失败，使用本地建模',error.message)
  }
}
