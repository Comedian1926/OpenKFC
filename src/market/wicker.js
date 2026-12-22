import {SurfaceLoader} from '../loading/surfaceLoader.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {expand,unpack} from '../loading/archive.js'

// Poly Haven, Kuutti Siitonen, Wicker Basket 01 (CC0). The source was
// decimated in Blender with its UV islands intact. Anchor to the table top.
export async function parseWicker(compressed){
  const bytes=unpack(compressed)
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  scene.updateMatrixWorld(true)
  const mesh=scene.getObjectByProperty('isMesh',true)
  const geo=mesh.geometry.applyMatrix4(mesh.matrixWorld)
  geo.computeBoundingBox()
  const center=geo.boundingBox.getCenter(new T.Vector3())
  return geo.translate(-center.x,-geo.boundingBox.min.y,-center.z)
}

export async function loadWicker(){
  const loader=new SurfaceLoader()
  const [response,map,normalMap,arm]=await Promise.all([
    fetch(new URL('./wicker.bin',import.meta.url)),
    loader.loadAsync(new URL('./wicker-diff.webp',import.meta.url).href),
    loader.loadAsync(new URL('./wicker-nor_gl.webp',import.meta.url).href),
    loader.loadAsync(new URL('./wicker-arm.webp',import.meta.url).href)
  ])
  if(!response.ok)throw new Error('藤篮模型加载失败 '+response.status)
  const geo=await parseWicker(await expand(response))
  for(const texture of [map,normalMap,arm]){
    texture.flipY=false
    texture.anisotropy=4
  }
  map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    name:'柳编果篮',map,normalMap,normalScale:new T.Vector2(.72,.72),
    roughnessMap:arm,aoMap:arm,side:T.DoubleSide
  }))
  mesh.userData.nearDetail=true
  return mesh
}
