import {SurfaceLoader} from '../loading/surfaceLoader.js'
import * as T from 'three'

export function quayMaterials(){
  const loader=new SurfaceLoader()
  function make(name,color,normal,strength,roughness){
    const m=new T.MeshStandardMaterial({name,vertexColors:true,roughness,side:T.DoubleSide})
    if(typeof document!=='undefined'){
      m.map=loader.load(color.href)
      m.map.colorSpace=T.SRGBColorSpace
      m.normalMap=loader.load(normal.href)
      m.normalScale.setScalar(strength)
      for(const map of [m.map,m.normalMap]){
        map.wrapS=map.wrapT=T.RepeatWrapping
        map.anisotropy=8
      }
    }
    return m
  }
  return {
    elm:make('河埠·旧榆',new URL('../surfaces/cycles/bian-elm-color.webp',import.meta.url),
      new URL('../surfaces/cycles/bian-elm-normal.webp',import.meta.url),.42,.66),
    twill:make('河埠·斜编',new URL('../surfaces/cycles/bian-twill-color.webp',import.meta.url),
      new URL('../surfaces/cycles/bian-twill-normal.webp',import.meta.url),.75,.82)
  }
}
