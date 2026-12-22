// Offline utilities for the character GLBs. Copy the existing mesh, skin,
// materials and image bytes verbatim. Replace only animation accessors.
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export async function readRig(file){
  const bytes=await readFile(file)
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  const end=20+bytes.readUInt32LE(12)
  const doc=JSON.parse(bytes.toString('utf8',20,end))
  const loader=new GLTFLoader().register(()=>({name:'skipImages',loadTexture:async()=>null}))
  const {scene,animations}=await loader.parseAsync(Uint8Array.from(bytes).buffer,'')
  scene.updateMatrixWorld(true)
  return {scene,animations,doc,bin:bytes.subarray(end+8)}
}

export async function writeRig(file,rig,clips,skeletonOnly=false){
  const {scene,bin}=rig
  const doc=structuredClone(rig.doc)
  assert.equal(doc.buffers.length,1)
  // Tripo stores animation tracks after the skin. Refuse to truncate a
  // model if its streams have been interleaved by a different exporter.
  if(doc.animations?.length){
    const first=Math.min(...doc.animations.flatMap(a=>a.samplers.flatMap(s=>[s.input,s.output])))
    const view=doc.accessors[first].bufferView
    assert.ok(doc.skins.every(s=>s.inverseBindMatrices<first)&&doc.accessors.slice(0,first).every(a=>a.bufferView<view))
    assert.ok(doc.images.every(i=>i.bufferView<view))
    doc.accessors.length=first
    doc.bufferViews.length=view
  }
  doc.animations=[]
  const chunks=[]
  let offset=0
  function append(b){
    chunks.push(b)
    offset+=b.length
    const padding=(4-offset%4)%4
    if(padding)chunks.push(Buffer.alloc(padding))
    offset+=padding
  }
  function accessor(values,type,bounds={}){
    const data=Buffer.from(new Float32Array(values).buffer)
    const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:data.length})-1
    append(data)
    return doc.accessors.push({bufferView,componentType:5126,type,count:values.length/({SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[type]),...bounds})-1
  }
  if(skeletonOnly){
    const skin=doc.skins[0],bind=doc.bufferViews[doc.accessors[skin.inverseBindMatrices].bufferView]
    const nodes=doc.nodes,indices=new Map(skin.joints.map((id,i)=>[id,i]))
    doc.nodes=skin.joints.map(id=>{
      const node=nodes[id]
      if(node.children)node.children=node.children.map(c=>indices.get(c))
      return node
    })
    doc.scenes=[{nodes:[indices.get(nodes.findIndex(n=>n.name==='Root'))]}]
    doc.scene=0
    for(const key of ['images','samplers','materials','textures','meshes'])delete doc[key]
    doc.accessors=[]
    doc.bufferViews=[]
    skin.joints=skin.joints.map((_,i)=>i)
    skin.skeleton=doc.scenes[0].nodes[0]
    skin.inverseBindMatrices=accessor(new Float32Array(bin.buffer,bin.byteOffset+(bind.byteOffset??0),skin.joints.length*16),'MAT4')
  }else{
    const end=Math.max(...doc.bufferViews.map(v=>(v.byteOffset??0)+v.byteLength))
    append(bin.subarray(0,end))
  }
  const indices=new Map(doc.nodes.map((node,i)=>[node.name,i]))
  for(const {name,times,tracks,extras} of clips){
    const input=accessor(times,'SCALAR',{min:[0],max:[Math.fround(times.at(-1))]})
    const channels=[],samplers=[]
    for(const [key,values] of Object.entries(tracks)){
      const [bone,path]=key.split('.'),node=indices.get(bone)
      assert.ok(node!=null&&values.every(Number.isFinite),key)
      const n=doc.nodes[node]
      if(n.matrix){
        const joint=scene.getObjectByName(bone)
        n.translation=joint.position.toArray()
        n.rotation=joint.quaternion.clone().normalize().toArray()
        n.scale=joint.scale.toArray()
        delete n.matrix
      }
      const output=accessor(values,path==='rotation'?'VEC4':'VEC3')
      channels.push({sampler:samplers.length,target:{node,path}})
      samplers.push({input,output})
    }
    doc.animations.push({name,channels,samplers,extras})
  }
  doc.buffers=[{byteLength:offset}]
  const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32)
  json.copy(padded)
  const header=Buffer.alloc(20),data=Buffer.alloc(8)
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+padded.length+offset,8)
  header.writeUInt32LE(padded.length,12);header.write('JSON',16)
  data.writeUInt32LE(offset);data.write('BIN',4)
  await writeFile(file,Buffer.concat([header,padded,data,...chunks]))
}
