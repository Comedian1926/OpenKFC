import {REVISION} from 'three/webgpu'
import {objectGroup} from 'three/tsl'

// In r185 NodeSampler and NodeSampledTexture report a change if either
// their node's texture or that texture's version differs. Classify only
// ordinary object groups. Three still creates and releases every binding.
function classify(group){
  const uniforms=[],samplers=[]
  for(const b of group.bindings){
    if(b.groupNode!==objectGroup||b.isStorageBuffer)return null
    if(b.isNodeUniformsGroup)uniforms.push(b)
    else if(b.isSampler&&b.textureNode)samplers.push(b)
    else return null
  }
  return samplers.length>=4?{samplers,uniforms}:null
}

function unchanged(samplers){
  for(let i=0;i<samplers.length;i++){
    const b=samplers[i],t=b.texture
    if(!t||t!==b.textureNode.value||t.version!==b.version||
      t.isStorageTexture||t.isVideoTexture||t.isExternalTexture)return false
  }
  return true
}

export function reuseTextureChecks(renderer){
  const manager=renderer._bindings
  if(REVISION!=='185'||!renderer.backend.isWebGPUBackend||!renderer.backend.updateBinding||
    !manager?.getForRender||!manager._update||Object.hasOwn(manager,'updateForRender'))return
  const layouts=new WeakMap(),stats={skipped:0,visited:0}
  manager.updateForRender=function(ro){
    const groups=this.getForRender(ro)
    for(const group of groups){
      if(group.bindings[0]?.groupNode!==objectGroup){
        this._update(group,groups)
        continue
      }
      const layout=layouts.get(group)
      if(!layout||!unchanged(layout.samplers)){
        this._update(group,groups)
        if(layout===undefined)layouts.set(group,classify(group))
        stats.visited++
        continue
      }
      // Do not freeze time, transforms, skinning, lamp or weather values.
      for(const u of layout.uniforms){
        if(u.update())renderer.backend.updateBinding(u)
        if(u.isBuffer&&u.updateRanges.length)u.clearUpdateRanges()
      }
      stats.skipped++
    }
  }
  return stats
}
