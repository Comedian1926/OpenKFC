import {instanceSources} from '../capital/instanceRoom.js'
import {REVISION,StaticDrawUsage} from 'three/webgpu'

// r185's geometry key records item size and normalization but omits the
// component format. A float16x2 pipeline can then read a float32x2 wall
// at half its actual stride. Use the same descriptor as pipeline creation.
export function distinguishVertexLayouts(backend){
  const key=backend.getRenderCacheKey,utils=backend.attributeUtils
  if(REVISION!=='185'||!backend.isWebGPUBackend||typeof key!=='function'||
     typeof utils?.createShaderVertexBuffers!=='function'||Object.hasOwn(backend,'getRenderCacheKey'))return
  const layouts=new WeakMap()
  backend.getRenderCacheKey=function(ro){
    const base=key.call(this,ro)
    // RenderObject replaces this list on geometry or attribute replacement.
    const attributes=ro.getAttributes()
    let layout=layouts.get(attributes)
    if(!layout){
      layout=JSON.stringify(utils.createShaderVertexBuffers(ro))
      layouts.set(attributes,layout)
    }
    return base+'|'+layout
  }
}

// r185 WebGPUAttributeUtils pads normalized short3 to an 8-byte stride.
// Write the same bytes directly into its mapped buffer, retaining the CPU
// attribute and the metadata Three uses for ranged updates and disposal.
export function installVertexUpload(backend,compact=false,queued=false){
  const utils=backend.attributeUtils,flags=globalThis.GPUBufferUsage
  if(REVISION!=='185'||!backend.isWebGPUBackend||!flags||!backend.device?.createBuffer||
    !utils||utils.backend!==backend||!Object.isExtensible(utils)||
    typeof utils.createAttribute!=='function'||Object.hasOwn(utils,'createAttribute'))return null
  const original=utils.createAttribute,vertex=flags.VERTEX|flags.COPY_SRC|flags.COPY_DST
  const stats={calls:0,elements:0}
  const index=flags.INDEX|flags.COPY_SRC|flags.COPY_DST
  const narrow=compact&&flags.INDEX&&typeof utils.updateAttribute==='function'&&
    !Object.hasOwn(utils,'updateAttribute')?new WeakSet():null
  if(narrow){
    const update=utils.updateAttribute,tail=new Uint16Array(2)
    stats.indices={buffers:0,bytesSaved:0,updates:0}
    utils.updateAttribute=function(attribute){
      if(this!==utils||!narrow.has(attribute))return update.call(this,attribute)
      const {array,updateRanges}=attribute
      const {buffer}=backend.get(attribute)
      // WebGPU queue writes must be aligned to four bytes. A partial
      // update includes the neighbouring halfword from the same CPU index.
      const write=(start,count)=>{
        if(!count)return
        const lo=start-start%2,end=start+count,hi=end+end%2
        if(hi<=array.length)backend.device.queue.writeBuffer(buffer,lo*2,array,lo,hi-lo)
        else{
          const last=array.length-1
          if(last>lo)backend.device.queue.writeBuffer(buffer,lo*2,array,lo,last-lo)
          tail[0]=array[last]
          backend.device.queue.writeBuffer(buffer,last*2,tail)
        }
      }
      if(updateRanges.length){
        for(const r of updateRanges)write(r.start,r.count)
        attribute.clearUpdateRanges()
      }else write(0,array.length)
      stats.indices.updates++
    }
  }
  // Large immutable city attributes arrive in bursts as the camera turns.
  // Avoid mapping a fresh allocation in the middle of recording the pass.
  // Reuse CPU scratch for padded short3. writeBuffer snapshots its input.
  const queue=queued&&typeof backend.device.queue?.writeBuffer==='function'?backend.device.queue:null
  let scratch
  if(queue)stats.queued={buffers:0,bytes:0}
  function publish(attribute,usage,src){
    const size=src.byteLength
    const buffer=backend.device.createBuffer({label:attribute.name,size,usage,mappedAtCreation:false})
    try{queue.writeBuffer(buffer,0,src)}
    catch(error){buffer.destroy();throw error}
    stats.queued.buffers++
    stats.queued.bytes+=size
    return buffer
  }
  utils.createAttribute=function(attribute,usage){
    const {array,count}=attribute
    const large=queue&&this===utils&&attribute.isBufferAttribute&&!attribute.isInterleavedBufferAttribute&&
      !attribute.isStorageBufferAttribute&&!attribute.isStorageInstancedBufferAttribute&&
      !attribute.isInstancedBufferAttribute&&attribute.usage===StaticDrawUsage&&array?.byteLength>=16384&&
      count*attribute.itemSize===array.length
    if(large&&!(array.byteLength%4)&&(
      usage===vertex&&(array.constructor===Float32Array||
        attribute.isFloat16BufferAttribute&&attribute.itemSize===2&&array.constructor===Uint16Array)||
      usage===index&&attribute.itemSize===1&&!attribute.normalized&&
        (array.constructor===Uint32Array||narrow&&array.constructor===Uint16Array))){
      const data=backend.get(attribute)
      if(data.buffer===undefined){
        data.buffer=publish(attribute,usage,array)
        if(usage===index&&array.constructor===Uint16Array){
          narrow.add(attribute)
          stats.indices.buffers++
          stats.indices.bytesSaved+=array.byteLength
        }
      }
      return
    }
    // r185 already selects uint16 at setIndexBuffer. Avoid the temporary
    // Uint32 conversion for ordinary index buffers only. Restart remains
    // 0xffff in uint16, and Three still owns allocation and destruction.
    if(narrow&&this===utils&&usage===index&&attribute.isBufferAttribute&&
       attribute.usage===StaticDrawUsage&&attribute.itemSize===1&&array?.constructor===Uint16Array&&
       !attribute.isInterleavedBufferAttribute&&!attribute.normalized&&count>0&&count===array.length){
      if(backend.get(attribute).buffer!==undefined)return
      attribute.normalized=true
      try{original.call(this,attribute,usage)}
      finally{attribute.normalized=false}
      narrow.add(attribute)
      stats.indices.buffers++
      stats.indices.bytesSaved+=count*4-backend.get(attribute).buffer.size
      return
    }
    // r185 widens unnormalized Uint16Array data to uint32, including
    // binary16 UVs. The pipeline still reads float16x2, so V becomes zero.
    // Suppress the integer rewrite only during this synchronous byte copy.
    // Restore the flag before Three chooses the float16 vertex format.
    if(this===utils&&usage===vertex&&attribute.isFloat16BufferAttribute&&
       attribute.itemSize===2&&!attribute.normalized&&array.constructor===Uint16Array){
      attribute.normalized=true
      try{return original.call(this,attribute,usage)}
      finally{attribute.normalized=false}
    }
    if(this!==utils||usage!==vertex||attribute.usage!==StaticDrawUsage||
      !attribute.isBufferAttribute||attribute.isInterleavedBufferAttribute||
      attribute.isStorageBufferAttribute||attribute.isStorageInstancedBufferAttribute||
      attribute.normalized!==true||attribute.itemSize!==3||
      (array?.constructor!==Int16Array&&array?.constructor!==Uint16Array)||
      !Number.isSafeInteger(count)||count<=0||array.length!==3*count){
      return original.call(this,attribute,usage)
    }
    const data=backend.get(attribute)
    if(data.buffer!==undefined)return
    const src=new Uint16Array(array.buffer,array.byteOffset,array.length)
    const stage=large&&count*8<=4*1024*1024
    if(stage&&(!scratch||scratch.length<count*4))scratch=new Uint16Array(2**Math.ceil(Math.log2(count*4)))
    let buffer=stage?null:backend.device.createBuffer({label:attribute.name,size:count*8,usage,mappedAtCreation:true})
    try{
      const dst=stage?scratch.subarray(0,count*4):new Uint16Array(buffer.getMappedRange())
      for(let i=0,j=0;i<src.length;i+=3,j+=4){
        dst[j]=src[i]
        dst[j+1]=src[i+1]
        dst[j+2]=src[i+2]
        dst[j+3]=0
      }
      if(stage)buffer=publish(attribute,usage,dst)
      else buffer.unmap()
    }catch(error){
      buffer?.destroy()
      throw error
    }
    data._itemSize=3
    data._paddedItemSize=4
    data.buffer=buffer
    stats.calls++
    stats.elements+=count
  }
  return stats
}

