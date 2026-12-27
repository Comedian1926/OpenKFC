import {BufferAttribute,DataUtils,Float16BufferAttribute,StaticDrawUsage} from 'three'
import {fixedGroups} from './fixedLayout.js'
import {shareFixedStreams} from './courtBuffers.js'

// Only compact geometry owned by the final renderer. Authoring prototypes
// may be merged again in another district and need their original layout.
const owned=new WeakSet()
export function markMerged(geometry){
  owned.add(geometry)
  return geometry
}

function eligible(a){
  return a&&a.usage===StaticDrawUsage&&!a.normalized&&!a.isInterleavedBufferAttribute&&
    !a.isInstancedBufferAttribute&&a.array instanceof Float32Array
}

function narrow(geometry,name,signed,bytes=false){
  const a=geometry.attributes[name]
  if(!eligible(a))return
  const src=a.array,scale=bytes?127:signed?32767:65535,min=signed?-1:0
  const dst=bytes?new Int8Array(src.length):signed?new Int16Array(src.length):new Uint16Array(src.length)
  for(let i=0;i<src.length;i++){
    const v=src[i]
    // Preserve emissive tints and non-colour data encoded outside [0,1].
    if(!(v>=min&&v<=1))return
    dst[i]=Math.round(v*scale)
  }
  const attr=new BufferAttribute(dst,a.itemSize,true)
  attr.name=a.name
  geometry.setAttribute(name,attr)
}

export function compactStatic(geometry){
  narrow(geometry,'normal',true)
  narrow(geometry,'color',false)
}

export function compactMerged(mesh){
  if(owned.has(mesh.geometry))compactStatic(mesh.geometry)
}

// A half-float UV is useful for repeated corners and dyadic coordinates.
// Never round a tiled UV, atlas boundary or normal-map sample to make it fit.
function exactUV(g){
  const a=g.attributes.uv
  if(!eligible(a)||a.itemSize!==2)return
  const src=a.array
  for(let i=0;i<src.length;i++){
    const x=src[i]
    if(x===0||x===1)continue
    if(!(Math.abs(x)<=65504)||DataUtils.fromHalfFloat(DataUtils.toHalfFloat(x))!==x)return
  }
  const dst=new Float16BufferAttribute(src.length,2)
  dst.name=a.name
  for(let i=0;i<src.length;i++)dst.array[i]=DataUtils.toHalfFloat(src[i])
  g.setAttribute('uv',dst)
}

// Run only after the last prototype merge, batched copy and wind binding.
// Keep aliases (including the far roof) on a single attribute dictionary.
export function finishCityStreams(root){
  const seen=new Set()
  let pool
  root.traverse(o=>{
    const g=o.geometry
    if(!o.isMesh||o.isSkinnedMesh||o.morphTargetInfluences||!g||seen.has(g.attributes)||
      !eligible(g.attributes.position)||g.attributes.position.count<64)return
    seen.add(g.attributes)
    // Only the legacy GLSL patina shader consumes the edge distances.
    // Node surfaces use world coordinates on both rendering backends.
    if(typeof __BLADE_NODE_SURFACES__!=='undefined'&&__BLADE_NODE_SURFACES__&&g.attributes.cut)
      g.deleteAttribute('cut')
    // Only the matte ward kits opt in. Keep the original precision of
    // colour gradients, UVs, emissives, and glossy surfaces elsewhere.
    if(o.userData.wardSnorm8===true){
      narrow(g,'normal',true,true)
      narrow(g,'color',false)
    }else compactStatic(g)
    exactUV(g)
    // Baked city blocks are immutable. Exclude the dynamically repacked
    // instance layers and keep the lookup local to this assembly pass.
    if(fixedGroups.get(o.parent)?.instanceLayer===false&&!o.isInstancedMesh&&!o.isBatchedMesh)
      shareFixedStreams(pool??=new Map(),g)
  })
}
