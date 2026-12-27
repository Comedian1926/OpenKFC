// Keep every site in the player's working set at authored quality. Only
// out-of-range details compete for spare slots on a return trip.
export function nearPool({concurrency=2,spares=2}={}){
  if(!Number.isSafeInteger(concurrency)||concurrency<1||!Number.isSafeInteger(spares)||spares<0)
    throw Error('Invalid near pool limits')
  const entries=[],queue=new Set(),idle=new Set()
  const counts={requests:0,hits:0,evictions:0,cancelled:0,failures:0}
  let pending=0,closed=false

  function discard(entry){
    idle.delete(entry)
    const task=entry.task
    if(task){
      if(queue.delete(entry)||!task.settled)counts.cancelled++
      task.controller.abort()
      task.resolve()
      entry.task=null
    }
    if(entry.bytes!==null){
      entry.release()
      entry.bytes=null
    }
  }

  async function run(entry){
    const task=entry.task
    const {signal}=task.controller
    pending++
    counts.requests++
    try{
      // Commit once, then the pool owns the detail. A late decoder must
      // dispose its private result if the callback declines it.
      await entry.load(signal,bytes=>{
        if(signal.aborted||task.settled||entry.task!==task||entry.bytes!==null)return false
        entry.bytes=bytes
        return true
      })
    }catch(error){
      if(!signal.aborted){
        task.failed=true
        counts.failures++
        entry.fail(error)
      }
    }finally{
      task.settled=true
      // A failed material binding can leave usable geometry. Keep it on
      // screen for this visit, but retry the complete asset on return.
      if(task.failed&&idle.has(entry)&&entry.task===task)discard(entry)
      task.resolve()
      pending--
      pump()
    }
  }

  // All sites report distance before we prioritize the closest visible
  // details over prefetch. Re-evaluate priorities whenever a slot opens.
  function pump(){
    while(!closed&&pending<concurrency&&queue.size){
      let next
      for(const entry of queue)if(!next||entry.ratio<next.ratio)next=entry
      queue.delete(next)
      run(next)
    }
  }

  function track(load,release,fail){
    const entry={load,release,fail,ratio:Infinity,bytes:null,wanted:false,task:null}
    entries.push(entry)
    return {
      update(ratio){
        if(closed)return
        entry.ratio=ratio
        const wanted=ratio<(entry.wanted?1.7:1.44)
        if(wanted===entry.wanted)return
        entry.wanted=wanted
        if(wanted){
          if(idle.delete(entry)){counts.hits++;return}
          let resolve
          const ready=new Promise(done=>{resolve=done})
          entry.task={ready,resolve,controller:new AbortController(),settled:false}
          queue.add(entry)
        }else if(entry.bytes!==null&&!entry.task.failed){
          idle.add(entry)
        }else discard(entry)
      },
      ready:()=>entry.task?.ready
    }
  }

  return {
    track,
    update(){
      // Process all returns before evicting so crossing two boundaries in
      // one frame cannot evict the very model we are returning to.
      while(idle.size>spares){
        discard(idle.values().next().value)
        counts.evictions++
      }
      pump()
    },
    stats(){
      let resident=0,geometryBytes=0
      for(const entry of entries)if(entry.bytes!==null){
        resident++
        geometryBytes+=entry.bytes
      }
      return {...counts,resident,active:resident-idle.size,cached:idle.size,
        pending,queued:queue.size,geometryBytes}
    },
    dispose(){
      closed=true
      for(const entry of entries)discard(entry)
      entries.length=0
    }
  }
}
