import {MeshStandardMaterial,SRGBColorSpace,Vector2} from 'three'
import {SurfaceLoader} from '../loading/surfaceLoader.js'

// Two shared pairs for the entire canal network. The CUDA bake folds local
// occlusion into colour, leaving the sun and wet-weather lighting dynamic.
const cache=new WeakMap()
export function canalMaterials(materials){
  if(cache.has(materials))return cache.get(materials)
  const {tiles,drip}=materials
  const loader=new SurfaceLoader()
  function make(name,color,normal,strength,roughness){
    const m=new MeshStandardMaterial({name,vertexColors:true,roughness,
      normalScale:new Vector2(strength,strength)})
    if(typeof document!=='undefined'){
      m.map=loader.load(color.href)
      m.map.colorSpace=SRGBColorSpace
      m.normalMap=loader.load(normal.href)
      for(const texture of [m.map,m.normalMap]){
        texture.anisotropy=4
      }
    }
    return m
  }
  const finishes={tiles,drip,
    wood:make('河桥·榆木',new URL('../surfaces/cycles/canal-elm-color.webp',import.meta.url),
      new URL('../surfaces/cycles/canal-elm-normal.webp',import.meta.url),.68,.76),
    stone:make('河桥·青石',new URL('../surfaces/cycles/canal-stone-color.webp',import.meta.url),
      new URL('../surfaces/cycles/canal-stone-normal.webp',import.meta.url),.64,.87)}
  cache.set(materials,finishes)
  return finishes
}

// The bake reserves the top eighth for unjointed beams. Sample one window
// per span, snapping its ends to whole courses on physically split decks.
export function deckWindow(x,z,width,length,stone,boards){
  const rows=stone?56:144
  const count=boards??Math.min(rows,Math.round(length/(stone?.69:.294)))
  const seed=Math.abs(Math.round(x*137+z*73))
  const start=seed%(rows-count+1)
  const span=Math.min(.974,width/10.6)
  const center=.5+(1-span)*.42*Math.sin(seed)
  const across=(seed%2?-1:1)*span/width
  const v0=(start+(seed%3?count:0))*.875/rows
  const scale=(seed%3?-1:1)*count*.875/rows/length
  return {u:t=>center+t*across,v:t=>v0+(t+length/2)*scale}
}
