import {REVISION} from 'three/webgpu'
import {renderGroup} from 'three/tsl'

// r185 NodeManager.updateGroup checks the same version once per binding.
// A shared render group is immutable after construction. Once all its
// members have been visited, a repeat at the same version is a no-op.
export function shareRenderBindings(renderer){
  const manager=renderer._bindings
  if(REVISION!=='185'||!renderer.backend.isWebGPUBackend||
    !manager?.getForRender||!manager._update||Object.hasOwn(manager,'updateForRender'))return
  const seen=new WeakMap()
  const stats={skipped:0,visited:0}
  manager.updateForRender=function(ro){
    // Preserve creation, ownership and reference counts for every object.
    const groups=this.getForRender(ro)
    for(const group of groups){
      if(group.bindings[0]?.groupNode!==renderGroup){
        this._update(group,groups)
        continue
      }
      const version=renderGroup.version
      let entry=seen.get(group)
      if(!entry){
        entry={fixed:group.bindings.every(b=>b.groupNode===renderGroup)}
        seen.set(group,entry)
      }
      if(entry.fixed&&entry.version===version&&entry.frame===renderer.info.frame){
        stats.skipped++
        continue
      }
      this._update(group,groups)
      entry.version=version
      entry.frame=renderer.info.frame
      stats.visited++
    }
  }
  return stats
}
