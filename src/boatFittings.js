// Direct children of the combined boats have static local coordinates.
// Only the hull group moves. Never reuse a world bound or a visibility
// decision between frames, even on moored boats.
const hullParts=new WeakMap()
export function rigidHull(o){
  const state=hullParts.get(o)
  if(!state||o.parent!==state.boat||o.geometry!==state.geometry)return false
  const p=o.geometry.attributes.position
  return p===state.position&&p.version===state.version&&!o.geometry.attributes.windBind
}

// Keep the lit silk in both views. Only the non-emissive pendants,
// tassels and cap rings drop out when the cap spans about one pixel.
export function boatFittings(boats,plain){
  const fittings=[]
  for(const boat of boats){
    for(const child of boat.children){
      if(child.isMesh&&!child.isSkinnedMesh&&!child.isInstancedMesh&&!child.morphTargetInfluences){
        const geometry=child.geometry,position=geometry.attributes.position
        if(position&&!geometry.attributes.windBind){
          geometry.computeBoundingBox()
          hullParts.set(child,{boat,geometry,position,version:position.version})
        }
      }
      if(child.isMesh&&child.material===plain&&child.geometry.attributes.windBind)
        fittings.push({boat,child})
    }
  }
  // Gather before the renderer replaces source materials with wind variants.
  return (eye,zoom=1)=>{
    for(const {boat,child} of fittings){
      const dx=eye.x-boat.position.x,dz=eye.z-boat.position.z
      const limit=(child.visible?202:181)*Math.max(1,zoom)
      child.visible=dx*dx+dz*dz<=limit*limit
    }
  }
}
