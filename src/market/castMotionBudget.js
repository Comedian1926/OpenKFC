import {Vector3} from 'three'

// A single synchronous pass over one rig. Begin again after any external
// pose edit. Read the parent immediately before rotating a joint, so only
// the unchanged prefix of the path can be reused by the next query.
export function poseChain(root){
  const path=[],translation=new Vector3(),scale=new Vector3()
  let valid=0
  function sync(node){
    if(node===root)return 0
    const depth=sync(node.parent)
    if(depth>=valid||path[depth]!==node){
      node.updateWorldMatrix(false,false)
      path[depth]=node
      valid=depth+1
    }
    return depth+1
  }
  return {
    begin(){
      valid=0
      root.updateWorldMatrix(true,false)
    },
    position(node,out){
      sync(node)
      return out.setFromMatrixPosition(node.matrixWorld)
    },
    beforeTurn(node,out){
      const parent=node.parent
      valid=sync(parent)
      parent.matrixWorld.decompose(translation,out,scale)
      return out
    }
  }
}

// Street batches stay attached while hidden between the draw and release
// radii. Keep explicit bone queries intact and refresh on the first visible
// scene traversal, including a paused re-entry with no mixer step.
export function skipHiddenStreet(group){
  const update=group.updateMatrixWorld
  group.updateMatrixWorld=function(force){
    if(this.visible)update.call(this,force)
  }
}
