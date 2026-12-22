import {riverWindows} from '../gpu/riverWindow.js'
import {selectSunIndex,restoreSunIndex} from './sunIndex.js'
import {selectViewIndex,restoreViewIndex} from './viewIndex.js'
import * as T from 'three'
import {RunBounds,coarseBounds,fineStride} from './runBounds.js'

// Trim contiguous runs at the ends of an indexed draw. No triangle reordering,
// extra draw calls or changing vertex buffers. Bounds are local to the mesh.
// Each LOD index has its own runs even when both levels share positions.
export const viewSelections=new WeakSet()
// Small cells do not get index selection. Only the original loader hook
// may stand in for the default callback while its exact geometry is live.
const resident=new WeakMap()
export function noteResident(mesh,callback){
  if(callback)resident.set(mesh,{callback,geometry:mesh.geometry})
  else resident.delete(mesh)
}
export function residentView(mesh){
  const r=resident.get(mesh)
  return !!r&&mesh.geometry===r.geometry&&mesh.onBeforeRender===r.callback&&
    mesh.onAfterRender===T.Object3D.prototype.onAfterRender
}
const cache=new WeakMap()
const stride=4*fineStride
// Reuse only completed local bounds for this exact LOD and topology.
// A visibility query must not cold-scan a newly streamed mesh.
export function cachedRuns(geometry){
  const {index,attributes:{position}}=geometry
  const saved=cache.get(index)
  if(saved&&saved.position===position&&saved.revision===position.version&&saved.topology===index.version)return saved.boxes
}
function runs(geometry,material){
  const index=geometry.index,position=geometry.attributes.position
  const saved=cachedRuns(geometry)
  if(saved)return saved
  const shared=material.side!==T.DoubleSide&&(material.isMeshLambertMaterial||material.isMeshStandardMaterial)&&
    position.array instanceof Float32Array&&position.itemSize===3&&!position.normalized&&
    !position.isInterleavedBufferAttribute&&index.usage===T.StaticDrawUsage&&position.usage===T.StaticDrawUsage&&
    !/^(枝干|枝叶|窗台·藤叶|南门大街·近枝)/.test(material.name)
  const boxes=shared?coarseBounds(index,position):new RunBounds(index,position,0,index.count,stride)
  cache.set(index,{position,boxes,revision:position.version,topology:index.version})
  return boxes
}

const clip=new T.Matrix4(),frustum=new T.Frustum()
function trim(mesh,camera,geometry){
  if(!camera||camera.isArrayCamera||!geometry?.index||geometry.drawRange.count!==Infinity)return
  const boxes=runs(geometry,mesh.material)
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
  const crop=riverWindows.get(camera)?.crop
  if(crop)clip.premultiply(crop)
  frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  // Wind displaces leaf cards in local space. Leave the moving tips inside.
  const margin=mesh.material.name==='枝叶·冠层'?1:.05
  let a=0,b=boxes.length
  while(a<b&&!boxes.intersects(a,frustum,margin))a++
  while(b>a&&!boxes.intersects(b-1,frustum,margin))b--
  geometry.setDrawRange(a*stride,Math.max(0,Math.min(b*stride,geometry.index.count)-a*stride))
  return true
}

function before(renderer,_scene,camera,geometry,material){
  if(trim(this,camera,geometry))selectViewIndex(this,renderer,camera,geometry,material,frustum)
}
function after(_renderer,_scene,_camera,geometry){
  restoreViewIndex(geometry)
  geometry.setDrawRange(0,Infinity)
}
const emptyShadows=new WeakSet()
function beforeDepth(_renderer,_object,_camera,light,geometry,depth){
  trim(this,light,geometry)
  selectSunIndex(this,light,geometry,depth,stride)
  // ShadowNode owns the shadow draw callback. A zero instance count
  // skips submission after this camera-specific trim, even with a
  // nonempty source geometry. Restore the receiver for later passes.
  if(_renderer?.isWebGPURenderer&&geometry?.drawRange.count===0&&this.count===1){
    emptyShadows.add(this)
    this.count=0
  }
}
function afterDepth(_renderer,_object,_camera,_light,geometry){
  if(emptyShadows.delete(this))this.count=1
  restoreSunIndex(geometry)
  geometry?.setDrawRange(0,Infinity)
}

export function boundPasses(mesh,indexCount=mesh.geometry?.index?.count){
  const g=mesh.geometry
  if(!indexCount||indexCount<stride*4||g.drawRange.start||g.drawRange.count!==Infinity||
    mesh.isInstancedMesh||mesh.isBatchedMesh||mesh.isSkinnedMesh||mesh.morphTargetInfluences||
    g.attributes.windBind||g.attributes.rollSlot||g.attributes.drop||Array.isArray(mesh.material)||
    mesh.material.isShaderMaterial||mesh.material.transparent||mesh.material.displacementMap||
    mesh.onBeforeRender!==T.Object3D.prototype.onBeforeRender||mesh.onAfterRender!==T.Object3D.prototype.onAfterRender)return
  viewSelections.add(mesh)
  mesh.onBeforeRender=before
  mesh.onAfterRender=after
  if(!mesh.castShadow)return
  const begin=mesh.onBeforeShadow,end=mesh.onAfterShadow
  if(begin===T.Object3D.prototype.onBeforeShadow&&end===T.Object3D.prototype.onAfterShadow){
    mesh.onBeforeShadow=beforeDepth
    mesh.onAfterShadow=afterDepth
  }else{
    // The broad sunlight pass can swap to the distant roof index here.
    mesh.onBeforeShadow=function(...args){begin.apply(this,args);beforeDepth.apply(this,args)}
    mesh.onAfterShadow=function(...args){afterDepth.apply(this,args);end.apply(this,args)}
  }
}
