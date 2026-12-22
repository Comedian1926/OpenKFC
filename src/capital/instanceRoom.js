import {DynamicDrawUsage,InstancedBufferAttribute} from 'three'

// Only batches that repack a contiguous prefix and mark instanceMatrix
// dirty before a visible frame may use the shared rigid vertex shader.
export const streamedRigid=new WeakSet()
// Native Three bindings wrap these same typed arrays in separate buffer
// attributes. Track only streams which publish a complete visible prefix.
export const instanceSources=new WeakMap()

// The old attributes may already have WebGL buffers and VAOs. Release those
// bindings before swapping storage, retaining the mesh, material and geometry.
// Called while assembling the next frame, never during a render pass.
export function reserveInstances(mesh,additional=1){
  const needed=mesh.count+additional
  const old=mesh.instanceMatrix.count
  if(needed<=old)return
  const capacity=Math.max(needed,old*2)
  function expand(attr,fill){
    const data=new attr.array.constructor(capacity*attr.itemSize)
    data.set(attr.array.subarray(0,mesh.count*attr.itemSize))
    if(fill)data.fill(1,mesh.count*attr.itemSize)
    const grown=new InstancedBufferAttribute(data,attr.itemSize).setUsage(attr.usage)
    grown.gpuType=attr.gpuType
    return grown
  }
  const matrices=expand(mesh.instanceMatrix,false)
  const colors=mesh.instanceColor&&expand(mesh.instanceColor,true)
  // Only the skyline wall owns a private per-house geometry attribute.
  const types=mesh.geometry.attributes.houseType
  if(types){
    mesh.geometry.dispose()
    mesh.geometry.setAttribute('houseType',expand(types,false))
  }
  mesh.dispose()
  mesh.instanceMatrix=matrices
  mesh.instanceColor=colors
}

// Three r185 copies range references to its instance buffers after geometry
// upload. Keep the prefix descriptor alive so a growing batch uploads its new
// tail on the first visible frame. Direct attributes consume their ranges.
export function flushInstances(mesh){
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor,mesh.geometry.attributes.houseType]){
    if(!attr)continue
    if(attr===mesh.instanceColor)attr.setUsage(DynamicDrawUsage)
    const size=mesh.count*attr.itemSize
    if(attr.updateRanges.length===1&&attr.updateRanges[0].start===0){
      attr.updateRanges[0].count=size
    }else{
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,size)
    }
    attr.needsUpdate=true
    if(streamedRigid.has(mesh)&&(attr===mesh.instanceMatrix||attr===mesh.instanceColor))
      instanceSources.set(attr.array,attr)
  }
}

// A position bucket rebuilds the whole list, including many identical
// shopfronts. Keep the last published prefix across culls and empty buckets.
// A replacement attribute always starts dirty, even with identical contents.
const published=new WeakMap()
function changed(attr,count){
  if(!attr)return false
  const size=count*attr.itemSize,src=attr.array
  let memo=published.get(attr)
  if(!memo){
    memo={array:src,copy:src.slice(0,size),size}
    published.set(attr,memo)
    return true
  }
  if(memo.array===src&&memo.size===size){
    let i=0
    while(i<size&&src[i]===memo.copy[i])i++
    if(i===size)return false
  }
  if(memo.copy.length<size)memo.copy=new src.constructor(size)
  memo.copy.set(src.subarray(0,size))
  memo.array=src
  memo.size=size
  return true
}

export function publishWard(mesh){
  const moved=changed(mesh.instanceMatrix,mesh.count)
  const painted=changed(mesh.instanceColor,mesh.count)
  if(!moved&&!painted)return false
  flushInstances(mesh)
  if(moved)mesh.computeBoundingSphere()
  return true
}

// A single placement can feed several materials, e.g. a plaster wall
// and its timber frame. Keep the original attributes for WebGL and native
// shadow nodes. Only share vertex input among rigid WebGPU proxies.
const relatives=new WeakMap()
export function linkWardParts(parts){
  if(parts.length<2)return
  const first=new Map()
  for(const [mesh,local] of parts){
    const key=local.elements.join(',')
    const owner=first.get(key)
    if(owner)relatives.set(mesh,{owner})
    else first.set(key,mesh)
  }
}

export function wardMatrices(mesh){
  const own=mesh.instanceMatrix,link=relatives.get(mesh)
  if(!link||mesh.count!==link.owner.count)return own
  const other=link.owner.instanceMatrix
  if(link.own!==own||link.other!==other||link.a!==own.version||
     link.b!==other.version||link.count!==mesh.count){
    // A future LOD may select a subset of parts. Verify the actual packed
    // order on publication, including after either side grows independently.
    link.own=own;link.other=other
    link.a=own.version;link.b=other.version;link.count=mesh.count
    let i=0
    const n=mesh.count*16
    while(i<n&&own.array[i]===other.array[i])i++
    link.match=i===n
  }
  return link.match?other:own
}
