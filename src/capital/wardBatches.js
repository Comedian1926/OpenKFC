import {mergeCourtFrames} from '../gpu/courtPatina.js'
import {bindBatchView} from './viewIndex.js'
import {bindWardSun} from './sunIndex.js'
import {compactStatic} from './staticStreams.js'
import * as T from 'three'

// The original instance lists remain the authoritative layout and fallback.
// Pack only rigid geometry. A batch has one material and one shadow policy.
// Leave foliage, cloth bindings and custom depth passes on their own paths.
export function packWards(root,candidates,{kit=false}={}){
  const groups=new Map(),sets=[]
  for(const source of candidates){
    const g=source.geometry,m=source.material
    if(!g.index||m.transparent||source.customDepthMaterial||g.attributes.windBind||g.attributes.drop)continue
    const layout=Object.entries(g.attributes).map(([name,a])=>[name,a.itemSize,a.normalized,a.array.constructor.name].join(':')).sort()
    const key=[m.uuid,source.castShadow,source.receiveShadow,source.layers.mask,...layout].join('/')
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(source)
  }
  for(const list of groups.values()){
    if(list.length<2)continue
    const first=list[0]
    const vertices=list.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
    const indices=list.reduce((n,o)=>n+o.geometry.index.count,0)
    // Sum the original capacities before trimming. This is a sizing hint,
    // never a hard limit on publication after growth or replacement.
    const capacity=kit?Math.max(1,list.reduce((n,o)=>n+o.instanceMatrix.count,0)):Infinity
    const batch=new T.BatchedMesh(Math.min(128,capacity),vertices,indices,first.material)
    batch.name='坊构合批·'+first.material.name
    batch.castShadow=first.castShadow
    batch.receiveShadow=first.receiveShadow
    batch.layers.mask=first.layers.mask
    batch.sortObjects=false
    batch.perObjectFrustumCulled=true
    // Each camera, including both shadow cameras, tests the current transforms
    // independently. Never reject the batch against an old page's bounds.
    batch.frustumCulled=false
    batch.visible=false
    const sources=list.map(mesh=>{
      root.remove(mesh)
      return {mesh,id:batch.addGeometry(mesh.geometry)}
    })
    mergeCourtFrames(batch.geometry,list)
    compactStatic(batch.geometry)
    if(!bindPlantShadows(batch,sources))bindWardSun(batch)
    bindBatchView(batch)
    root.add(batch)
    sets.push({batch,sources,capacity,last:0,allocated:0})
  }
  const matrix=new T.Matrix4(),tint=new T.Color()
  function flush(){
    for(const set of sets){
      const {batch,sources}=set
      let n=0
      for(const {mesh,id} of sources){
        if(!mesh.count)continue
        // Keep the initial white texture and shader path. Three initializes
        // added slots to white, including after resize. Once a source has
        // supplied colour, republish all subsequent tints (also back to white).
        if(!mesh.instanceColor)tint.setScalar(1)
        else if(kit)set.tinted=true
        const paint=!kit||set.tinted,first=!set.allocated
        for(let i=0;i<mesh.count;i++){
          if(n===set.allocated){
            if(n===batch.maxInstanceCount)
              batch.setInstanceCount(n<set.capacity?Math.min(set.capacity,2*n):2*n)
            batch.addInstance(id)
            set.allocated++
          }else{
            batch.setGeometryIdAt(n,id)
            if(n>=set.last)batch.setVisibleAt(n,true)
          }
          mesh.getMatrixAt(i,matrix)
          if(mesh.instanceColor)mesh.getColorAt(i,tint)
          batch.setMatrixAt(n,matrix)
          if(paint||first&&n===0)batch.setColorAt(n,tint)
          n++
        }
      }
      for(let i=n;i<set.last;i++)batch.setVisibleAt(i,false)
      batch.visible=n!==0
      set.last=n
    }
  }
  return {flush,sets}
}

// Only the double-sided leaf kits supply a second index. Both sun passes
// use the short strip, all cameras and water reflections use full geometry.
// This does not depend on internal BatchedMesh buffers or instance order.
export function bindPlantShadows(batch,sources){
  if(!batch.castShadow||!sources.some(o=>o.mesh.geometry.userData.shadowIndex))return false
  const ranges=new Map(),source=batch.geometry.index
  const data=new source.array.constructor(sources.reduce((sum,{mesh})=>{
    const g=mesh.geometry
    return sum+(g.userData.shadowIndex?.length??g.index.count)
  },0))
  let start=0
  for(const {id,mesh} of sources){
    const {indexStart,vertexStart}=batch.getGeometryRangeAt(id)
    const g=mesh.geometry,src=g.userData.shadowIndex??g.index.array
    ranges.set(indexStart,{start,count:src.length})
    for(const index of src)data[start++]=index+vertexStart
  }
  const index=new T.BufferAttribute(data,1),original=batch.onBeforeShadow
  const select=list=>{
    for(const item of list){
      const range=ranges.get(item.start)
      item.start=range.start
      item.count=range.count
    }
  }
  batch.onBeforeShadow=function(renderer,object,camera,light,g,depth,group){
    if(depth.wireframe||!depth.isMeshDepthMaterial)return original.apply(this,arguments)
    this.sortObjects=true
    this.setCustomSort(select)
    // BatchedMesh builds its per-geometry bounds lazily from the original
    // index ranges. Swap only after culling and translating the draw list.
    try{
      original.apply(this,arguments)
      g.setIndex(index)
    }
    finally{this.sortObjects=false;this.setCustomSort(null)}
  }
  batch.onAfterShadow=()=>batch.geometry.setIndex(source)
  return true
}
