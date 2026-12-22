// A pointer preview is speculative. Only a confirmed selection may move the
// player. While the Worker runs, leave the current pose and lighting intact.
export function destinationLoader(destinations,viewFor,cells,prefetch,lighting){
  let selected=null,pending=null
  function cancel(){
    if(selected===null)return
    pending=null
    selected=null
    cells?.preview(null)
    prefetch?.preview(null)
    lighting.preview?.(null)
  }
  function preview(i,leaving){
    if(pending)return
    if(i===null){
      if(selected===leaving)cancel()
      return
    }
    if(selected===i)return
    selected=i
    const dest=destinations[i]
    prefetch?.preview(dest)
    lighting.preview?.(dest)
    if(cells)cells.preview(...viewFor(dest))
  }
  async function arrive(i){
    const dest=destinations[i]
    const ticket=pending={}
    selected=i
    prefetch?.preview(dest)
    lighting.preview?.(dest)
    if(cells)await cells.prepare(...viewFor(dest))
    // A second click, escape or walking away invalidates the old request,
    // including a second click on the same marker.
    if(ticket!==pending)return false
    pending=null
    selected=null
    cells?.arrive()
    prefetch?.arrive(dest)
    lighting.update(dest)
    return true
  }
  return {preview,arrive,cancel,get pending(){return !!pending}}
}
