import {streamBytes} from './buildingStreams.js'

// Archives follow placement order. Keep the current page and two lookahead
// pages in flight per district. Do not split a single large landmark.
export function buildingPages(entries,available,limit=12*1024*1024){
  const pages=[],lookup=new Map()
  for(const [key,[,items]] of entries){
    if(!items.length)continue
    const streams=items.flatMap(({attrs,indices})=>[...Object.values(attrs),...Object.values(indices)])
    const bytes=streams.reduce((sum,info)=>sum+Math.ceil(streamBytes(info,available)/4)*4,0)
    let page=pages.at(-1)
    if(!page||page.bytes+bytes>limit){
      page={first:Infinity,end:0,bytes:0,streams:[],id:pages.length}
      pages.push(page)
    }
    lookup.set(key,page.id)
    for(const info of streams){
      page.first=Math.min(page.first,info[2])
      page.end=Math.max(page.end,info[2]+info[3])
      page.streams.push(info)
    }
    page.bytes+=bytes
  }
  return {pages,lookup}
}

export function buildingQueue(data,start,entries,createWorker,stats,limit,packed){
  const active=new Map()
  const {pages,lookup}=packed??buildingPages(entries,data.length-start,limit)
  const worker=createWorker()
  let cursor=0,next=0,closed=false
  function close(){
    if(closed)return
    closed=true
    worker.terminate()
    for(const job of active.values())job.resolve()
    active.clear()
  }
  function fail(){
    stats.failures++
    close()
  }
  worker.onerror=event=>{event.preventDefault();fail()}
  worker.onmessageerror=fail
  worker.onmessage=({data:{id,arrays,error}})=>{
    const job=active.get(id)
    if(!job)return
    const page=pages[id]
    if(error||arrays?.length!==page.streams.length){fail();return}
    job.decoded=new Map(page.streams.map((info,i)=>[info,arrays[i]]))
    stats.pages++
    stats.bytes+=page.bytes
    job.resolve()
  }
  function fill(){
    while(!closed&&next<pages.length&&next<cursor+3){
      const {id,first,end,streams,bytes}=pages[next++]
      const job={}
      job.ready=new Promise(resolve=>{job.resolve=resolve})
      active.set(id,job)
      // Keep the compressed source intact for reordering and worker failure.
      const source=new Uint8Array(packed?pages[id].chunk.bytes:data.subarray(start+first,start+end))
      const rawSize=packed?end-first:undefined
      try{worker.postMessage({id,source,first,streams,bytes,rawSize},[source.buffer])}
      catch{fail()}
    }
  }
  fill()
  return {
    close,
    // Only wait at existing generator boundaries. A reordered or unexpected
    // synchronous request can always be decoded from the retained source.
    checkpoint(){
      const job=active.get(Math.min(cursor+1,pages.length-1))
      if(job&&!job.decoded){
        const timeout=setTimeout(fail,10000)
        return job.ready.finally(()=>clearTimeout(timeout))
      }
    },
    take(key){
      const id=lookup.get(key)
      if(id>cursor&&!closed){
        cursor=id
        for(const [i,job] of active)if(i<cursor){job.resolve();active.delete(i)}
        next=Math.max(next,cursor)
        fill()
      }
      const result=active.get(id)?.decoded
      if(result)stats.hits++
      return result
    }
  }
}
