import {BoxGeometry,Float32BufferAttribute,Matrix4,Mesh,MeshStandardMaterial} from 'three'
import {readBuildings} from '../architecture/buildingArchive.js'
import {expand} from '../loading/archive.js'
import {nearPool} from '../loading/nearPool.js'
import {appendWard} from './instanceUpdate.js'
import {finishCityStreams} from './staticStreams.js'

// Decode into private buffers. A cancelled or incomplete page must never
// replace the currently displayed geometry.
export async function decodeWard(url,signal,createWorker,painted,slots){
  const response=await fetch(url,{signal})
  if(!response.ok)throw Error('HTTP '+response.status)
  const data=await expand(response)
  if(signal.aborted)return
  const archive=await readBuildings(data,createWorker,undefined,Infinity)
  const close=()=>archive.close?.()
  try{
    signal.addEventListener('abort',close)
    if(signal.aborted)return
    await archive.checkpoint?.()
    if(archive.size!==slots.length)throw Error('Invalid geometry count')
    const geometries=[]
    let bytes=0
    for(const {key} of slots){
      if(signal.aborted)return
      const model=archive.get(key,{painted})
      if(model?.children.length!==1)throw Error('Missing geometry '+key)
      finishCityStreams(model)
      const g=model.children[0].geometry,n=g.attributes.position?.count
      if(!n||!g.index?.count||g.index.count%3||g.index.array.some(i=>i>=n)||
        ['normal','color','uv'].some(k=>g.attributes[k]?.count!==n))throw Error('Invalid geometry '+key)
      for(const a of [g.index,...Object.values(g.attributes)]){
        if(a.array.byteLength!==a.array.buffer.byteLength)a.array=a.array.slice()
        bytes+=a.array.byteLength
      }
      geometries.push(g)
      if(geometries.length%4===0)await new Promise(resolve=>setTimeout(resolve,0))
    }
    return {geometries,bytes}
  }finally{
    signal.removeEventListener('abort',close)
    close()
  }
}

// Each source owns fresh block descriptors. Register empty instance slots
// before shader conversion and swap in a complete page only after decoding.
export function wardDetails(batch,createWorker,low,sources,label){
  const pool=nearPool({spares:0,concurrency:1})
  const painted=new MeshStandardMaterial({name:label,vertexColors:true,roughness:.91})
  const base=new BoxGeometry(.01,.01,.01)
  base.setAttribute('color',new Float32BufferAttribute(new Float32Array(base.attributes.position.count*3),3))
  let changed=false
  const pages=sources.map(({i,j,url,blocks})=>{
    const slots=[]
    for(const block of blocks){
      block.pose=new Matrix4().makeTranslation(block.x,0,block.z)
      block.meshes=[0,1].map(level=>{
        const key=block.id+'-'+level
        const model=new Mesh(base,painted)
        model.name=label+'·'+key
        model.castShadow=!!level
        const [[mesh]]=batch(model,1,!!level,false)
        slots.push({key,mesh})
        return mesh
      })
    }
    const page={i,j,blocks,loaded:false,fresh:false}
    async function load(signal,commit){
      const result=await decodeWard(url,signal,createWorker,painted,slots)
      if(!result||!commit(result.bytes))return
      slots.forEach(({mesh},i)=>{mesh.geometry=result.geometries[i]})
      page.loaded=page.fresh=changed=true
    }
    function release(){
      page.loaded=false
      changed=true
      for(const {mesh} of slots){
        mesh.dispose()
        mesh.geometry.dispose()
        mesh.geometry=base
        mesh.boundingSphere=mesh.boundingBox=null
      }
    }
    page.job=pool.track(load,release,e=>console.warn(label+'保留原貌',e.message))
    return page
  })
  const reach=low?94:138
  return {
    update(p,zoom){
      for(const page of pages){
        const dz=Math.max(page.j*144-p.z,p.z-(page.j+1)*144,0)
        const dx=Math.max(page.i*144-p.x,p.x-(page.i+1)*144,0)
        page.job.update(Math.hypot(dx,dz,Math.max(0,p.y-12))/(reach*Math.min(1.6,zoom)))
      }
      pool.update()
      const dirty=changed
      changed=false
      return dirty
    },
    stamp(p,zoom){
      let shadow=false
      for(const page of pages)if(page.loaded){
        for(const b of page.blocks){
          let nearest=Infinity
          for(const o of b.sites)nearest=Math.min(nearest,(o.x-p.x)**2+(o.z-p.z)**2)
          const distance=Math.sqrt(nearest+(p.y-3)**2),d=distance/Math.min(1.6,zoom)
          const near=d<(low?33:51)
          if(page.fresh&&near&&distance<23)shadow=true
          b.active=d<reach
          if(b.active)appendWard(b.meshes[Number(near)],b.pose)
        }
        page.fresh=false
      }
      return shadow
    },
    covers(o){
      const page=pages.find(p=>p.i===Math.floor(o.x/144)&&p.j===Math.floor(o.z/144))
      return page?.loaded&&page.blocks.some(b=>b.active&&Math.abs(b.x-o.x)<18&&Math.abs(b.z-o.z)<18)
    },
    stats:pool.stats,
    ready:()=>Promise.all(pages.map(page=>page.job.ready())),
    dispose:pool.dispose
  }
}
