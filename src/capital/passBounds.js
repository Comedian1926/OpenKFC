import {riverWindows} from '../gpu/riverWindow.js'
import {selectSunIndex,restoreSunIndex} from './sunIndex.js'
import {selectViewIndex,restoreViewIndex} from './viewIndex.js'
import * as T from 'three'
import {RunBounds,coarseBounds,fineBounds,fineStride} from './runBounds.js'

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
function clipPlanes(mesh,camera){
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
  const crop=riverWindows.get(camera)?.crop
  if(crop)clip.premultiply(crop)
  frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
}
function trim(mesh,camera,geometry){
  if(!camera||camera.isArrayCamera||!geometry?.index||geometry.drawRange.count!==Infinity)return
  const boxes=runs(geometry,mesh.material)
  clipPlanes(mesh,camera)
  // Wind displaces leaf cards in local space. Leave the moving tips inside.
  const margin=mesh.material.name==='枝叶·冠层'?1:.05
  let a=0,b=boxes.length
  while(a<b&&!boxes.intersects(a,frustum,margin))a++
  while(b>a&&!boxes.intersects(b-1,frustum,margin))b--
  geometry.setDrawRange(a*stride,Math.max(0,Math.min(b*stride,geometry.index.count)-a*stride))
  return boxes
}

function trimFine(g,boxes,a,b){
  while(a<b&&!boxes.intersects(a,frustum,.05))a++
  while(b>a&&!boxes.intersects(b-1,frustum,.05))b--
  if(a===b)g.setDrawRange(0,0)
  else g.setDrawRange(a*fineStride,Math.min(b*fineStride,g.index.count)-a*fineStride)
}

// Small static panels only need two to sixteen local boxes. An index pool
// slot and a facing rebuild would cost more than their entire source index.
function beforePanel(_renderer,_scene,camera,g,material){
  if(!camera||camera.isArrayCamera||!g?.index||g.drawRange.count!==Infinity||
    material!==this.material||material.positionNode||material.vertexNode||material.geometryNode||
    material.wireframe||material.displacementMap)return
  clipPlanes(this,camera)
  const boxes=fineBounds(g.index,g.attributes.position)
  trimFine(g,boxes,0,boxes.length)
}

function before(renderer,_scene,camera,geometry,material){
  const boxes=trim(this,camera,geometry)
  if(!boxes||!geometry.drawRange.count)return
  const source=geometry.index
  selectViewIndex(this,renderer,camera,geometry,material,frustum)
  // A full pool or shared prototype may leave the original index active.
  // Reuse the already-built subranges, keeping shadow prefix offsets coarse.
  if(boxes.fine&&geometry.index===source&&material===this.material&&
    !material.positionNode&&!material.vertexNode&&!material.geometryNode&&!material.wireframe&&
    !material.displacementMap&&material.name!=='枝叶·冠层'){
    const {start,count}=geometry.drawRange
    trimFine(geometry,boxes.fine,start/fineStride,Math.ceil((start+count)/fineStride))
  }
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

// Some merged shop and wall timbers carry the GLSL pendulum attribute.
// Only the final NodeMaterial tells us whether the draw really deforms.
// Keep custom depth/shadow hooks intact even on rigid colour draws.
export function boundTimber(mesh){
  const m=mesh.material,g=mesh.geometry
  if(!mesh.isMesh||!g?.attributes.windBind||!m?.isNodeMaterial||
    m.name!=='木作·榆木'&&m.name!=='街铺·髹木'||m.positionNode||m.vertexNode||
    m.geometryNode||m.wireframe||g.isInstancedBufferGeometry||g.indirect)return
  boundPasses(mesh,g.index?.count,true)
}

export function boundPasses(mesh,indexCount=mesh.geometry?.index?.count,rigidTimber=false){
  const g=mesh.geometry
  const panel=indexCount<stride*4
  if(!indexCount||indexCount<fineStride*2||g.drawRange.start||g.drawRange.count!==Infinity||
    mesh.isInstancedMesh||mesh.isBatchedMesh||mesh.isSkinnedMesh||mesh.morphTargetInfluences||
    (g.attributes.windBind&&!rigidTimber)||g.attributes.rollSlot||g.attributes.drop||Array.isArray(mesh.material)||
    mesh.material.isShaderMaterial||mesh.material.transparent||mesh.material.displacementMap||
    mesh.onBeforeRender!==T.Object3D.prototype.onBeforeRender||mesh.onAfterRender!==T.Object3D.prototype.onAfterRender)return
  if(panel&&(!/^(木作|街铺|宫墙)·/.test(mesh.material.name)||g.indirect||g.isInstancedBufferGeometry))return
  viewSelections.add(mesh)
  mesh.onBeforeRender=panel?beforePanel:before
  mesh.onAfterRender=after
  if(panel||rigidTimber||!mesh.castShadow)return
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
