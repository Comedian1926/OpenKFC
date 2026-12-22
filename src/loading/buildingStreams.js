import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'

export function streamBytes([stride,length,offset,size],limit){
  if(!Number.isSafeInteger(length)||length<=0||length>16e6||
     !Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(size)||size<=0||
     offset+size>limit||![-4,-2,1,2,3,4].includes(stride)||(stride>0&&length%stride))
    throw Error('Invalid mesh stream')
  return length*(stride===-2?2:4)
}

export function decodeStream(data,start,info,target,base=0){
  const [stride,length,offset,size]=info
  const encoded=data.subarray(start+offset,start+offset+size)
  const Type=stride>0?Float32Array:stride===-2?Uint16Array:Uint32Array
  const out=target?new Type(target,base,length):new Type(length)
  const bytes=new Uint8Array(out.buffer,out.byteOffset,out.byteLength)
  if(stride>0)codec.decodeVertexBuffer(bytes,length/stride,stride*4,encoded)
  else codec.decodeIndexSequence(bytes,length,-stride,encoded)
  return out
}

export function inflatePage(source,rawSize){
  if(rawSize===undefined)return source
  const raw=gunzipSync(source)
  if(raw.length!==rawSize)throw Error('Invalid district page length')
  return raw
}

// Transfer one backing store per page, retaining the original types and
// alignment for mixed Uint16 / Uint32 indices and Float32 vertex streams.
export async function decodePage({source,first,streams,bytes,rawSize}){
  await codec.ready
  // The Worker can use the browser's native streaming inflater. Keep the
  // synchronous decoder for deadline misses, small pages and older engines.
  if(rawSize>65536&&typeof DecompressionStream==='function'){
    const body=new Blob([source]).stream().pipeThrough(new DecompressionStream('gzip'))
    source=new Uint8Array(await new Response(body).arrayBuffer())
    if(source.length!==rawSize)throw Error('Invalid district page length')
  }else source=inflatePage(source,rawSize)
  const buffer=new ArrayBuffer(bytes)
  let base=0
  const arrays=streams.map(info=>{
    const a=decodeStream(source,-first,info,buffer,base)
    base+=Math.ceil(a.byteLength/4)*4
    return a
  })
  if(base!==bytes)throw Error('Bad building page length')
  return {buffer,arrays}
}
