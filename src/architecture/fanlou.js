import {fanlouMaterials} from './fanlouMaterials.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {expand,unpack} from '../loading/archive.js'

export async function loadFanlou(reflection){
  const [model,distant]=await Promise.all([
    fetch(new URL('./fanlou.bin',import.meta.url)),
    fetch(new URL('./fanlou-distance.bin',import.meta.url))
  ].map(async request=>{
    const response=await request
    if(!response.ok)throw new Error('樊楼模型加载失败 '+response.status)
    return expand(response)
  }))
  return parseFanlou(model,reflection,distant)
}

// Decode the same image-free GLB for the browser and the Node light baker.
// Retain shared meshes (columns, bracket sets and lamps) for city instancing.
export async function parseFanlou(compressed,reflection,distant){
  const bytes=unpack(compressed)
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  scene.updateMatrixWorld(true)
  const parts=[], seen=new Set()
  scene.traverse(obj=>{
    if(!obj.isMesh)return
    const {geometry,material}=obj
    if(!seen.has(geometry)){
      seen.add(geometry)
      const {position,uv}=geometry.attributes
      const colors=new Float32Array(position.count*3)
      for(let i=0;i<position.count;i++){
        material.color.toArray(colors,3*i)
        // glTF starts at the top. Our shared canvas/stone maps start below.
        uv.setY(i,1-uv.getY(i))
      }
      geometry.setAttribute('color',new T.BufferAttribute(colors,3))
    }
    const name=obj.parent===scene?obj.name:obj.parent.name
    parts.push({geometry,slot:material.name.split('.')[0],matrix:obj.matrixWorld,name})
  })
  if(distant){
    const raw=unpack(distant),view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
    const geometries=[...seen]
    for(let at=0;at<raw.byteLength;){
      const g=geometries[view.getUint32(at,true)]
      const sourceCount=view.getUint32(at+4,true),count=view.getUint32(at+8,true)
      at+=12
      if(!g||g.userData.farIndex||g.index.count!==sourceCount||!count||count>=sourceCount||
         count%3||at+count*2>raw.byteLength)throw Error('樊楼远景索引与原模型不匹配')
      const ids=new Uint16Array(raw.buffer,raw.byteOffset+at,count)
      g.userData.farIndex=new T.BufferAttribute(ids,1)
      at+=count*2
    }
  }
  return function assemble(group,shared,raisedPorch=false){
    const materials=fanlouMaterials(shared,reflection)
    for(const {geometry,slot,matrix,name} of parts){
      // The entrance canopy is replaced by a full music gallery. Retain
      // the original tablet, threshold and beams below its deck.
      if(raisedPorch&&name.includes('门庑檐'))continue
      if(!materials[slot])throw new Error('Unknown Fanlou slot '+slot)
      const inscription=slot==='gilt'&&/^贴金.*[樊樓]$/.test(name)
      const part=new T.Mesh(geometry,inscription?materials.inscription:materials[slot])
      part.name=name
      part.userData.nearDetail=name.startsWith('Detail')
      matrix.decompose(part.position,part.quaternion,part.scale)
      group.add(part)
    }
  }
}
