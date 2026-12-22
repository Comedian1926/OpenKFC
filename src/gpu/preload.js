import {RGBAFormat,UnsignedByteType} from 'three'

// These three images stalled the first bend traversal. Gather references
// during the existing material conversion and leave KTX2 uploads alone.
export function crossingMaps(material,targets){
  if(material.name==='街铺·雕漆嵌彩'){
    if(material.map&&!material.map.isCompressedTexture)targets.add(material.map)
    if(material.normalMap)targets.add(material.normalMap)
  }else if(material.name==='虹桥·锦绸'&&material.map)targets.add(material.map)
}

export function stageCrossing(renderer,log,targets){
  const ready=[...targets].filter(t=>t.version>0&&t.image?.width>0&&t.image?.height>0)
  if(ready.length)stageTextures(renderer,log,'crossing',ready)
  targets.clear()
}

// Submit immutable textures before the first shadow and mirror passes.
// Never wait for the GPU on the startup path. The diagnostic fence is
// recorded independently of the callback that builds the next city block.
export function stageTextures(renderer,log,key,textures){
  if(!renderer.backend.isWebGPUBackend)return
  const at=performance.now()
  for(const texture of textures)renderer.initTexture(texture)
  if(!log)return
  const submit=performance.now()-at
  const bytes=textures.reduce((sum,{image})=>
    sum+(image.data?.byteLength??image.width*image.height*4),0)
  const row=log[key]={bytes,at,submit}
  renderer.backend.device.queue.onSubmittedWorkDone().then(()=>{
    row.completed=performance.now()
  },()=>{row.failed=true})
}

// Off-camera finishes already owned by the city can trigger an external
// image copy in the middle of a large turn. Submit at most one ready,
// immutable image before a frame. Leave streamed pages and live maps alone.
export function turnImages(renderer,limit=32*1024*1024){
  const seen=new WeakSet(),disposed=new WeakSet(),queue=[]
  const discard=event=>disposed.add(event.target)
  const stats={candidates:0,staged:0,resident:0,skipped:0,baseBytes:0}
  let frame=0,cursor=0
  function add(material){
    for(const key of ['map','normalMap','roughnessMap','aoMap','alphaMap','emissiveMap']){
      const t=material[key],image=t?.image
      if(!t?.isTexture||!image||seen.has(t)||t.isVideoTexture||t.isDataTexture||t.isCompressedTexture||
        t.format!==RGBAFormat||t.type!==UnsignedByteType||t.isRenderTargetTexture||t.isCubeTexture||t.isDepthTexture||t.isFramebufferTexture||
        t.isArrayTexture||t.is3DTexture||image.data||!t.version||image.complete===false||
        !(t.isCanvasTexture||image.tagName==='IMG'||typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap))continue
      const bytes=image.width*image.height*4
      if(!(bytes>0&&bytes<=4194304))continue
      seen.add(t)
      t.addEventListener('dispose',discard)
      stats.candidates++
      queue.push({t,image,version:t.version,bytes})
    }
  }
  function step(){
    if(cursor===queue.length||++frame<8||frame%4)return
    for(let i=0;i<16&&cursor<queue.length;i++){
      const {t,image,version,bytes}=queue[cursor]
      queue[cursor++]=null
      t.removeEventListener('dispose',discard)
      if(disposed.has(t)){stats.skipped++;continue}
      if(renderer._textures.has(t)){stats.resident++;continue}
      if(t.version!==version||t.image!==image||image.complete===false||
        image.width*image.height*4!==bytes||stats.baseBytes+bytes>limit){stats.skipped++;continue}
      renderer.initTexture(t)
      stats.staged++
      stats.baseBytes+=bytes
      break
    }
  }
  return {add,step,stats}
}
