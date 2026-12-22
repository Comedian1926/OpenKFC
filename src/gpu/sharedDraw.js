import {Matrix4,REVISION} from 'three/webgpu'

// Only the city converter's opaque surfaces use this path. World-space
// geometry (including rigid instancing via vertex attributes) has identical
// object uniforms for each draw of one material and one TSL builder state.
// Never borrow bindings across passes, cameras, transforms or shader variants.
const identity=new Matrix4()
export const sharedSurfaces=new WeakSet()
// Masked crowns share draw uniforms, never the solid wall/depth shortcuts.
// Wind and tint are evaluated from shared time and the current vertex streams.
export const canopySurfaces=new WeakSet()
export function sharedBindings(m){
  return sharedSurfaces.has(m)||canopySurfaces.has(m)
}
export function sharedDraws(renderer,camera,directLeader=false){
  if(REVISION!=='185'||!renderer.backend.isWebGPUBackend)return null
  // Match each shader variant separately when the render list interleaves
  // normal, vertex-colour and instanced layouts of the same material.
  const layouts=new WeakMap(),active=[]
  const stats={hits:0,leaders:0,prepared:0}
  // r185's direct draw, after RenderObjects.get has already validated the
  // visible leader. Keep all node, upload and disposal hooks. Do not run the
  // material/geometry lookup a second time for the same draw.
  function submitLeader(ro){
    const nodes=renderer._nodes
    const refresh=nodes.needsRefresh(ro)
    if(refresh){
      nodes.updateBefore(ro)
      renderer._geometries.updateForRender(ro)
      nodes.updateForRender(ro)
      renderer._bindings.updateForRender(ro)
    }
    renderer._pipelines.updateForRender(ro)
    if(renderer._pipelines.isReady(ro)){
      renderer.backend.draw(ro,renderer.info)
      if(refresh)nodes.updateAfter(ro)
    }
    stats.prepared++
  }
  return {camera,stats,
    begin(){
      stats.hits=stats.leaders=stats.prepared=0
      const b=this.bundles?.stats
      if(b)b.hits=b.recorded=b.runs=0
    },
    end(){
      // A streamed page may be evicted before the material is drawn again.
      for(const entry of active)entry.lead=null
      active.length=0
    },
    draw(object,material,scene,lights,clipping,id){
      if(!sharedBindings(material)||material.transparent||material.wireframe||
        object.isSkinnedMesh||object.isInstancedMesh||object.isBatchedMesh||
        object.morphTargetInfluences||object.geometry.indirect||!object.matrixWorld.equals(identity))return false
      const ro=renderer._objects.get(object,material,scene,camera,lights,renderer._currentRenderContext,clipping,id)
      ro.drawRange=object.geometry.drawRange
      ro.group=null
      const state=ro.getNodeBuilderState()
      let materials=layouts.get(state)
      if(!materials){materials=new WeakMap();layouts.set(state,materials)}
      let entry=materials.get(material)
      if(!entry){entry={};materials.set(material,entry)}
      const lead=entry.lead
      // First use always takes the regular path to initialize the object's
      // own resources and establish the normal disposal handlers.
      const share=lead&&ro.pipeline&&ro.pipeline===lead.pipeline&&
        entry.version===material.version&&
        lead.context===ro.context&&lead.lightsNode===lights&&lead.clippingContext===ro.clippingContext
      if(!share){
        stats.leaders++
        if(!lead)active.push(entry)
        entry.lead=ro;entry.version=material.version
        if(!this.districts&&!directLeader)return false
        submitLeader(ro)
        return true
      }
      if(this.bundles?.replay(ro,lead)){stats.hits++;return true}
      renderer._geometries.updateForRender(ro)
      renderer._pipelines.updateForRender(ro)
      if(ro.pipeline!==lead.pipeline||!renderer._pipelines.isReady(ro))return false
      const own=ro._bindings
      ro._bindings=lead.getBindings()
      try{renderer.backend.draw(ro,renderer.info)}
      finally{ro._bindings=own}
      stats.hits++
      return true
    }}
}