// r185 caches native instance nodes by object UUID. A streamed mesh keeps
// that UUID when reserveInstances replaces its matrix and colour attributes.
// Retire each pass before the swap, without disposing shared materials or
// geometry. Both backends retain small matrix uniforms and larger instanced
// vertex buffers. Material-driven retirement must also detach the mesh listener.
export function trackInstanceBindings(renderer){
  const objects=renderer._objects
  if(REVISION!=='185'||!(renderer.backend.isWebGPUBackend||renderer.backend.isWebGLBackend)||
     typeof objects?.createRenderObject!=='function'||Object.hasOwn(objects,'createRenderObject'))return
  const create=objects.createRenderObject
  objects.createRenderObject=function(...args){
    const draw=create.apply(this,args)
    const mesh=draw.object
    if(mesh.isInstancedMesh){
      const original=draw.onDispose
      const release=()=>draw.dispose()
      mesh.addEventListener('dispose',release)
      draw.onDispose=function(){
        mesh.removeEventListener('dispose',release)
        original.call(this)
      }
    }
    return draw
  }
}

// r185 uses a uniform array for small instance matrices and a vertex
// buffer for larger batches and colours. Dynamic usage resends both even
// between ward rebuilds. A shadow pass or reflection may own a different
// GPUBuffer for exactly the same array, so cache by destination.
export function trackWardUploads(backend){
  const uniform=backend.updateBinding,vertex=backend.updateAttribute
  if(REVISION!=='185'||!backend.isWebGPUBackend||typeof uniform!=='function'||
     typeof vertex!=='function'||Object.hasOwn(backend,'updateBinding')||
     Object.hasOwn(backend,'updateAttribute'))return
  const uploaded=new WeakMap()
  const stats={writes:0,reused:0}
  function transfer(target,array,original,arg){
    const source=instanceSources.get(array)
    if(!source||array!==source.array)return original.call(backend,arg)
    const buffer=backend.get(target).buffer
    if(!buffer)return original.call(backend,arg)
    const ranges=target.updateRanges
    const entry=uploaded.get(buffer)
    // Only a full upload or the complete published prefix can certify a
    // version. Let Three handle custom subranges and consume them normally.
    if(ranges.length&&(ranges.length!==1||ranges[0].start!==0||
       ranges[0].count!==source.updateRanges[0]?.count)){
      uploaded.delete(buffer)
      return original.call(backend,arg)
    }
    if(entry?.source===source&&entry.version===source.version){
      if(ranges.length&&target!==source)target.clearUpdateRanges()
      stats.reused++
      return
    }
    original.call(backend,arg)
    uploaded.set(buffer,{source,version:source.version})
    stats.writes++
  }
  backend.updateBinding=function(binding){
    if(!binding.isNodeUniformBuffer)return uniform.call(this,binding)
    return transfer(binding,binding.buffer,uniform,binding)
  }
  backend.updateAttribute=function(attribute){
    const target=attribute.isInterleavedBufferAttribute?attribute.data:attribute
    return transfer(target,target.array,vertex,attribute)
  }
  return stats
}
