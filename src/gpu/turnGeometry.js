import {StaticDrawUsage,Vector3,Matrix4} from 'three/webgpu'
import {fixedGroups} from '../capital/fixedLayout.js'
import {viewSelections} from '../capital/passBounds.js'
import {sharedSurfaces} from './sharedDraw.js'

// Keep the current resident LOD. Do not visit unloaded cells, request any
// model, execute a mesh callback or change the index selected for a draw.
function staticCost(g){
  let bytes=0
  if(!g.index||g.indirect||g.index.usage!==StaticDrawUsage)return Infinity
  for(const attr of Object.values(g.attributes)){
    if(attr.usage!==StaticDrawUsage||attr.isInstancedBufferAttribute||attr.isInterleavedBufferAttribute||
       !attr.isBufferAttribute)return Infinity
    // Allow one extra component for three-component 8/16-bit inputs.
    bytes+=attr.array.byteLength*(attr.itemSize===3&&attr.array.BYTES_PER_ELEMENT<4?4/3:1)
  }
  return Math.ceil(bytes)+g.index.count*4
}

export function turnGeometry(limit=64*1024*1024){
  const centre=new Vector3(),point=new Vector3(),inverse=new Matrix4(),queue=[]
  const stats={queued:0,staged:0,bytes:0,areas:0}
  let cursor=0,frame=0,initialized=false
  function begin(camera){
    centre.setFromMatrixPosition(camera.matrixWorld)
    queue.length=cursor=frame=0
    initialized=true
    stats.areas++
  }
  function offer(o){
    if(!viewSelections.has(o)||!fixedGroups.get(o.parent)?.ready||!sharedSurfaces.has(o.material)||
       o.matrixAutoUpdate||o.material.wireframe||o.material.transparent||o.isInstancedMesh||
       !o.geometry.boundingBox||stats.bytes>=limit)return
    point.copy(centre).applyMatrix4(inverse.copy(o.matrixWorld).invert())
    const distance=o.geometry.boundingBox.distanceToPoint(point)
    if(distance>125)return
    queue.push({o,g:o.geometry,m:o.material,distance})
    stats.queued++
  }
  function step(renderer,scene,camera,lights,clip){
    if(!initialized||cursor>=queue.length||stats.bytes>=limit||++frame<=6)return
    if(frame===7)queue.sort((a,b)=>a.distance-b.distance)
    const stop=performance.now()+1
    for(let i=0;i<12&&cursor<queue.length&&performance.now()<stop;i++){
      const item=queue[cursor],{o,g,m}=item
      queue[cursor++]=null
      if(!fixedGroups.get(o.parent)?.ready||!o.parent.visible||!o.visible||!o.count||
         !camera.layers.test(o.layers)||o.geometry!==g||o.material!==m||!m.visible||
         renderer._geometries.has({geometry:g}))continue
      const cost=staticCost(g)
      if(cost>2*1024*1024||stats.bytes+cost>limit)continue
      // Use the main camera and Three's own attribute cache and disposal
      // listener. No pipeline, bind group, light update or draw is issued.
      const ro=renderer._objects.get(o,m,scene,camera,lights,renderer._currentRenderContext,clip,null)
      renderer._geometries.updateForRender(ro)
      stats.staged++
      stats.bytes+=cost
      break
    }
  }
  return {begin,offer,step,stats}
}
