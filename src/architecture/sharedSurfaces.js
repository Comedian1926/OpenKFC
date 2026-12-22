import {SurfaceLoader} from '../loading/surfaceLoader.js'
import * as T from 'three'

// Fixed repeat samplers used by both the landmark and the street shaders.
// Do not change offset, repeat or colour space on a borrowed texture.
const layers={
  lacquer:[new URL('../surfaces/lacquer.webp',import.meta.url),T.SRGBColorSpace,8],
  tile:[new URL('../surfaces/tongwa.webp',import.meta.url),T.SRGBColorSpace,8],
  pigment:[new URL('../surfaces/patina.webp',import.meta.url),T.SRGBColorSpace,8],
  wear:[new URL('../surfaces/patina.webp',import.meta.url),T.NoColorSpace,4]
}
const active=new Map()
export function sharedSurface(kind){
  if(active.has(kind))return active.get(kind)
  const [url,space,samples]=layers[kind]
  function release(){
    if(active.get(kind)===texture)active.delete(kind)
  }
  const texture=new SurfaceLoader().load(url.href,undefined,undefined,release)
  texture.colorSpace=space
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=samples
  texture.addEventListener('dispose',release)
  active.set(kind,texture)
  return texture
}
