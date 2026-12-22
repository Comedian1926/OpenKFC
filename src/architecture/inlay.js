import {SurfaceLoader} from '../loading/surfaceLoader.js'
import * as T from 'three'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'

// A memory-saving colour variant. Keep the packed normal and roughness
// channels exact, and let the same material use WebP if a driver lacks BC/ETC.
let compressed
export async function prepareInlay(renderer){
  const loader=new KTX2Loader().setWorkerLimit(1)
  try{
    loader.detectSupport(renderer)
    const {bptcSupported,etc2Supported,dxtSupported}=loader.workerConfig
    if(!bptcSupported&&!etc2Supported&&!dxtSupported)return 'webp'
    const map=await loader.loadAsync(new URL('../surfaces/cycles/inlay-color.ktx2',import.meta.url).href)
    if(!map.isCompressedTexture||map.image.width!==4096||map.image.height!==4096||map.mipmaps.length!==13){
      map.dispose()
      throw Error('Unexpected inlay texture')
    }
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    compressed=map
    return 'ktx2'
  }catch(error){
    console.warn('雕花压缩贴图不可用，保留原图',error.message)
    return 'webp'
  }finally{if(loader.transcoderPending)loader.dispose()}
}

// Same ordering as panels.py. Within each 2K sheet the two lintels sit
// above the two aprons. The one-pixel bevel is outside the useful UVs.
const motifs=['noodles','silk','stage','inn','herbs','feast','wine','cake']
export function motifUV(kind,apron=false){
  const i=motifs.indexOf(kind)
  if(i<0)throw Error('Unknown street carving '+kind)
  const x=(i>>1&1)*.5+(apron?(i&1)*.25:0)
  const y=(i>>2)*.5+(apron?0:.25+(i&1)*.125)
  const pad=8/4096
  return [x+pad,y+pad,x+(apron?.25:.5)-pad,y+(apron?.25:.125)-pad]
}

export function carvedBand(m,kind,y,z,width,height){
  const n=Math.round(width/1.19),step=width/n
  for(let i=0;i<n;i++){
    m.panel('inlay',step*(i+.5-n/2),y,z,step,height,0xe4c69a,motifUV(kind))
  }
}

export function inlayMaterial(onReady){
  const loader=new SurfaceLoader()
  function load(url,colorSpace){
    if(typeof document==='undefined')return null
    const map=loader.load(url.href,onReady?t=>onReady(t,colorSpace===T.SRGBColorSpace?'inlayColor':'inlayRelief'):undefined)
    map.anisotropy=8
    map.colorSpace=colorSpace
    return map
  }
  const mat=new T.MeshStandardMaterial({
    name:'街铺·雕漆嵌彩',vertexColors:true,
    map:compressed??load(new URL('../surfaces/cycles/inlay-color.webp',import.meta.url),T.SRGBColorSpace),
    normalMap:load(new URL('../surfaces/cycles/inlay-relief.webp',import.meta.url),T.NoColorSpace)
  })
  // Reconstruct tangent Z from RG. B carries roughness.
  mat.defines.USE_PACKED_NORMALMAP=1
  mat.userData.streetReflection=true
  mat.customProgramCacheKey=()=>'street-inlay'
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        vec3 reliefData=texture2D(normalMap,vNormalMapUv).rgb;
        float roughnessFactor=reliefData.b;
      `)
      .replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=.38*(1.-smoothstep(.31,.53,reliefData.b));
      `)
  }
  return mat
}
