import {marketRoof,marketShell} from './shopLod.js'
import * as T from 'three'
import {SurfaceLoader} from '../../loading/surfaceLoader.js'
import {loadMarketPack} from '../../loading/marketPack.js'

const images={
  '4041efd712c0':new URL('./hanging.webp',import.meta.url),
  patina:new URL('./patina.webp',import.meta.url),
  e127a603d28f:new URL('./tile.webp',import.meta.url),
  e51cb9cfbdf0:new URL('../../surfaces/quarry-color.webp',import.meta.url),
  a254542d9d97:new URL('../../surfaces/quarry-normal.webp',import.meta.url),
  '64cc6ef97f4d':new URL('../../surfaces/cycles/bian-elm-normal.webp',import.meta.url),
  '7d852dab38f1':new URL('../../surfaces/cycles/bian-elm-color.webp',import.meta.url),
  a55a1fff9432:new URL('../../surfaces/cycles/bian-twill-color.webp',import.meta.url),
  fd167340d007:new URL('../../surfaces/cycles/lime-color.webp',import.meta.url),
  ed17c4acab2a:new URL('../../surfaces/court/landscape.webp',import.meta.url),
  b1190c86e9a1:new URL('../../surfaces/court/wall.webp',import.meta.url)
}

export async function loadMarketShops(){
  const models=await loadMarketPack(new URL('./shops.bin',import.meta.url))
  const textures=new Map(),materials=new Map(),loader=new SurfaceLoader()
  async function texture(key,data=false){
    if(!key)return null
    if(!textures.has(key))textures.set(key,loader.loadAsync(images[key].href).then(map=>{
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.anisotropy=4
      if(!data)map.colorSpace=T.SRGBColorSpace
      return map
    }))
    return textures.get(key)
  }
  let roof
  return Promise.all(models.map(async({name,parts})=>{
    const group=new T.Group()
    group.name='青石市·'+name
    for(const {part:{kind,tex,normal}} of parts){
      const id=kind+tex
      if(!materials.has(id))materials.set(id,Promise.all([texture(tex),texture(normal,true)]).then(([map,normalMap])=>{
        const m=new T.MeshStandardMaterial({map,normalMap,roughness:kind==='sign'?.69:.87,vertexColors:true,side:T.DoubleSide})
        m.normalScale.setScalar(kind==='wood'?.31:.48)
        if(kind==='sign'||kind==='wood')m.userData.arcade=kind
        if(kind==='lantern'){
          m.emissive.setHex(0xffd49a)
          m.emissiveIntensity=.43
        }
        return m
      }))
    }
    for(const {g,part:{kind,tex,transform,roof:isRoof}} of parts){
      // Hang the complete engraved panel in front of the lintel.
      if(kind==='sign')g.translate(0,-.07,.28)
      const mesh=new T.Mesh(g,await materials.get(kind+tex))
      if(transform){
        mesh.matrixAutoUpdate=false
        mesh.matrix.fromArray(transform)
      }
      mesh.castShadow=mesh.receiveShadow=true
      if(isRoof)mesh.userData.marketRoof=true
      group.add(mesh)
    }
    const plain=await materials.get('base')
    roof??=marketRoof(plain)
    const cover=roof.clone()
    cover.matrixAutoUpdate=false
    cover.matrix.copy(group.children.find(m=>m.userData.marketRoof).matrix)
    const shell=marketShell(plain,group.name,cover.matrix)
    group.userData.lod={cover,shell}
    return group
  }))
}
