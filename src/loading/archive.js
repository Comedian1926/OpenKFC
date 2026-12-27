import {gunzipSync} from 'three/addons/libs/fflate.module.js'

// Browser loads are expanded off-thread. The node baker and callers passing
// compressed fixtures still use the same synchronous decoder.
export function unpack(input){
  return input instanceof Uint8Array?gunzipSync(input):input.raw
}

function inflateWorker(){
  self.onmessage=async ({data:{id,buffer}})=>{
    try{
      const source=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
      const raw=await new Response(source).arrayBuffer()
      self.postMessage({id,raw},[raw])
    }catch{
      self.postMessage({id,buffer},[buffer])
    }
  }
}

let worker,disabled=false,sequence=0
const tasks=new Map()
function getWorker(){
  if(worker)return worker
  if(disabled||typeof Worker==='undefined'||typeof DecompressionStream==='undefined')return
  const url=URL.createObjectURL(new Blob(['(',inflateWorker.toString(),')()'],{type:'text/javascript'}))
  try{
    worker=new Worker(url,{name:'kaifeng-archives'})
    worker.onmessage=({data:{id,raw,buffer}})=>{
      const job=tasks.get(id)
      tasks.delete(id)
      job.resolve(raw?{raw:new Uint8Array(raw)}:new Uint8Array(buffer))
      if(!tasks.size){worker.terminate();worker=null}
    }
    worker.onerror=event=>{
      event.preventDefault()
      disabled=true
      worker.terminate()
      worker=null
      for(const job of tasks.values())job.resolve(job.source.arrayBuffer().then(b=>new Uint8Array(b)))
      tasks.clear()
    }
  }catch{disabled=true}
  finally{URL.revokeObjectURL(url)}
  return worker
}

export async function expand(response){
  const source=await response.blob()
  const buffer=await source.arrayBuffer()
  const view=new DataView(buffer)
  if(buffer.byteLength>=12&&view.getUint32(0)===0x4b464431){
    const count=view.getUint32(8,true),begin=12+12*count
    let at=begin+view.getUint32(4,true)
    if(!count||at>buffer.byteLength)throw Error('Bad district header')
    const pages=new Map()
    for(let i=12;i<begin;i+=12){
      const offset=view.getUint32(i,true),length=view.getUint32(i+4,true),size=view.getUint32(i+8,true)
      if(!length||!size||at+size>buffer.byteLength||pages.has(offset))throw Error('Bad district page')
      pages.set(offset,{length,bytes:new Uint8Array(buffer,at,size)})
      at+=size
    }
    if(at!==buffer.byteLength)throw Error('Bad district size')
    // Palace quality supplements contain only pages. Their layout and
    // fixed geometry live in the common bundle.
    if(!view.getUint32(4,true))return {pages}
    const boot=await inflate(source.slice(begin,begin+view.getUint32(4,true)),buffer.slice(begin,begin+view.getUint32(4,true)))
    return {raw:unpack(boot),pages}
  }
  return inflate(source,buffer)
}

function inflate(source,buffer){
  const thread=getWorker()
  if(!thread)return new Uint8Array(buffer)
  return new Promise(resolve=>{
    const id=sequence++
    tasks.set(id,{source,resolve})
    thread.postMessage({id,buffer},[buffer])
  })
}
