// Optional r185 experiment. Capture the last real planar pass, then use
// spare frames on dry approaches to prepare one unseen node graph at a time.
// No scene draw, command submission, resident page load or texture upload.
export function bankGraphs(renderer,scene,mirror){
  let known=new WeakSet()
  let target,lights,context,clip,cursor=0
  const stats={checked:0,prepared:0,passes:0}
  function capture(list,light){
    if(!list.length||renderer.getMRT()||!renderer.getRenderTarget())return
    if(context!==renderer._currentRenderContext||lights!==light)known=new WeakSet()
    context=renderer._currentRenderContext
    lights=light
    target=renderer.getRenderTarget()
    clip=list[0].clippingContext
    stats.passes++
  }
  function step(list,once=false){
    if(!target||!context||!lights||!list.length)return
    const stop=performance.now()+1
    const saved=renderer._currentRenderContext,rt=renderer.getRenderTarget(),mrt=renderer.getMRT()
    const face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    try{
      renderer.setRenderTarget(target)
      renderer.setMRT(null)
      renderer._currentRenderContext=context
      const cache=renderer._nodes.nodeBuilderCache
      for(let i=0;i<Math.min(48,list.length);i++){
        if(cursor>=list.length){if(once)break;cursor=0}
        const {object:o,material:m,group}=list[cursor++]
        if(known.has(o)||group||!o.isMesh||o.material!==m||!o.layers.test(mirror.layers)||
           o.isBatchedMesh||o.isSkinnedMesh||o.morphTargetInfluences||o.geometry.indirect||
           !o.visible||!o.count||!m.visible||m.transparent||o.userData.skylineBatch)continue
        known.add(o)
        const mesh=renderer.rigidDraw(o)??o
        const ro=renderer._objects.get(mesh,mesh.material,scene,mirror,lights,context,clip,null)
        const size=cache.size
        ro.getNodeBuilderState()
        stats.checked++
        if(cache.size>size){stats.prepared++;break}
        if(performance.now()>=stop)break
      }
    }finally{
      renderer._currentRenderContext=saved
      renderer.setRenderTarget(rt,face,level)
      renderer.setMRT(mrt)
    }
  }
  // An empty water footprint can still allocate a real target. Its
  // opaque list already contains reflected candidates before dispatch
  // clips them. Copy references only, since Three reuses the list items.
  let pending=null,remaining=0
  function seed(list){
    if(stats.passes!==1||!target)return
    const seen=new Set()
    pending=[]
    for(const {object,material,group} of list){
      if(group||object.isInstancedMesh||!object.isMesh||object.material!==material||
         material.transparent||!material.visible||!object.visible)continue
      const key=material.id*2+Number(!!object.receiveShadow)
      if(seen.has(key))continue
      seen.add(key)
      pending.push({object,material})
      if(pending.length===128)break
    }
    cursor=0
    remaining=64
    stats.candidates=pending.length
    stats.seedMs=0
  }
  function advance(){
    if(!pending)return
    if(stats.passes!==1||remaining--<=0||cursor>=pending.length){
      pending=null
      return
    }
    const start=performance.now()
    step(pending,true)
    stats.seedMs+=performance.now()-start
  }
  // The first empty mirror only knows the original arrival direction.
  // During a dry stretch the eye list already contains the next street's
  // visible materials. Borrow that list for one bounded step, never retain
  // a render item or interfere with the seed/approach cursors.
  let dryCursor=0,frames=0
  function approach(list,dry){
    advance()
    if(!dry||pending||!target||!list.length||++frames%3)return
    const saved=cursor
    cursor=dryCursor
    const n=stats.prepared
    try{step(list)}
    finally{
      dryCursor=cursor
      cursor=saved
      stats.dryPrepared=(stats.dryPrepared??0)+stats.prepared-n
    }
  }
  return {capture,step,seed,advance,approach,stats}
}
