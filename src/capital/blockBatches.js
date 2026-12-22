import {mergeCourtFrames} from '../gpu/courtPatina.js'
import {bindBatchView} from './viewIndex.js'
import {bindBlockSun} from './sunIndex.js'
import {boundPasses} from './passBounds.js'
import {compactStatic,compactMerged} from './staticStreams.js'
import * as T from 'three'

// Baked blocks have immutable transforms. Their distance gates still change
// independently, including the hysteresis on ornaments and stall goods.
function gate(batch,start,count,state){
  let shown=true
  return {
    get visible(){return shown},
    set visible(next){
      if(next===shown)return
      for(let i=start;i<start+count;i++)batch.setVisibleAt(i,next)
      state.active+=next?count:-count
      batch.visible=state.active>0
      shown=next
    }
  }
}

export function packBlocks(records,multiDraw=true){
  if(!multiDraw){
    for(const {mesh} of records){compactMerged(mesh);boundPasses(mesh)}
    return
  }
  const groups=new Map()
  for(const record of records){
    const {mesh}=record,g=mesh.geometry,m=mesh.material
    if(!mesh.parent||!mesh.visible||!g.index||mesh.isBatchedMesh||mesh.isSkinnedMesh||
       !(m.isMeshLambertMaterial||m.isMeshStandardMaterial)||m.transparent||m.alphaTest||
       m.userData.glow||mesh.customDepthMaterial||mesh.instanceColor||mesh.morphTargetInfluences||
       mesh.onBeforeShadow!==T.Object3D.prototype.onBeforeShadow||mesh.onBeforeRender!==T.Object3D.prototype.onBeforeRender||
       g.drawRange.start||Number.isFinite(g.drawRange.count)||g.attributes.position.count>40000||
       (m.userData.batchTriangleLimit!=null&&g.index.count>3*m.userData.batchTriangleLimit)||
       mesh.matrix.determinant()<=0||mesh.isInstancedMesh&&(!mesh.count||mesh.count>128))continue
    const attrs=Object.entries(g.attributes)
    if(attrs.some(([key,a])=>!['position','normal','color','uv','kilnOffset'].includes(key)||!(a.array instanceof Float32Array)||a.isInterleavedBufferAttribute))continue
    // These shaders take a world-space gust before the project transform.
    if(/^(枝干|枝叶|窗台·藤叶|南门大街·近枝)/.test(m.name))continue
    const key=[mesh.parent.id,m.id,mesh.layers.mask,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder,
      ...attrs.map(([name,a])=>[name,a.itemSize,a.normalized].join(':')).sort()].join('/')
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(record)
  }
  const local=new T.Matrix4()
  for(const list of groups.values()){
    if(list.length<5)continue
    const first=list[0].mesh,parent=first.parent
    const unique=new Set(list.map(({mesh})=>mesh.geometry))
    let vertices=0,indices=0
    for(const g of unique){
      vertices+=g.attributes.position.count
      indices+=g.index.count
    }
    const count=list.reduce((n,{mesh})=>n+(mesh.isInstancedMesh?mesh.count:1),0)
    const batch=new T.BatchedMesh(count,vertices,indices,first.material)
    batch.name='街区合批·'+first.material.name
    batch.layers.mask=first.layers.mask
    batch.castShadow=first.castShadow
    batch.receiveShadow=first.receiveShadow
    batch.renderOrder=first.renderOrder
    batch.sortObjects=false
    batch.perObjectFrustumCulled=true
    const ids=new Map()
    for(const g of unique)ids.set(g,batch.addGeometry(g))
    mergeCourtFrames(batch.geometry,unique)
    const state={active:count}
    let start=0
    for(const item of list){
      const {mesh}=item,n=mesh.isInstancedMesh?mesh.count:1
      for(let i=0;i<n;i++){
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(i,local)
          local.premultiply(mesh.matrix)
        }else local.copy(mesh.matrix)
        batch.setMatrixAt(batch.addInstance(ids.get(mesh.geometry)),local)
      }
      parent.remove(mesh)
      // Retain only the gate, allowing the old vertex arrays to be collected.
      item.mesh=gate(batch,start,n,state)
      start+=n
    }
    compactStatic(batch.geometry)
    batch.computeBoundingSphere()
    bindBlockSun(batch)
    bindBatchView(batch)
    parent.add(batch)
  }
  for(const {mesh} of records)if(mesh.geometry){compactMerged(mesh);boundPasses(mesh)}
}
