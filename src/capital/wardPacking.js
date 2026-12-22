import {InstancedBufferAttribute} from 'three'
import {packWards} from './wardBatches.js'
import {publishWard} from './instanceRoom.js'
import {appendWard,publishAppended} from './instanceUpdate.js'

// These kits start empty and own a matrix per possible address. Only the
// two large districts append with a capacity check. Shrink those detached
// lists before first use, leaving live render attributes and links alone.
export function packWardKits(root,{growSources=false}={}){
  const packed=packWards(root,root.children.slice(),{kit:true})
  if(growSources)for(const {sources} of packed.sets)for(const {mesh} of sources){
    const a=mesh.instanceMatrix
    if(mesh.count||mesh.instanceColor||a.count<=16)continue
    // Work backwards so doubling on a long view overshoots the original
    // capacity by less than 1/8, even for the largest wall lists.
    let count=a.count
    while(count>16)count=Math.ceil(count/2)
    const data=a.array.slice(0,count*a.itemSize)
    const prefix=new InstancedBufferAttribute(data,a.itemSize,a.normalized,a.meshPerAttribute)
    prefix.gpuType=a.gpuType
    mesh.instanceMatrix=prefix.setUsage(a.usage)
  }
  return packed
}

// A kit rebuilds each visible prefix once, in order, from its own placements.
// The packed path can compare as it appends, without a second matrix snapshot.
export function wardKitLists(root,multiDraw,options){
  if(!multiDraw)return {packed:null,append:place,publish:publishWard}
  return {packed:packWardKits(root,options),append:appendWard,publish:publishAppended}
}

function place(mesh,matrix){
  mesh.setMatrixAt(mesh.count++,matrix)
}
