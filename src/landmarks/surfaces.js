// Shared by the city renderer and the independent model inspector.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping,SRGBColorSpace} from 'three'
import means from '../surfaces/cycles/linear.json' with {type:'json'}

export const reliefSlots={
  iron:[['glaze_wall',1],['glaze_relief',.52]],
  fan:[['fan_wall',.94],['votive_relief',.61]]
}

const finishes={
  glaze_wall:[.55,0,0x795039],glaze_relief:[.54,0,0x795039],glaze_trim:[.48,0],
  metal_aged:[.5,.54],brick_base:[.79,0],stair:[.76,0],
  quay_leaf:[.8,0],quay_mud:[.69,0],quay_twill:[.818,0],quay_lime:[.866,0],quay_ceramic:[.337,0],
  guest_glow:[.7,0],lotus_coal:[.86,0],fish_skin:[.31,.07],fish_water:[.196,.04],fish_wet:[.38,0],
  temple_wood:[.63,0],temple_paint:[.74,0],imperial_wood:[.56,0],roof_glaze:[.45,0],
  tavern_wood:[.65,0],tavern_silk:[.69,0],court_silk:[.72,0],bridge_wood:[.68,0],bridge_rope:[.83,0],bridge_silk:[.66,0],
  fan_wall:[.83,0,0x887766],votive_relief:[.76,0,0x887766],fan_trim:[.78,0]
}

export function surfaces(){
  const palette={}
  for(const [name,[roughness,metalness,color=0xffffff]] of Object.entries(finishes))
    palette[name]=new MeshStandardMaterial({name,vertexColors:true,roughness,metalness,color})
  palette.bridge_silk.emissive.setHex(0x8f3a12)
  palette.bridge_silk.emissiveIntensity=.37
  palette.guest_glow.emissive.setHex(0xff6014)
  palette.guest_glow.emissiveIntensity=.085
  palette.lotus_coal.emissive.setHex(0xff4610)
  palette.lotus_coal.emissiveIntensity=.43
  palette.quay_leaf.side=DoubleSide
  palette.fish_wet.transparent=true
  palette.fish_wet.depthWrite=false
  return palette
}

export function grainKind(name){
  if(name==='quay_twill')return 'twill'
  if(name==='quay_lime')return 'lime'
  return ['glaze_trim','brick_base','stair','fan_trim','roof_glaze','quay_mud'].includes(name)?'stone':
    ['imperial_wood','tavern_wood','temple_wood','bridge_wood'].includes(name)?'elm':null
}

export function prepareGrain(tex,kind){
  tex.colorSpace=SRGBColorSpace
  tex.flipY=false
  tex.anisotropy=4
  tex.wrapS=tex.wrapT=RepeatWrapping
  tex.repeat.setScalar(kind==='twill'?2.1:kind==='stone'?1.56:1.13)
  tex.needsUpdate=true
}

export function applyGrain(m,kind,map){
  m.map=map
  // Linear mean of the existing 2048 × 1024 Bian twill. Preserve the dye
  // colour in the GLB while bringing back the warp, weft and snags.
  const [r,g,b]=kind==='twill'?[.43661,.289742,.150094]:means[kind]
  m.color.setRGB(1/r,1/g,1/b)
  m.needsUpdate=true
}

export function applyRelief(palette,wallSlots,map,normalMap,roughnessMap){
  map.colorSpace=SRGBColorSpace
  for(const t of [map,normalMap,roughnessMap]){
    if(!t)continue
    t.flipY=false
    t.wrapS=t.wrapT=RepeatWrapping
    t.anisotropy=4
    t.needsUpdate=true
  }
  for(const [name,strength] of wallSlots){
    const m=palette[name]
    m.color.set(0xffffff)
    m.map=map
    if(normalMap){
      m.normalMap=normalMap
      m.normalScale.set(strength,-strength)
    }
    if(roughnessMap){
      m.roughness=1
      m.roughnessMap=roughnessMap
    }
    m.needsUpdate=true
  }
}
