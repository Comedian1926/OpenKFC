// Consulted only inside synchronous render calls. Match r185's full
// descriptors, including vertex formats, MRTs, depth, blending and samples.
// A shader name, material id or capture order cannot identify a pipeline.
const methods=['createBindGroupLayout','createShaderModule','createPipelineLayout','createRenderPipeline']
// The TSL node serial is allocated at scene creation, before a visible
// material is selected. Only generated buffer symbols may vary.
// Match references by declaration order. Never rewrite the compiled WGSL.
export function shaderKey(code){
  if(typeof code!=='string'||!code.startsWith('// Three.js r185 - Node System\n')||
    !code.includes('NodeBuffer_')||!code.includes('@vertex')||code.includes('\0')||code.includes('/*'))return code
  const names=new Map()
  for(const [,name] of code.matchAll(/^var<(?:uniform|storage, read)> (NodeBuffer_\d+) : \1Struct;$/gm)){
    if(names.has(name)||!code.includes('\nstruct '+name+'Struct {\n'))return code
    names.set(name,'\0'+names.size+'\0')
  }
  if(!names.size)return code
  let safe=true
  const key=code.replace(/\b(NodeBuffer_\d+)(Struct)?\b/g,(token,name,type,i)=>{
    const declaration=type?code.slice(i-7,i)==='struct '||code.slice(i-2,i)===': ':
      code.slice(i-13,i)==='var<uniform> '||code.slice(i-19,i)==='var<storage, read> '||
      code.startsWith('.value[',i+token.length)
    if(!declaration||!names.has(name)){safe=false;return token}
    return names.get(name)+(type??'')
  })
  return safe?key:code
}
function descriptorKey(value,refs){
  return JSON.stringify(value,(k,v)=>{
    if(k==='label')return undefined
    if(k==='code')return shaderKey(v)
    if(k==='module'||k==='layout'||k==='bindGroupLayouts'){
      const id=handle=>{if(!refs.has(handle))throw Error('untracked binding');return refs.get(handle)}
      return k==='bindGroupLayouts'?v.map(id):id(v)
    }
    return v
  })
}

// Install own properties on this device for one call only. No prototype
// changes, no async boundary, no change to compute, auto layouts or WebGL.
function useReady(device,cache,refs,stats,draw){
  const undo=[]
  try{
    for(const method of methods){
      const own=Object.getOwnPropertyDescriptor(device,method)
      const native=device[method]
      const lookup=function(d){
        if(this===device&&arguments.length===1){
          if(method==='createRenderPipeline'&&d.layout!=='auto')stats.requests++
          let hit
          try{hit=cache[method].get(descriptorKey(d,refs))}catch{}
          if(hit){
            if(method==='createRenderPipeline')stats.hits++
            if(method==='createShaderModule')stats.shaderHits++
            return hit
          }
        }
        return native.apply(this,arguments)
      }
      Object.defineProperty(device,method,{configurable:true,writable:true,value:lookup})
      undo.push(()=>{
        if(device[method]!==lookup)return
        if(own)Object.defineProperty(device,method,own)
        else delete device[method]
      })
    }
  }catch{stats.failed=true}
  try{return draw()}
  finally{for(const restore of undo.reverse())restore()}
}

// A batch is published only after native validation and async compilation
// both succeed. Pop the scope before yielding, so no unrelated render work
// can enter it. Unfinished work is never awaited by the city or the player.
export function preparePipelines(device,load,stats={},batchSize=16,retainMs=0){
  const refs=new WeakMap(),cache=Object.fromEntries(methods.map(k=>[k,new Map()]))
  let closed=false,serial=0
  const abort=new AbortController()
  Object.assign(stats,{started:performance.now(),ready:0,requests:0,hits:0,shaderHits:0,submitMs:0})
  async function prepare(){
    const {pipelines,shaders,groups}=await load(abort.signal)
    stats.total=pipelines.length
    stats.coalesced=0
    const scheduled=new Set()
    for(let start=0;start<pipelines.length&&!closed;start+=batchSize){
      const at=performance.now(),pending=[],staged=new Map()
      function create(method,d){
        const key=descriptorKey(d,refs)
        const known=cache[method].get(key)
        if(known)return known
        if(!staged.has(method))staged.set(method,new Map())
        const batch=staged.get(method)
        if(!batch.has(key)){
          const handle=device[method](d)
          refs.set(handle,serial++)
          batch.set(key,handle)
        }
        return batch.get(key)
      }
      const stage=s=>({...s,module:create('createShaderModule',shaders[s.module])})
      let validation
      device.pushErrorScope('validation')
      try{
        for(const source of pipelines.slice(start,start+batchSize)){
          const bindGroupLayouts=source.layout.bindGroupLayouts.map(i=>create('createBindGroupLayout',groups[i]))
          const d={...source,layout:create('createPipelineLayout',{bindGroupLayouts}),vertex:stage(source.vertex)}
          if(source.fragment)d.fragment=stage(source.fragment)
          const key=descriptorKey(d,refs)
          if(scheduled.has(key)){
            stats.coalesced++
            stats.total--
            continue
          }
          scheduled.add(key)
          pending.push(device.createRenderPipelineAsync(d).then(handle=>[key,handle],()=>null))
        }
      }finally{
        validation=device.popErrorScope().catch(()=>true)
        stats.submitMs+=performance.now()-at
      }
      const [error,built]=await Promise.all([validation,Promise.all(pending)])
      if(closed)return
      if(error||built.includes(null))throw Error('invalid pipeline batch')
      for(const [method,entries] of staged)for(const [key,value] of entries)cache[method].set(key,value)
      for(const [key,value] of built)cache.createRenderPipeline.set(key,value)
      stats.ready=cache.createRenderPipeline.size
    }
    if(!closed)stats.finished=performance.now()
  }
  const done=prepare().catch(()=>{if(!closed)stats.failed=true})
  function close(){
    closed=true
    abort.abort()
    for(const entries of Object.values(cache))entries.clear()
  }
  return {done,close,get closed(){return closed},draw(fn){
    if(closed)return fn()
    const now=performance.now()
    stats.atDraw??=now
    if(retainMs&&now-stats.atDraw>=retainMs){
      close()
      return fn()
    }
    try{return stats.ready?useReady(device,cache,refs,stats,fn):fn()}
    finally{if(!retainMs||stats.failed)close()}
  }}
}

export function spawnPipelines(backend,low,params,log){
  if(!backend.isWebGPUBackend||!backend.device.createRenderPipelineAsync||!globalThis.DecompressionStream||
     params.has('coldPipelines')||params.has('bakeProbe')||params.has('bakeShops'))return
  const market=!low&&location.hash==='#stone-market'
  if(location.hash&&!market)return
  const stats={}
  if(log)log.pipelines=stats
  return preparePipelines(backend.device,async signal=>{
    const url=market?new URL('./spawn-market.bin',import.meta.url):low?new URL('./spawn-low.bin',import.meta.url):new URL('./spawn-high.bin',import.meta.url)
    const response=await fetch(url,{signal})
    if(!response.ok)throw Error('pipeline archive')
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
  },stats,16,market?120000:0)
}
