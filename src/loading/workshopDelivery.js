import {workshopCellar} from '../capital/workshopCellar.js'
import {workshopStairs} from '../capital/workshopStairs.js'
import {BufferAttribute,InterleavedBuffer,InterleavedBufferAttribute,DoubleSide,MeshStandardMaterial,RepeatWrapping,SRGBColorSpace,Texture} from 'three'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {decodeWorkshop} from './workshops.js'
import {workshopRoofs} from '../capital/workshopRoofs.js'
import {workshopBatch} from './workshopStream.js'
import {expand,unpack} from './archive.js'
import {workshopURL} from '../workshops/files.js'
import {workshopLots} from '../workshops/addresses.js'
import {workshopCollisions} from '../workshops/contacts.js'
import {workshopImages} from '../workshops/textures.js'

const levels=['model.glb','lod1.glb','lod2.glb']
const reviewed={received:true,approved:true}

// r185 creates three vertex buffers for the same 40-byte meshopt record:
// one per component type. Split by type before upload, preserving all bits.
function splitWorkshopStreams(g){
  const a=g.attributes,p=a.position
  if(!p?.isInterleavedBufferAttribute||Object.keys(a).length!==5)return
  const layout=(attr,type,stride,size,offset,normalized)=>
    attr?.isInterleavedBufferAttribute&&attr.array instanceof type&&attr.data.stride===stride&&
    attr.array.buffer===p.array.buffer&&attr.array.byteOffset===p.array.byteOffset&&
    attr.itemSize===size&&attr.offset===offset&&attr.count===p.count&&attr.normalized===normalized
  if(!layout(p,Float32Array,10,3,0,false)||!layout(a.uv,Float32Array,10,2,7,false)||
     !layout(a.normal,Int16Array,20,3,6,true)||!layout(a.tangent,Int16Array,20,4,10,true)||
     !layout(a.color,Uint8Array,40,4,36,true))return
  const count=p.count,src=new Uint32Array(p.array.buffer,p.array.byteOffset,count*10)
  const floats=new Uint32Array(count*5),shorts=new Uint32Array(count*4),colors=new Uint32Array(count)
  for(let i=0;i<count;i++){
    const v=i*10,f=i*5,s=i*4
    floats[f]=src[v]
    floats[f+1]=src[v+1]
    floats[f+2]=src[v+2]
    floats[f+3]=src[v+7]
    floats[f+4]=src[v+8]
    shorts[s]=src[v+3]
    shorts[s+1]=src[v+4]
    shorts[s+2]=src[v+5]
    shorts[s+3]=src[v+6]
    colors[i]=src[v+9]
  }
  const f=new InterleavedBuffer(new Float32Array(floats.buffer),5)
  const s=new InterleavedBuffer(new Int16Array(shorts.buffer),8)
  g.setAttribute('position',new InterleavedBufferAttribute(f,3,0))
  g.setAttribute('uv',new InterleavedBufferAttribute(f,2,3))
  g.setAttribute('normal',new InterleavedBufferAttribute(s,3,0,true))
  g.setAttribute('tangent',new InterleavedBufferAttribute(s,4,4,true))
  g.setAttribute('color',new BufferAttribute(new Uint8Array(colors.buffer),4,true))
}

export async function decodeWorkshopLOD(bytes,lot,level){
  const model=await decodeWorkshop(bytes,lot,new Map(),(loader,doc)=>{
    const expected=lot.levels[level]
    if(!expected||doc.materials.length!==expected.length)throw Error(lot.id+' material count')
    const slots=expected.map((name,i)=>{
      const slot=name+'-'+level,m=doc.materials[i],p=m.pbrMetallicRoughness
      const paths=workshopImages[slot]
      const ref=t=>doc.images[doc.textures[t.index].source].uri
      if(name!==m.name||!paths||ref(p.baseColorTexture)!==paths[0]||
        (level!==2&&(ref(m.normalTexture)!==paths[1]||ref(m.occlusionTexture)!==paths[2]||
          ref(p.metallicRoughnessTexture)!==paths[2])))throw Error(lot.id+' image set '+slot)
      return slot
    })
    const listed=new Set(slots.flatMap(slot=>workshopImages[slot]))
    if(doc.images.some(img=>!listed.has(img.uri)))throw Error(lot.id+' unlisted image')
    loader.setMeshoptDecoder(MeshoptDecoder)
    loader.register(()=>({
      name:'BLADE_local_workshop',
      loadMaterial(index){
        return Promise.resolve(new MeshStandardMaterial({name:slots[index],vertexColors:true}))
      }
    }))
  })
  model.traverse(o=>{if(o.isMesh)splitWorkshopStreams(o.geometry)})
  return model
}

