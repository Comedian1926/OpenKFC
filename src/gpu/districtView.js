import {Frustum,Matrix4,Sphere,Vector4} from 'three/webgpu'
import {fixedGroups} from '../capital/fixedLayout.js'

// A distance gate may expose a whole roof even when only one pitch enters
// range. Preserve child order and let the main camera test each mesh exactly.
// Never retain Three's render items: the list recycles them between frames.
export function districtView(scene,camera){
  const groups=new WeakMap()
  const clip=new Matrix4(),previous=new Matrix4(),frustum=new Frustum()
  const centre=new Vector4()
  const stats={total:0,candidates:0,reused:0,tested:0,rebuilt:0}
  let system,reversed,view=0
  function begin(){
    stats.total=stats.candidates=stats.reused=stats.tested=stats.rebuilt=0
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(system!==camera.coordinateSystem||reversed!==camera.reversedDepth||!previous.equals(clip)){
      system=camera.coordinateSystem
      reversed=camera.reversedDepth
      previous.copy(clip)
      frustum.setFromProjectionMatrix(clip,system,reversed)
      view++
    }
  }
  function project(group,order,list,clipping,standard){
    const layout=fixedGroups.get(group)
    if(!layout?.ready||group.isClippingGroup||group.isBundleGroup)return false
    if(!group.visible)return true
    if(group.layers.test(camera.layers))order=group.renderOrder
    const children=group.children
    stats.total+=children.length
    if(layout.instanceLayer){
      // Streaming, skyline compute and reflections can independently replace
      // bounds or toggle whole instance sets. Read their live flags each pass.
      // Only fixed shopfront batches publish every visibility change.
      // Other instance layers may be modified by compute or the reflector.
      let active=children
      if(layout.tracked){
        let cache=groups.get(group)
        if(!cache||cache.version!==layout.version){
          cache={version:layout.version,active:children.filter(o=>o.visible)}
          groups.set(group,cache)
          stats.rebuilt++
        }
        active=cache.active
      }
      for(const o of active)if(o.visible){
        stats.candidates++
        const g=o.geometry,m=o.material
        if(!o.isInstancedMesh||o.children.length||Array.isArray(m)||o.isBatchedMesh||o.isSkinnedMesh){
          standard(o,camera,order,list,clipping)
          continue
        }
        if(!o.layers.test(camera.layers)||!m.visible)continue
        // The instance cloud can move without a layout change. Three tests
        // its live sphere but sorts by the centre of the source geometry.
        if(o.frustumCulled&&!frustum.intersectsObject(o))continue
        if(g.boundingSphere===null)g.computeBoundingSphere()
        centre.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld)
        const e=clip.elements
        const z=e[2]*centre.x+e[6]*centre.y+e[10]*centre.z+e[14]*centre.w
        list.push(o,g,m,order,z,null,clipping)
      }
      return true
    }
    let cache=groups.get(group)
    // Visibility changes do not move siblings. Reuse their world bounds
    // by child slot until a transform update or structural change.
    if(!cache||cache.transforms!==layout.transforms){
      cache={items:[],slots:[],transforms:layout.transforms}
      groups.set(group,cache)
    }
    const items=cache.items
    if(cache.version!==layout.version){
      let n=0
      const slots=cache.slots
      for(let i=0;i<children.length;i++){
        const mesh=children[i]
        if(!mesh.visible)continue
        let item=slots[i]
        if(item?.mesh!==mesh){
          item=slots[i]={mesh,world:new Sphere(),centre:new Vector4(),view:-1}
        }
        items[n++]=item
      }
      items.length=n
      cache.version=layout.version
      stats.rebuilt++
    }
    const e=clip.elements
    stats.candidates+=items.length
    for(const item of items){
      const o=item.mesh,g=o.geometry,m=o.material
      if(!o.visible)continue
      if(o.children.length||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||
         o.boundingSphere!==undefined||Array.isArray(m)){
        standard(o,camera,order,list,clipping)
        continue
      }
      if(!o.layers.test(camera.layers)||!m.visible)continue
      if(!g.boundingSphere)g.computeBoundingSphere()
      const {center:c,radius}=g.boundingSphere
      // Refit only on a changed layout, LOD or streamed bound. Store values
      // rather than the source geometry, which may be evicted between frames.
      if(item.x!==c.x||item.y!==c.y||item.z!==c.z||item.r!==radius){
        item.x=c.x;item.y=c.y;item.z=c.z;item.r=radius
        item.world.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
        item.centre.copy(c).applyMatrix4(o.matrixWorld)
        item.view=-1
      }
      if(item.view===view&&item.cull===o.frustumCulled){
        stats.reused++
      }else{
        stats.tested++
        item.view=view
        item.cull=o.frustumCulled
        item.visible=!item.cull||frustum.intersectsSphere(item.world)
        // Match r185's clip-space sort key, without perspective division.
        const p=item.centre
        if(item.visible)item.depth=e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14]*p.w
      }
      if(item.visible)list.push(o,g,m,order,item.depth,null,clipping)
    }
    return true
  }
  return {scene,camera,stats,begin,project}
}
