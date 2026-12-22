import {pavingWeather} from '../paving.js'
import * as T from 'three'
import {SurfaceLoader} from '../loading/surfaceLoader.js'

// One set per capital, shared by the two detail tiers, gatehouses and rooms.
// Bake local horizons into the pigment, leaving time, snow and rain dynamic.
export function courtMaterials(base,kit){
  const library={...base},replace=new Map(),loader=new SurfaceLoader()
  function texture(id,normal=false){
    if(typeof document==='undefined')return null
    const url=new URL(`../surfaces/court/${id}.webp`,import.meta.url)
    const map=loader.load(url.href)
    map.wrapS=map.wrapT=T.RepeatWrapping
    // The 8 × 16 atlas covers twice the old span on both axes.
    // The normal uses the same transform at a lower pixel density.
    if(id==='paving'||id==='pavingNormal')map.repeat.setScalar(.5)
    map.anisotropy=4
    map.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace
    return map
  }
  function finish(id,source,roughness,strength=0){
    const mat=source.clone()
    mat.map=texture(id)
    mat.userData.courtFinish=id
    mat.bumpMap=mat.aoMap=mat.roughnessMap=null
    mat.normalMap=strength?texture(id+'Normal',true):null
    if(strength)mat.normalScale.setScalar(strength)
    if(source.emissiveMap)mat.emissiveMap=mat.map
    mat.roughness=roughness
    replace.set(source,mat)
    return mat
  }
  for(const [id,roughness,strength] of [
    ['wood',.61,.64],['stone',.8,.53],['tiles',.67,.74],['drip',.76],
    ['gilt',.58],['glaze',.26],['paper',.92],['mulberry',.94],
    ['lantern',.84],['beamPaint',.72],['loom',.88],['lime',.91]
  ])library[id]=finish(id,base[id],roughness,strength)
  // Plaster uses a regular sRGB albedo here, not the street wear data pack.
  library.lime.name='宫墙·粉壁'
  for(const [id,name,light] of [['courtSilk','宫锦·团花',.115],['landscape','宫中挂轴·溪山',.075]]){
    const map=texture(id)
    library[id]=new T.MeshStandardMaterial({name,map,vertexColors:true,roughness:.86,
      side:id==='courtSilk'?T.DoubleSide:T.FrontSide,emissiveMap:map,emissive:0xffdfaa,emissiveIntensity:light})
  }
  const road=finish('paving',kit.road,.82,.65)
  // Both backends share the street rain field. The new albedo has a
  // different texture identity, so transfer the WebGPU binding as well.
  road.onBeforeCompile=kit.road.onBeforeCompile
  road.customProgramCacheKey=kit.road.customProgramCacheKey
  const weather=pavingWeather.get(kit.road.map)
  if(weather&&road.map)pavingWeather.set(road.map,weather)
  return {library,replace,road,wall:texture('wall')}
}
