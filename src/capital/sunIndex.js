import * as T from 'three'

// Match the depth material's winding test in local space. The two orthographic
// lights share a direction so a move of either shadow anchor can reuse the
// same index. Keep nearly edge-on faces for rasterizer rounding at grazing angles.
const cache=new WeakMap(),active=new WeakMap()
const inverse=new T.Matrix4(),ray=new T.Vector3()
const stats={bytes:0,builds:0,hits:0,blockBytes:0,blockFallbacks:0}
export function sunIndexStats(){return {...stats}}

function filterFaces(src,p,start,end,axis,dst,size){
  const {x,y,z}=axis
  for(let j=start;j<end;j+=3){
    const a=3*src[j],b=3*src[j+1],c=3*src[j+2]
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
    const r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2]
    const dot=x*(v*t-w*s)+y*(w*r-u*t)+z*(u*s-v*r)
    if(dot>.00001+.0001*(u*u+v*v+w*w+r*r+s*s+t*t))continue
    dst[size++]=src[j]
    dst[size++]=src[j+1]
    dst[size++]=src[j+2]
  }
  return size
}

function rebuild(entry,source,position,stride){
  const {index,prefix,axis}=entry
  const dst=index.array,src=source.array,p=position.array
  let size=0,block=0
  for(let start=0;start<src.length;start+=stride){
    prefix[block++]=size
    const end=Math.min(start+stride,src.length)
    size=filterFaces(src,p,start,end,axis,dst,size)
  }
  prefix[block]=size
  index.clearUpdateRanges()
  if(size)index.addUpdateRange(0,size)
  index.needsUpdate=true
  entry.sourceVersion=source.version
  entry.positionVersion=position.version
  stats.builds++
}

export function selectSunIndex(mesh,light,geometry,depth,stride){
  if(!light?.isOrthographicCamera||!depth?.isMeshDepthMaterial||
    (depth.side!==T.BackSide&&depth.side!==T.FrontSide)||depth.wireframe||
    mesh.customDepthMaterial||mesh.material.isShaderMaterial)return
  const source=geometry.index,position=geometry.attributes.position
  const {start,count}=geometry.drawRange
  if(!count||!Number.isFinite(count)||position.itemSize!==3||position.normalized||
    position.isInterleavedBufferAttribute||!(position.array instanceof Float32Array)||
    source.usage!==T.StaticDrawUsage||position.usage!==T.StaticDrawUsage)return
  let entry=cache.get(source)
  // Reused prototypes may have a different orientation at every address.
  // Avoid repeatedly rewriting an element buffer within the same light pass.
  if(entry&&entry.owner!==mesh.id)return
  inverse.copy(mesh.matrixWorld).invert()
  ray.setFromMatrixColumn(light.matrixWorld,2).transformDirection(inverse)
  if(depth.side===T.FrontSide)ray.negate()
  if(!entry){
    const index=new T.BufferAttribute(new source.array.constructor(source.count),1)
    const prefix=new Uint32Array(Math.ceil(source.count/stride)+1)
    entry={owner:mesh.id,axis:new T.Vector3(),index,prefix}
    cache.set(source,entry)
    stats.bytes+=index.array.byteLength+prefix.byteLength
  }
  if(entry.axis.distanceToSquared(ray)>1e-12||entry.sourceVersion!==source.version||
    entry.positionVersion!==position.version||entry.position!==position){
    entry.position=position
    entry.axis.copy(ray)
    rebuild(entry,source,position,stride)
  }else stats.hits++
  // Translate the visible run interval after frustum trimming. Neither the
  // colour index nor the coarse roof index is modified in place.
  const first=entry.prefix[start/stride],end=entry.prefix[Math.ceil((start+count)/stride)]
  active.set(geometry,source)
  geometry.setIndex(entry.index)
  geometry.setDrawRange(first,end-first)
}

export function restoreSunIndex(geometry){
  const source=active.get(geometry)
  if(!source)return
  geometry.setIndex(source)
  active.delete(geometry)
}

