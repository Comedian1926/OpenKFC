import {readBuildings} from '../architecture/buildingArchive.js'
import {expand} from '../loading/archive.js'
import {finishCityStreams} from './staticStreams.js'
import {nearPool} from '../loading/nearPool.js'

function source(area){
  return area==='row'?new URL('./row-blender.bin',import.meta.url):
    new URL(`./ward-blender/${area}.bin`,import.meta.url)
}

// Keep one instance slot per authored material. Day/night lighting, the
// WebGPU material converter and the winter flower switch see those slots
// at city construction time, even if the player arrives much later.
export function streetDetails(createWorker,low){
  const pool=nearPool({concurrency:1,spares:1})
  const districts=new Map(),dynamic=new WeakSet()
  let changed=false

  function register(area,key,x,z,art,parts,front){
    let district=districts.get(area)
    if(!district){
      district={lots:[],art}
      districts.set(area,district)
      district.job=pool.track(
        (signal,commit)=>load(area,district,signal,commit),
        ()=>release(district),
        error=>console.warn('保留街区中景 '+area,error.message))
    }
    // Match by source geometry, not by array position. The flowering
    // branch follows the shared interior and is absent in winter.
    const meshes=new Map(front.near.map(([mesh])=>[mesh.geometry,mesh]))
    const slots=parts.map(({geometry,material,userData})=>{
      const mesh=meshes.get(geometry)
      if(!mesh)throw Error('Missing street slot '+key)
      dynamic.add(mesh)
      return {mesh,base:geometry,material,bloom:!!userData.bloom}
    })
    const variants=[front,front.winter].filter(Boolean).map(view=>{
      const near=view.near
      view.near=view.mid
      return {view,near}
    })
    district.lots.push({key,x,z,slots,variants})
  }

  async function load(area,district,signal,commit){
    const response=await fetch(source(area),{signal})
    if(!response.ok)throw Error('HTTP '+response.status)
    const data=await expand(response)
    if(signal.aborted)return
    // One worker page per street so lookup order (by house plan) need
    // not match the file. Close the decoder even on a cancelled turn.
    const archive=await readBuildings(data,createWorker,undefined,Infinity)
    const cancel=()=>archive.close?.()
    const prepared=[]
    let bytes=0
    try{
      if(signal.aborted)return
      signal.addEventListener('abort',cancel)
      await archive.checkpoint?.()
      if(archive.size!==district.lots.length)throw Error('Incomplete street '+area)
      for(const {key,slots} of district.lots){
        if(signal.aborted)return
        const model=archive.get(key,district.art)
        if(model?.children.length!==slots.length)throw Error('Invalid house '+key)
        finishCityStreams(model)
        for(const [i,slot] of slots.entries()){
          const {geometry:g,material,userData}=model.children[i]
          const n=g.attributes.position?.count
          if(material!==slot.material||!!userData.bloom!==slot.bloom||!n||
             !g.index?.count||g.index.count%3||!Object.entries(slot.base.attributes).every(
               ([name,a])=>g.attributes[name]?.count===n&&g.attributes[name].itemSize===a.itemSize))
            throw Error('Incompatible street mesh '+key)
          const indices=g.index.array
          for(let j=0;j<indices.length;j++)if(indices[j]>=n)throw Error('Invalid index '+key)
          delete g.userData.farIndex
          for(const a of [g.index,...Object.values(g.attributes)]){
            // Release the worker page, including unused mid/crest runs
            // and the original float streams replaced by finishCityStreams.
            if(a.array.byteLength!==a.array.buffer.byteLength)a.array=a.array.slice()
            bytes+=a.array.byteLength
          }
          prepared.push([slot.mesh,g])
        }
        // Yield between houses, including on the main-thread fallback.
        await new Promise(resolve=>setTimeout(resolve,0))
      }
      if(!commit(bytes))return
      for(const [mesh,g] of prepared)mesh.geometry=g
      for(const lot of district.lots)for(const {view,near} of lot.variants)view.near=near
      changed=true
    }finally{
      signal.removeEventListener('abort',cancel)
      cancel()
    }
  }

  function release(district){
    for(const {slots,variants} of district.lots){
      for(const {view} of variants)view.near=view.mid
      for(const {mesh,base} of slots){
        mesh.dispose()
        mesh.geometry.dispose()
        mesh.geometry=base
        mesh.boundingBox=mesh.boundingSphere=null
      }
    }
    changed=true
  }

  return {
    register,dynamic,
    update(p,zoom){
      // The tightest near threshold is measured from parcel centres.
      // Allow extra lead for setbacks, a turn in place and zoom changes.
      const reach=(low?42:57)*Math.min(1.6,zoom)
      for(const {lots,job} of districts.values()){
        let d2=Infinity
        for(const lot of lots)d2=Math.min(d2,(lot.x-p.x)**2+(lot.z-p.z)**2)
        job.update(Math.sqrt(d2+Math.max(0,p.y-12)**2)/reach)
      }
      pool.update()
      const dirty=changed
      changed=false
      return dirty
    },
    ready:()=>Promise.all([...districts.values()].map(d=>d.job.ready())),
    stats:pool.stats,
    dispose:pool.dispose
  }
}
