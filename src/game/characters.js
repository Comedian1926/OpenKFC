export const places=['dispensary','academy-well','fire-watch']
export const cast=[
  {id:'clerk',name:'顾安',job:'药局伙计',place:'dispensary',home:'太学南横街'},
  {id:'watchman',name:'周衡',job:'巡卒',place:'academy-well',home:'太学街'}
]

export function register(people){
  const actors=new Map()
  for(const actor of people){
    if(!actor?.id||typeof actor.id!=='string'||actors.has(actor.id)||actor.id==='player')
      throw Error('角色编号缺失或重复')
    if(!places.includes(actor.place))throw Error('角色地点不存在')
    actors.set(actor.id,{...actor})
  }
  return actors
}

// A lease is local to one scene. Even the same mesh returning to the same
// post needs a new lease. Object identity also isolates separate sessions.
export function bindings(actors){
  const active=new Map(),owners=new Map()
  let generation=0
  function release(token){
    if(!token||active.get(token.id)!==token)return false
    owners.delete(token.model)
    active.delete(token.id)
    return true
  }
  function bind(id,model){
    if(!actors.has(id)||!model)throw Error('未知角色或缺失模型')
    release(owners.get(model))
    release(active.get(id))
    const token=Object.freeze({id,model,generation:++generation})
    active.set(id,token)
    owners.set(model,token)
    return token
  }
  return {bind,release,valid:token=>!!token&&active.get(token.id)===token,
    generation:id=>active.get(id)?.generation??null,
    clear(){active.clear();owners.clear()}}
}
