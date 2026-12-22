import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {AnimationMixer,LinearMipmapLinearFilter,NearestFilter,NoColorSpace,SRGBColorSpace} from 'three'
import {MeshStandardNodeMaterial} from 'three/webgpu'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {loadLibraryModel,releaseLibraryModel} from '../src/market/libraryImages.js'

async function modelURL(t,name){
  const data=await readFile(new URL('../src/market/library/'+name+'.glb',import.meta.url))
  const url=URL.createObjectURL(new Blob([data]))
  t.after(()=>URL.revokeObjectURL(url))
  return url
}

// Use GLTFLoader, FileLoader and ImageBitmapLoader with real embedded bytes.
// Node lacks the browser bitmap decoder, so count calls and close() per image.
function bitmaps(t,decode){
  const images=[]
  const globals={self:globalThis,ProgressEvent:class {},async createImageBitmap(blob,options){
    assert.equal(options.premultiplyAlpha,'none')
    assert.equal(options.colorSpaceConversion,'none')
    const data=Buffer.from(await blob.arrayBuffer())
    assert.equal(data.readUInt16BE(0),blob.type==='image/png'?0x8950:0xffd8)
    await decode?.(blob)
    const image={hash:createHash('sha256').update(data).digest('hex'),closed:0,close(){this.closed++}}
    images.push(image)
    return image
  }}
  for(const [name,value] of Object.entries(globals)){
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value,configurable:true})
    t.after(()=>original?Object.defineProperty(globalThis,name,original):delete globalThis[name])
  }
  return images
}

function surface({scene}){
  return scene.getObjectsByProperty('isMesh',true).find(o=>o.material.normalMap)
}
function disposals(resource){
  let count=0
  resource.addEventListener('dispose',()=>count++)
  return ()=>count
}

test('concurrent Chinese GLBs reuse identical maps through Nodes conversion and retire on last exit',async t=>{
  const images=bitmaps(t),loader=new GLTFLoader(),plugins=loader.pluginCallbacks.slice()
  const first=await modelURL(t,'中年男子'),second=await modelURL(t,'书吏')
  const [a,b,c]=await Promise.all([first,second,second].map(url=>loadLibraryModel(loader,url)))
  assert.deepEqual(loader.pluginCallbacks,plugins)
  assert.deepEqual(Object.keys(a).sort(),['animations','scene'])
  assert.equal(a.animations.length,17)
  assert.equal(images.length,4)
  assert.equal(new Set(images.map(i=>i.hash)).size,4)
  const mesh=surface(a),ma=mesh.material,mb=surface(b).material
  assert.notEqual(ma.map,mb.map)
  assert.equal(ma.normalMap,mb.normalMap)
  assert.equal(ma.roughnessMap,mb.metalnessMap)
  assert.equal(mb.roughnessMap,mb.metalnessMap)
  assert.equal(mb.map,surface(c).material.map)
  assert.notEqual(mb,surface(c).material)
  assert.notEqual(surface(b).skeleton,surface(c).skeleton)
  assert.equal(ma.map.colorSpace,SRGBColorSpace)
  assert.equal(ma.normalMap.colorSpace,NoColorSpace)
  assert.equal(ma.map.flipY,false)
  assert.equal(ma.map.minFilter,LinearMipmapLinearFilter)
  assert.equal(ma.map.generateMipmaps,true)
  const shared=disposals(ma.normalMap),own=disposals(ma.map)
  const geometry=disposals(mesh.geometry),skeleton=t.mock.method(mesh.skeleton,'dispose')
  mesh.material=Object.assign(new MeshStandardNodeMaterial(),ma)
  const nodes=disposals(mesh.material),original=disposals(ma)
  assert.equal(mesh.material.normalMap,mb.normalMap)
  releaseLibraryModel(a.scene)
  releaseLibraryModel(a)
  assert.deepEqual([shared(),own(),original(),nodes(),geometry(),skeleton.mock.callCount()],[0,1,1,1,1,1])
  assert.equal(ma.map.image.closed,1)
  releaseLibraryModel(c)
  assert.equal(shared(),0)
  assert.equal(mb.map.image.closed,0)
  const mixer=new AnimationMixer(b.scene)
  mixer.clipAction(b.animations[0]).play()
  mixer.update(.1)
  assert.ok(b.scene.getObjectByName('Hip').position.toArray().every(Number.isFinite))
  mixer.stopAllAction()
  mixer.uncacheRoot(b.scene)
  releaseLibraryModel(b)
  assert.equal(shared(),1)
  for(let visit=1;visit<=2;visit++){
    const next=await loadLibraryModel(loader,second)
    assert.equal(images.length,4+3*visit)
    assert.equal(surface(next).material.normalMap.image.closed,0)
    releaseLibraryModel(next)
  }
  assert.ok(images.every(i=>i.closed===1))
})