// Street batches may cover several kilometres. Reserve space only for the
// visible shadow casters and allow both orthographic lights to reuse it.
export function bindBlockSun(batch){
  if(batch.geometry.index?.count>=4500&&!batch.material.displacementMap)
    bindWardSun(batch,true)
}

// The ward batches retain immutable geometry, but the instance list changes
// at each streaming step. Key by source range and local light direction, never
// by instance number. Three supplies the camera-culled ranges to customSort.
export function bindWardSun(batch,blocks=false){
  const geometry=batch.geometry,source=geometry.index,position=geometry.attributes.position
  if(!batch.castShadow||!source||source.count<900||batch.material.side===T.DoubleSide||
    geometry.attributes.rollSlot||position.itemSize!==3||!(position.array instanceof Float32Array))return
  const matrix=new T.Matrix4(),sun=new T.Vector3(),previous=new T.Vector3()
  const bins=new Map(),chosen=[]
  let index,size=0,sourceVersion=source.version,positionVersion=position.version
  function reset(){size=0;bins.clear()}
  function collect(list){
    if(!list.length)return
    if(!index){
      let limit=Math.min(2*source.count,Math.floor(2**21/source.array.BYTES_PER_ELEMENT))
      if(blocks){
        let visible=0
        for(const item of list)visible+=item.count
        if(visible<4500)return
        limit=Math.min(limit,Math.max(16384,Math.ceil(visible*1.25)))
        stats.blockBytes+=limit*source.array.BYTES_PER_ELEMENT
      }
      index=new T.BufferAttribute(new source.array.constructor(limit),1).setUsage(T.DynamicDrawUsage)
      stats.bytes+=index.array.byteLength
    }
    const from=size
    for(let i=0;i<list.length;i++){
      const item=list[i]
      batch.getMatrixAt(item.index,matrix)
      if(matrix.determinant()<=0){reset();return}
      ray.copy(sun).transformDirection(matrix.invert())
      let bin=bins.get(item.start)
      if(!bin){bin=[];bins.set(item.start,bin)}
      let part
      for(const candidate of bin)if(candidate.axis.distanceToSquared(ray)<1e-12){part=candidate;break}
      if(!part){
        // Do not touch any draw range until the complete list fits. When it
        // doesn't, draw the unmodified batch and start fresh on the next pass.
        if(size+item.count>index.count){
          if(blocks)stats.blockFallbacks++
          reset()
          return
        }
        const start=size
        size=filterFaces(source.array,position.array,item.start,item.start+item.count,ray,index.array,size)
        part={axis:ray.clone(),start,count:size-start}
        bin.push(part)
        stats.builds++
      }else stats.hits++
      chosen[i]=part
    }
    if(size>from){
      index.clearUpdateRanges()
      index.addUpdateRange(from,size-from)
      index.needsUpdate=true
    }
    for(let i=0;i<list.length;i++){
      list[i].start=chosen[i].start
      list[i].count=chosen[i].count
    }
    geometry.setIndex(index)
  }
  const original=batch.onBeforeShadow
  batch.onBeforeShadow=function(renderer,object,camera,light,g,depth,group){
    if(!light.isOrthographicCamera||!depth.isMeshDepthMaterial||depth.wireframe||
      (depth.side!==T.BackSide&&depth.side!==T.FrontSide))
      return original.call(this,renderer,object,camera,light,g,depth,group)
    sun.setFromMatrixColumn(light.matrixWorld,2).transformDirection(inverse.copy(batch.matrixWorld).invert())
    if(depth.side===T.FrontSide)sun.negate()
    if(previous.distanceToSquared(sun)>1e-12||sourceVersion!==source.version||positionVersion!==position.version){
      reset()
      previous.copy(sun)
      sourceVersion=source.version
      positionVersion=position.version
    }
    batch.sortObjects=true
    batch.setCustomSort(collect)
    try{original.call(this,renderer,object,camera,light,g,depth,group)}
    finally{batch.sortObjects=false;batch.setCustomSort(null)}
  }
  batch.onAfterShadow=()=>geometry.setIndex(source)
}
