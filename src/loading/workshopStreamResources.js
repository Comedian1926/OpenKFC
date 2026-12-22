// Each decoded GLB owns its geometry and embedded materials. A shared factory
// transfers ownership to this stream, once per material ID while in use.
function resources(materials){
  const result=new Set()
  for(const m of materials){
    result.add(m)
    for(const v of Object.values(m))if(v?.isTexture){
      result.add(v)
      if(v.image?.close)result.add(v.image)
    }
  }
  return result
}

function release(resource){
  if(resource.dispose)resource.dispose()
  else resource.close()
}

export function workshopResources(){
  const pool=new Map(),owners=new Map()
  function acquire(id,load){
    let item=pool.get(id)
    if(!item){
      item={refs:0}
      item.ready=Promise.resolve().then(()=>load(id)).then(material=>{
        if(!material?.isMaterial)throw Error(id+' invalid workshop material')
        item.resources=resources([material])
        for(const r of item.resources)owners.set(r,(owners.get(r)??0)+1)
        return material
      })
      pool.set(id,item)
    }
    item.refs++
    return item.ready
  }
  function drop(id){
    const item=pool.get(id)
    if(--item.refs)return
    pool.delete(id)
    for(const r of item.resources??[]){
      const n=owners.get(r)-1
      if(n)owners.set(r,n)
      else {owners.delete(r);release(r)}
    }
  }

  // Only request slots actually present in this level. Keep the original
  // materials intact until all replacements have succeeded.
  async function bind(model,slots,signal){
    const geometry=new Set(),materials=new Set(),shared=new Map()
    model.traverse(o=>{
      if(o.geometry)geometry.add(o.geometry)
      if(o.material)for(const m of [o.material].flat())materials.add(m)
    })
    function dispose(){
      model.removeFromParent()
      model.traverse(o=>o.dispose?.())
      for(const g of geometry)g.dispose()
      for(const r of resources(materials))release(r)
      for(const id of shared.keys())drop(id)
    }
    try{
      const replacements=new Map()
      for(const m of materials){
        const slot=slots.get(m.name)
        if(!slot||signal.aborted)continue
        const {id,load}=slot
        if(!shared.has(id))shared.set(id,acquire(id,load))
        replacements.set(m,await shared.get(id))
      }
      if(replacements.size){
        const replace=m=>replacements.get(m)??m
        model.traverse(o=>{
          if(o.material)o.material=Array.isArray(o.material)?o.material.map(replace):replace(o.material)
        })
        for(const m of replacements.keys())materials.delete(m)
        const kept=resources(materials)
        for(const r of resources(replacements.keys()))if(!kept.has(r))release(r)
      }
      return dispose
    }catch(error){
      dispose()
      throw error
    }
  }
  return {bind,refs:id=>pool.get(id)?.refs??0}
}
