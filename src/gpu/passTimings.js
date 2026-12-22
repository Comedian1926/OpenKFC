// Three r185 assigns timestamp pairs here, after selecting the actual camera
// (including nested shadows and river views). Observe only this renderer.
// Keep Three's own query sets, command encoders and async readback cadence.
export function passTimings(renderer,timer,{camera,shadow,mirror}){
  const b=renderer.backend
  if(!b.isWebGPUBackend||!b.device?.features.has('timestamp-query')||
    !b.initTimestampQuery||!b.timestampQueryPool)return null

  const original=b.initTimestampQuery,tracking=b.trackTimestamp
  const descriptors=new Set()
  let current=null,queue=[],installed=false,active=false,serial=0
  function record(type,uid,descriptor){
    if(!current&&!tracking){descriptor.timestampWrites=undefined;return}
    if(!tracking)descriptors.add(descriptor)
    const pool=b.timestampQueryPool[type]
    if(pool&&pool.currentQueryIndex+2>pool.maxQueries){
      // Never alias query zero when the GPU falls far behind the CPU.
      descriptor.timestampWrites=undefined
      if(current)current.incomplete=true
      return
    }
    if(!current)return original.call(this,type,uid,descriptor)
    const ctx=type==='render'?renderer._currentRenderContext:null
    const view=ctx?.camera
    const stage=type==='compute'?'compute':view===camera?'main':
      view&&view===shadow?'shadow':view&&view===mirror?'reflection':'post'
    // Manual captures may render more than once within a single RAF. Keep
    // the frame suffix used by Three and make each pass key unambiguous.
    const key=uid.replace(':f',':blade'+(++serial)+':f')
    original.call(this,type,key,descriptor)
    current.passes.push({stage,type,key,target:ctx?.textures?.[0]?.name||''})
  }

  function takeBatch(){
    const batch=queue
    queue=[]
    return ok=>{
      for(const entry of batch){
        const {row,passes}=entry
        const gpu={total:0,stages:{},passes:[]}
        let valid=ok&&!entry.incomplete
        for(const {stage,type,key,target} of passes){
          const values=b.timestampQueryPool[type]?.timestamps
          const ms=values?.get(key)
          values?.delete(key)
          if(!Number.isFinite(ms)||ms<0){valid=false;continue}
          gpu.total+=ms
          gpu.stages[stage]=(gpu.stages[stage]??0)+ms
          gpu.passes.push({stage,target,ms})
        }
        row.gpu=valid&&gpu.total>0?gpu:null
        row.gpuStatus=row.gpu?'ready':'missing'
      }
    }
  }
  const capture={
    get waiting(){return queue.length>0},
    takeBatch,
    start(){
      active=true
      if(installed)return
      installed=true
      b.trackTimestamp=true
      b.initTimestampQuery=record
      timer.capture=capture
    },
    begin(row){
      // Keep CPU history moving even if a driver stops returning timestamps.
      if(queue.length>=64){row.gpuStatus='missing';return}
      row.gpuStatus='pending'
      current={row,passes:[]}
      queue.push(current)
    },
    end(){
      current=null
      // Some descriptors are cached by Three even when tracking is disabled.
      for(const d of descriptors)d.timestampWrites=undefined
      descriptors.clear()
    },
    async stop(){
      active=false
      capture.end()
      await timer.flush()
      if(active||!installed)return
      capture.end()
      b.initTimestampQuery=original
      b.trackTimestamp=tracking
      timer.capture=null
      installed=false
    }
  }
  return capture
}
