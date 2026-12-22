// The baked groups have a single distance gate per mesh. Update its
// ordered candidate list only when the gate changes or the group moves.
export const fixedGroups=new WeakMap()
export function setDistanceVisible(mesh,visible){
  if(mesh.visible===visible)return
  mesh.visible=visible
  const layout=fixedGroups.get(mesh.parent)
  if(layout)layout.version++
}

// The final baked blocks are flat groups. Only visibility, geometry and
// instance buffers change after assembly. The parent can still move, and
// streamed meshes can replace their geometry without changing their pose.
export function fixedLayout(group,instanceLayer=false,tracked=false){
  const update=group.updateMatrixWorld
  const local=group.matrix.clone(),parent=local.clone()
  const layout={ready:false,version:0,transforms:0,instanceLayer,tracked}
  fixedGroups.set(group,layout)
  const invalidate=()=>{layout.ready=false;layout.version++}
  group.addEventListener('childadded',invalidate)
  group.addEventListener('childremoved',invalidate)
  group.updateMatrixWorld=function(force){
    if(this.matrixAutoUpdate)this.updateMatrix()
    const world=this.parent?.matrixWorld
    if(layout.ready&&world&&local.equals(this.matrix)&&parent.equals(world)){
      this.matrixWorldNeedsUpdate=false
      return
    }
    update.call(this,true)
    layout.ready=!!world&&this.children.every(o=>o.isMesh&&(instanceLayer||!o.matrixAutoUpdate)&&!o.children.length)
    if(layout.ready){
      layout.version++
      layout.transforms++
      local.copy(this.matrix)
      parent.copy(world)
    }
  }
}

// Static distance gates only. After a full scan a hidden box farther than
// the entry radius + 12 m cannot re-enter before the next scan (triangle
// inequality). Keep the original per-frame tests and hysteresis within it.
export function distanceGate(items,hysteresis,squared=false){
  const candidates=[]
  let x,y,z,scale,height
  return (p,zoom,lift=0)=>{
    const rebuild=scale!==zoom||height!==lift||
      (x-p.x)**2+(y-p.y)**2+(z-p.z)**2>=144
    if(rebuild){
      x=p.x;y=p.y;z=p.z;scale=zoom;height=lift
      candidates.length=0
    }
    for(const entry of rebuild?items:candidates){
      const {mesh,bounds,radius}=entry
      const r=radius*zoom+lift
      const edge=r+(mesh.visible?hysteresis:0)
      const {min,max}=bounds
      const dx=Math.max(min.x-p.x,p.x-max.x,0)
      const dy=Math.max(min.y-p.y,p.y-max.y,0)
      const dz=Math.max(min.z-p.z,p.z-max.z,0)
      const d2=dx*dx+dy*dy+dz*dz
      const visible=squared?d2<edge*edge:Math.sqrt(d2)<edge
      if(visible!==mesh.visible)setDistanceVisible(mesh,visible)
      if(rebuild&&(visible||r>=0&&d2<=(r+12)**2))candidates.push(entry)
    }
  }
}

// Imported furniture and carriage groups can contain animated descendants.
// Root visibility is evaluated from world-space bounds or live positions
// before the scene traversal. Catch up all transforms on the first frame back.
export function deferHiddenTransforms(group){
  const update=group.updateMatrixWorld
  let deferred=false
  group.updateMatrixWorld=function(force){
    if(!this.children.some(child=>child.visible)){
      deferred=true
      return
    }
    update.call(this,force||deferred)
    deferred=false
  }
}
