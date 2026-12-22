import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {loadCityLibrary} from '../src/market/cityLibrary.js'

export function cityModels(crowd=true){
  const loader=new GLTFLoader().register(()=>({name:'skipImages',loadTexture:async()=>null}))
  const files={async loadAsync(url){
    const bytes=await readFile(new URL(url))
    return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  }}
  return loadCityLibrary(crowd,files)
}
