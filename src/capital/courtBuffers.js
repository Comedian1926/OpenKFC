import {StaticDrawUsage} from 'three'

// These fixed builders never edit their final topology or vertex streams.
// Streaming pages, wind, rigging and mutable instance lists are separate.
const fixed=new Set(['west-residences','supply-ward','watch-stores','wine-avenue',
  'bamboo-ward','cai-quarters','print-ward','banquet-ward'])

function immutable(a){
  return a?.isBufferAttribute&&a.usage===StaticDrawUsage&&!a.isInstancedBufferAttribute&&
    !a.isInterleavedBufferAttribute&&!a.isStorageBufferAttribute&&
    a.array?.buffer instanceof ArrayBuffer&&a.array.byteLength===a.array.buffer.byteLength
}

// Compare bits, including signed zero and NaN payloads. Addresses and lengths
// need not be word aligned (in particular, short3 after a preceding kit).
function same(a,b){
  if(a===b)return true
  if(a.constructor!==b.constructor||a.length!==b.length)return false
  const x=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
  const y=new Uint8Array(b.buffer,b.byteOffset,b.byteLength)
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false
  return true
}

function share(pool,key,a){
  if(!immutable(a)||a.array.byteLength<256)return
  const v=a.array,n=v.length
  // A collision only costs a comparison or misses a possible match.
  const tag=key+'/'+v.constructor.name+'/'+n+'/'+v[n>>2]+'/'+v[n>>1]+'/'+v[n-1]
  const prev=pool.get(tag)
  if(prev&&same(prev,v))a.array=prev
  else pool.set(tag,v)
}

function rigid(g){
  return !g.attributes.windBind&&!g.attributes.drop&&!Object.keys(g.morphAttributes).length
}

// After finishCityStreams, before first upload. Keep each BufferAttribute,
// geometry, material and local index independent for pass hooks, bounds and
// disposal. No persistent cache. The only subarrays belong to detached kits.
export function courtBuffers(courts){
  for(const {root,rows,packed} of courts){
    if(!fixed.has(rows?.[0]?.id?.split?.('/')[0]))continue
    const pool=new Map(),seen=new Set()
    for(const mesh of root.children){
      const g=mesh.geometry
      if(!mesh.isMesh||mesh.isSkinnedMesh||seen.has(g)||!rigid(g))continue
      seen.add(g)
      share(pool,'index',g.index)
      for(const name of ['position','color','normal','uv'])share(pool,name,g.attributes[name])
    }
    for(const {batch,sources} of packed?.sets??[]){
      for(const {mesh,id} of sources){
        const g=mesh.geometry
        if(mesh.parent||seen.has(g)||!rigid(g))continue
        seen.add(g)
        const {vertexStart,vertexCount}=batch.getGeometryRangeAt(id)
        for(const [name,a] of Object.entries(g.attributes)){
          const dst=batch.geometry.attributes[name]
          if(!immutable(a)||!immutable(dst)||a.count!==vertexCount||a.itemSize!==dst.itemSize||
            a.normalized!==dst.normalized||a.isFloat16BufferAttribute!==dst.isFloat16BufferAttribute)continue
          const start=vertexStart*a.itemSize
          const view=dst.array.subarray(start,start+a.array.length)
          if(same(a.array,view))a.array=view
        }
      }
    }
  }
}