test('identical image bytes can have separate color spaces, UV channels and sampler state',async t=>{
  const images=bitmaps(t),url=await modelURL(t,'书吏')
  const a=await loadLibraryModel(new GLTFLoader(),url)
  const loader=new GLTFLoader().register(({json})=>({name:'alternateUsage',beforeRoot(){
    const m=json.materials[0]
    // Exercise a distinct texture index with the same source bytes.
    const normal=json.textures[m.normalTexture.index]
    json.images.push({...json.images[normal.source]})
    json.samplers.push({minFilter:9728})
    json.textures.push({source:json.images.length-1,sampler:1})
    m.pbrMetallicRoughness.baseColorTexture={index:json.textures.length-1,texCoord:1}
  }}))
  const b=await loadLibraryModel(loader,url)
  const normal=surface(a).material.normalMap,map=surface(b).material.map
  assert.equal(images.length,3)
  assert.equal(normal.image,map.image)
  assert.notEqual(normal,map)
  assert.equal(normal.colorSpace,NoColorSpace)
  assert.equal(map.colorSpace,SRGBColorSpace)
  assert.equal(map.channel,1)
  assert.equal(map.minFilter,NearestFilter)
  assert.equal(map.generateMipmaps,false)
  const disposed=disposals(map)
  releaseLibraryModel(b)
  assert.equal(disposed(),1)
  assert.equal(normal.image.closed,0)
  releaseLibraryModel(a)
  assert.ok(images.every(i=>i.closed===1))
})

test('abort during decode rejects promptly, cleans late results and leaves the next visit usable',async t=>{
  const gate=Promise.withResolvers(),started=Promise.withResolvers(),late=Promise.withResolvers()
  let calls=0
  const images=bitmaps(t,()=>{
    if(++calls===3)started.resolve()
    return gate.promise
  })
  const loader=new GLTFLoader(),url=await modelURL(t,'中年男子')
  const controller=new AbortController()
  loader.loadAsync=async function(url){
    const result=await GLTFLoader.prototype.loadAsync.call(this,url)
    const mesh=result.scene.getObjectByProperty('isSkinnedMesh',true)
    mesh.geometry.addEventListener('dispose',late.resolve)
    return result
  }
  const pending=loadLibraryModel(loader,url,{signal:controller.signal})
  await started.promise
  controller.abort()
  await assert.rejects(pending,{name:'AbortError'})
  await assert.rejects(loadLibraryModel(loader,url,{signal:controller.signal}),{name:'AbortError'})
  gate.resolve()
  await late.promise
  assert.equal(images.length,3)
  assert.ok(images.every(i=>i.closed===1))
  const next=await loadLibraryModel(loader,url)
  assert.equal(images.length,6)
  releaseLibraryModel(next)
  assert.ok(images.every(i=>i.closed===1))
})

test('a cancelled owner leaves a concurrent decode alive, including without SubtleCrypto',async t=>{
  const crypto=Object.getOwnPropertyDescriptor(globalThis,'crypto')
  Object.defineProperty(globalThis,'crypto',{value:undefined,configurable:true})
  t.after(()=>crypto?Object.defineProperty(globalThis,'crypto',crypto):delete globalThis.crypto)
  const gate=Promise.withResolvers(),joined=Promise.withResolvers()
  const images=bitmaps(t,()=>gate.promise)
  const url=await modelURL(t,'书吏'),loader=new GLTFLoader(),controller=new AbortController()
  const create=URL.createObjectURL
  let count=0
  t.mock.method(URL,'createObjectURL',blob=>{
    // Let both parsers finish their bufferView microtasks before withdrawing.
    if(++count===6)setImmediate(joined.resolve)
    return create(blob)
  })
  const pending=loadLibraryModel(loader,url,{signal:controller.signal})
  const other=loadLibraryModel(loader,url)
  await joined.promise
  controller.abort()
  await assert.rejects(pending,{name:'AbortError'})
  gate.resolve()
  const model=await other
  assert.equal(images.length,3)
  assert.ok(images.every(i=>!i.closed))
  releaseLibraryModel(model)
  assert.ok(images.every(i=>i.closed===1))
})

test('failed embedded decode rejects the model, releases siblings and permits retry',async t=>{
  const gate=Promise.withResolvers(),started=Promise.withResolvers()
  let calls=0
  const images=bitmaps(t,async ()=>{
    const n=++calls
    if(n===4)started.resolve()
    await gate.promise
    if(n===2)throw new Error('test decoder failure')
  })
  const url=await modelURL(t,'歌姬'),loader=new GLTFLoader()
  const error=t.mock.method(console,'error',()=>{})
  const urls=new Set(),create=URL.createObjectURL,revoke=URL.revokeObjectURL
  t.mock.method(URL,'createObjectURL',blob=>{
    const id=create(blob)
    urls.add(id)
    return id
  })
  t.mock.method(URL,'revokeObjectURL',id=>{urls.delete(id);revoke(id)})
  const pending=loadLibraryModel(loader,url)
  await started.promise
  gate.resolve()
  await assert.rejects(pending,/test decoder failure/)
  const next=await loadLibraryModel(loader,url)
  assert.equal(error.mock.callCount(),1)
  assert.equal(surface(next).material.normalMap.userData.mimeType,'image/png')
  releaseLibraryModel(next)
  assert.equal(images.length,7)
  assert.ok(images.every(i=>i.closed===1))
  assert.equal(urls.size,0)
})

test('existing loader handlers and loadAsync-only adapters still work',async t=>{
  const images=bitmaps(t)
  const url=await modelURL(t,'书吏')
  const loader=new GLTFLoader().register(()=>({name:'skipImages',loadTexture:async()=>null}))
  for(const source of [loader,{loadAsync:path=>loader.loadAsync(path)}]){
    const model=await loadLibraryModel(source,url)
    assert.equal(surface(model),undefined)
    assert.equal(model.animations.length,17)
    releaseLibraryModel(model)
  }
  assert.equal(images.length,0)
})
