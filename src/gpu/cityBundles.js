import {REVISION,StaticDrawUsage} from 'three/webgpu'
import {sharedBindings} from './sharedDraw.js'

// r185's BundleGroup moves draws to the end of a pass. Keep the exact
// opaque order instead: replay consecutive stable draws together, before
// the next uncached draw. Three still owns uploads, materials and uniforms.
export function cityBundles(renderer,camera,parent){
  const b=renderer.backend
  if(REVISION!=='185'||!b.isWebGPUBackend||!b.device?.createRenderBundleEncoder||
     !b.pipelineUtils?.createBundleEncoder||typeof b._draw!=='function')return
  const entries=new WeakMap(),pending=[]
  const stats={hits:0,recorded:0,runs:0}
  const original=b._draw
  let pass,sets,format,previous
  function flush(){
    if(!pending.length)return
    pass.executeBundles(pending)
    pending.length=0
    // executeBundles clears the encoder's pipeline and resource slots.
    sets.pipeline=sets.index=null
    sets.bindingGroups.length=0
    sets.attributes={}
    stats.runs++
  }
  function draw(ro,info,data,pipeline,bindings,vertices,params,encoder,current){
    const {object,material,context}=ro
    if(encoder===pass&&ro.camera===camera&&sharedBindings(material)&&
      !material.transparent&&!material.wireframe&&!object.isSkinnedMesh&&!object.isBatchedMesh&&
      !object.isInstancedMesh&&!object.morphTargetInfluences&&!object.geometry.indirect){
      const index=ro.getIndex()
      const buffer=index&&b.get(index).buffer
      const {firstVertex,vertexCount,instanceCount}=params
      let e=entries.get(ro)
      if(!e){
        e={groups:[],buffers:[],versions:[]}
        entries.set(ro,e)
      }
      let same=e.pipeline===pipeline&&e.index===buffer&&e.start===firstVertex&&
        e.count===vertexCount&&e.instances===instanceCount&&e.groups.length===bindings.length&&
        e.buffers.length===vertices.length&&e.context===context&&e.format===format
      for(let i=0;i<bindings.length;i++){
        const group=b.get(bindings[i]).group
        if(e.groups[i]!==group){same=false;e.groups[i]=group}
      }
      for(let i=0;i<vertices.length;i++){
        const vertex=b.get(vertices[i]).buffer
        if(e.buffers[i]!==vertex){same=false;e.buffers[i]=vertex}
      }
      e.indexVersion=index?.version
      for(let i=0;i<vertices.length;i++)e.versions[i]=vertices[i].version
      if(same){
        if(!e.bundle){
          const recorder=b.pipelineUtils.createBundleEncoder(context)
          original.call(b,ro,info,data,pipeline,bindings,vertices,params,recorder,
            {attributes:{},bindingGroups:[],pipeline:null,index:null})
          e.bundle=recorder.finish()
          stats.recorded++
        }else{
          info.update(object,vertexCount,instanceCount)
          stats.hits++
        }
        pending.push(e.bundle)
        return
      }
      // A changed range/binding draws directly until it has repeated.
      e.bundle=null
      e.pipeline=pipeline;e.index=buffer;e.context=context;e.format=format
      e.start=firstVertex;e.count=vertexCount;e.instances=instanceCount
      e.groups.length=bindings.length;e.buffers.length=vertices.length
    }
    flush()
    return original.call(b,ro,info,data,pipeline,bindings,vertices,params,encoder,current)
  }
  return {stats,
    // Only our own main-view recorder can be suspended by the river pass.
    // Its pending commands and encoder state belong to a different pass.
    owns:fn=>!!pass&&fn===draw,
    // A sibling has already refreshed this exact material and pipeline.
    // Skip Three's per-attribute upload scan only when all bound GPU
    // resources and static buffer versions still match the recording.
    replay(ro,leader){
      if(!pass)return false
      const e=entries.get(ro)
      if(!e?.bundle||e.format!==format||e.context!==ro.context||b.get(ro.pipeline).pipeline!==e.pipeline)return false
      const index=ro.getIndex()
      if(!index||index.usage!==StaticDrawUsage||index.version!==e.indexVersion||b.get(index).buffer!==e.index)return false
      const params=ro.getDrawParameters()
      if(!params||params.firstVertex!==e.start||params.vertexCount!==e.count||params.instanceCount!==e.instances)return false
      const bindings=leader.getBindings(),vertices=ro.getVertexBuffers()
      if(bindings.length!==e.groups.length||vertices.length!==e.buffers.length)return false
      for(let i=0;i<bindings.length;i++)if(b.get(bindings[i]).group!==e.groups[i])return false
      for(let i=0;i<vertices.length;i++){
        const v=vertices[i]
        if(v.usage!==StaticDrawUsage||v.version!==e.versions[i]||b.get(v).buffer!==e.buffers[i])return false
      }
      pending.push(e.bundle)
      renderer.info.update(ro.object,e.count,e.instances)
      stats.hits++
      return true
    },
    begin(context){
      if(pass||context.occlusionQueryCount||camera.isArrayCamera||
        b._draw!==original&&!parent?.owns(b._draw))return false
      const data=b.get(context)
      if(!data.currentPass?.executeBundles)return false
      // The pass can be recreated on resize or depth/AA changes.
      if(b.utils){
        format=[context.sampleCount,b.utils.getCurrentDepthStencilFormat(context),
          ...b.utils.getCurrentColorFormats(context)].join('/')
      }
      pass=data.currentPass
      sets=data.currentSets
      previous=b._draw
      b._draw=draw
      return true
    },
    end(){
      b._draw=previous
      previous=null
      try{flush()}finally{pending.length=0;pass=sets=null}
    }
  }
}
