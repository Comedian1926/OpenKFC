// Shared models are leased by the visible cast. A cold job must wait for
// its actual model, without borrowing the previous tenant's appearance.
export function residentModels(library,load,release,{capacity=6,concurrency=3}={}){
  const pending=new Map(),cold=new Map(),queue=[],requests=new Set()
  let prepare,active=0,closed=false,assigning=0
  const stats={loaded:0,failed:0,cancelled:0,peak:0}
  function discard(entry){
    const {name,asset}=entry
    if(pending.get(name)===entry)pending.delete(name)
    cold.delete(name)
    entry.controller?.abort()
    if(asset){
      library.delete(name)
      release(asset)
      entry.asset=null
    }
  }
  function pump(){
    while(!closed&&queue.length&&active<concurrency){
      const entry=queue.shift()
      if(!entry.users)continue
      entry.controller=new AbortController()
      stats.peak=Math.max(stats.peak,++active)
      const request=load(entry.name,entry.controller.signal).then(asset=>{
        if(closed||!entry.users)return release(asset)
        try{
          prepare?.(asset.scene)
          library.set(entry.name,asset)
          entry.asset=asset
          stats.loaded++
        }catch(error){release(asset);throw error}
      }).catch(error=>{
        if(entry.controller.signal.aborted)return
        stats.failed++
        entry.error=error
        // Keep a failed post vacant. A later visit may retry it.
        console.warn('未能载入街坊角色，岗位暂空',entry.name,error)
      }).finally(()=>{
        entry.controller=null
        active--
        requests.delete(request)
        pump()
      })
      requests.add(request)
    }
  }
  function borrow(name){
    if(!name||closed)return
    let entry=pending.get(name)
    if(!entry&&library.has(name))return {asset:library.get(name)}
    if(!entry){
      entry={name,users:0}
      pending.set(name,entry)
      queue.push(entry)
    }
    entry.users++
    cold.delete(name)
    pump()
    let done=false
    return {
      get asset(){return entry.asset},
      get error(){return entry.error},
      release(){
        if(done)return
        done=true
        if(--entry.users||closed)return
        if(!entry.asset){
          if(!entry.error)stats.cancelled++
          discard(entry)
          return
        }
        cold.set(name,entry)
        if(!assigning)trim()
      }
    }
  }
  function trim(){
    while(cold.size>capacity&&cold.size)discard(cold.values().next().value)
  }
  return {
    borrow,stats,
    // The schedule releases old leases before visible slots borrow theirs.
    // Give those slots one synchronous pass to reclaim the same assets.
    reassign(step,frame){
      assigning++
      try{return step(frame)}
      finally{if(--assigning===0)trim()}
    },
    prepare(fn){
      prepare=fn
      for(const asset of library.values())fn(asset.scene)
    },
    async idle(){while(requests.size)await Promise.all(requests)},
    dispose(){
      closed=true
      prepare=undefined
      queue.length=0
      for(const entry of pending.values())discard(entry)
      for(const asset of library.values())release(asset)
      library.clear()
    }
  }
}
