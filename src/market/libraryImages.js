import {Texture} from 'three'

// One owner per parsed root, including while it is loading. Neither cache holds
// a GLTF result, parser or root. A SkeletonUtils clone borrows its prototype's
// materials and must be retired before the prototype.
const owners=new WeakMap(),images=new Map()

function exactKey(bytes,domain){
  // Non-secure HTTP has no SubtleCrypto. Compare live bufferView slices only,
  // never trust file names, lengths or a short hash as proof of equality.
  const view=new Uint8Array(bytes)
  for(const [key,entry] of images){
    if(entry.domain===domain&&key.length===view.length&&view.every((v,i)=>v===key[i]))return key
  }
  return view
}

async function acquire(owner,parser,source,url){
  const loader=parser.textureLoader
  const bytes=await parser.getDependency('bufferView',source.bufferView)
  if(owner.closed)return null
  const domain=source.mimeType+(loader.isImageBitmapLoader?':bitmap':':image')
  const subtle=globalThis.crypto?.subtle
  const key=subtle?domain+':'+new Uint8Array(await subtle.digest('SHA-256',bytes)).join('.'):exactKey(bytes,domain)
  if(owner.closed)return null

  let entry=images.get(key)
  if(!entry){
    entry={key,domain,refs:0,variants:new Map()}
    // Keep GLTFLoader's choice of ImageBitmapLoader vs TextureLoader and its
    // decode options. Simultaneous parses await the same in-flight decode.
    entry.ready=loader.loadAsync(url).then(value=>{
      entry.image=loader.isImageBitmapLoader?value:value.image
      if(!entry.refs)retire(entry)
      return entry.image
    },error=>{
      images.delete(key)
      throw error
    })
    images.set(key,entry)
  }
  if(!owner.images.has(entry)){
    entry.refs++
    owner.images.add(entry)
  }
  const image=await entry.ready
  if(owner.closed)return null
  const texture=new Texture(image)
  texture.needsUpdate=true
  return texture
}

function retire(entry){
  images.delete(entry.key)
  entry.image.close?.()
}

function imagePlugin(owner,parser){
  return {
    name:'BladeLibraryImages',
    loadTexture(index){
      const id=parser.json.textures[index].source,source=parser.json.images?.[id]
      if(source?.bufferView===undefined||!['image/jpeg','image/png'].includes(source.mimeType))return null
      if(owner.closed)return Promise.resolve(null)
      // r185 creates/revokes the blob URL and applies sampler, mip and metadata.
      // Its failure path swallows image errors, so restore rejection explicitly.
      let failure
      return parser.loadTextureImage(index,id,{
        load(url,done,progress,fail){
          acquire(owner,parser,source,url).then(texture=>done(texture??new Texture()),error=>{
            failure=error
            URL.revokeObjectURL(url)
            fail(error)
          })
        }
      }).then(texture=>{
        if(!texture)throw failure??new Error('角色贴图载入失败 '+source.name)
        return texture
      })
    }
  }
}

// Compare after assignTexture has applied the slot's color space, UV channel
// and KHR_texture_transform. Never hand a pooled texture back to the parser.
function textureKey(t){
  return JSON.stringify([t.colorSpace,t.channel,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,
    t.generateMipmaps,t.anisotropy,t.flipY,t.premultiplyAlpha,t.unpackAlignment,t.format,t.internalFormat,
    t.type,t.normalized,t.offset,t.repeat,t.center,t.rotation,t.matrixAutoUpdate,t.matrix.elements,t.userData])
}

function shareMaterials(owner,scene){
  const byImage=new Map([...owner.images].map(entry=>[entry.image,entry]))
  scene.traverse(o=>{
    if(!o.material)return
    for(const m of [o.material].flat()){
      if(owner.materials.has(m))continue
      owner.materials.add(m)
      for(const [slot,t] of Object.entries(m)){
        if(!t?.isTexture)continue
        const entry=byImage.get(t.image)
        if(!entry)continue // Existing custom loader/plugin retains ownership.
        const key=textureKey(t)
        let variant=entry.variants.get(key)
        if(!variant){
          variant={entry,key,texture:t,refs:0}
          entry.variants.set(key,variant)
        }
        if(!owner.variants.has(variant)){
          owner.variants.add(variant)
          variant.refs++
        }
        m[slot]=variant.texture
      }
    }
  })
}

function dropImages(owner){
  if(owner.closed)return
  owner.closed=true
  for(const variant of owner.variants)if(--variant.refs===0){
    variant.entry.variants.delete(variant.key)
    variant.texture.dispose()
  }
  for(const entry of owner.images)if(--entry.refs===0&&entry.image)retire(entry)
  owner.variants.clear()
  owner.images.clear()
}

function disposeRoot(scene,owner){
  const resources=owner.materials
  // Motion can replace geometry, and the city converts materials to Nodes.
  // Dispose both sets of materials without walking into city-owned maps.
  scene.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    if(o.skeleton)resources.add(o.skeleton)
    if(o.material)for(const m of [o.material].flat())resources.add(m)
  })
  for(const resource of resources)resource.dispose()
  resources.clear()
  dropImages(owner)
}

export function releaseLibraryModel(asset){
  const scene=asset?.scene??asset,owner=owners.get(scene)
  if(!owner)return
  owners.delete(scene)
  disposeRoot(scene,owner)
}

export async function loadLibraryModel(loader,url,{signal}={}){
  signal?.throwIfAborted()
  const owner={images:new Set(),variants:new Set(),materials:new Set(),closed:false}
  let request=loader
  if(loader.pluginCallbacks&&loader.register){
    // A shared GLTFLoader may concurrently load the horse or another actor.
    // Isolate just this request's plugin list. Keep pre-registered handlers first.
    request=Object.create(loader)
    request.pluginCallbacks=[...loader.pluginCallbacks]
    request.register(parser=>imagePlugin(owner,parser))
  }
  let scene,abort
  try{
    const pending=request.loadAsync(url).then(result=>{
      if(owner.closed){
        disposeRoot(result.scene,owner)
        return
      }
      scene=result.scene
      return result.animations
    })
    const animations=signal?await Promise.race([pending,new Promise((_,reject)=>{
      abort=()=>reject(signal.reason)
      signal.addEventListener('abort',abort,{once:true})
      if(signal.aborted)abort()
    })]):await pending
    signal?.throwIfAborted()
    shareMaterials(owner,scene)
    owners.set(scene,owner)
    return {scene,animations}
  }catch(error){
    if(scene)disposeRoot(scene,owner)
    else dropImages(owner)
    throw error
  }finally{
    if(abort)signal.removeEventListener('abort',abort)
  }
}