async function readFile(key,signal){
  const response=await fetch(workshopURL(key),{signal})
  if(!response.ok)throw Error(key+' HTTP '+response.status)
  return key.startsWith('B')?unpack(await expand(response)):response.blob()
}

const bitmap=blob=>createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'})

// One texture per distinct source. The three linear ARM channels live on the
// same UV set and share a single sampler/image across all three PBR inputs.
export async function workshopFinish(key,bytes,decodeImage=bitmap,signal){
  signal?.throwIfAborted()
  // Slice the fetched Blob directly. Only its length table needs a JS buffer.
  // Offline callers can still supply an existing Uint8Array view.
  const paths=workshopImages[key],packed=bytes instanceof Blob
  const size=packed?bytes.size:bytes.length
  const view=packed?new DataView(await bytes.slice(0,12).arrayBuffer()):
    new DataView(bytes.buffer,bytes.byteOffset,size)
  const images=[]
  let offset=12
  try{
    for(const [i,path] of paths.entries()){
      signal?.throwIfAborted()
      const length=view.getUint32(i*4,true)
      if(!length||offset+length>size)throw Error('Truncated workshop map '+path)
      const type=path.endsWith('.png')?'image/png':'image/jpeg'
      const blob=packed?bytes.slice(offset,offset+length,type):new Blob([bytes.subarray(offset,offset+length)],{type})
      const map=new Texture(await decodeImage(blob,path))
      images.push(map)
      signal?.throwIfAborted()
      offset+=length
      map.name=path
      map.wrapS=map.wrapT=RepeatWrapping
      map.flipY=false
      if(i===0)map.colorSpace=SRGBColorSpace
      map.needsUpdate=true
    }
    if(offset!==size)throw Error('Unexpected texture length '+key)
    const [map,normalMap,arm]=images
    const m=new MeshStandardMaterial({
      name:key,vertexColors:true,side:DoubleSide,map,normalMap:normalMap??null,
      aoMap:arm??null,roughnessMap:arm??null,metalnessMap:arm??null,
      roughness:arm?1:.8,metalness:arm?1:0,alphaTest:key.startsWith('M24-')?.5:0
    })
    m.userData.wardSurface=true
    return m
  }catch(error){
    for(const map of images){map.dispose();map.image?.close?.()}
    throw error
  }
}

export function workshopQuarter(scene,{lots=workshopLots,resource,decodeImage,report}={}){
  let prepare=m=>m
  // Shared reads can outlive any one site, but never the whole quarter.
  const lifetime=new AbortController()
  const read=resource??((key,signal=lifetime.signal)=>readFile(key,signal))
  const materials=new Map(),models=new Map()
  async function load(key){
    lifetime.signal.throwIfAborted()
    const source=await workshopFinish(key,await read(key),decodeImage,lifetime.signal)
    // The converter may discard maps (clay) or reuse only their images.
    // Transfer exactly the resources the pool can see on the final material.
    const maps=[source.map,source.normalMap,source.aoMap].filter(Boolean)
    let material
    try{
      lifetime.signal.throwIfAborted()
      const converted=await prepare(source)
      if(!converted?.isMaterial)throw Error(key+' invalid workshop finish')
      material=converted
      return material
    }finally{
      if(material!==source)source.dispose()
      const kept=material?Object.values(material).filter(t=>t?.isTexture):[]
      for(const map of maps)if(!kept.includes(map)){
        map.dispose()
        if(!kept.some(t=>t.image===map.image))map.image?.close?.()
      }
    }
  }
  for(const lot of lots){
    const slots=new Map()
    for(const [level,names] of lot.levels.entries())for(const name of names){
      const key=name+'-'+level
      slots.set(key,key)
      if(!materials.has(key))materials.set(key,{...reviewed,load})
    }
    models.set(lot.id,{...reviewed,w:lot.w,d:lot.d,collision:workshopCellar(lot.id,workshopStairs(lot.id,workshopCollisions[lot.id])),slots})
  }
  const batch=workshopBatch(scene,{
    sites:lots.map(lot=>({approved:true,lot})),models,materials,report,
    read:(id,name,signal)=>read(id+'-'+levels.indexOf(name),signal),
    decode:decodeWorkshopLOD
  })
  for(const lot of lots)if(batch.entrances.has(lot.id))batch.contacts.push(...workshopRoofs(lot))
  return {...batch,prepare(convert){prepare=convert},dispose(){batch.dispose();lifetime.abort()}}
}
