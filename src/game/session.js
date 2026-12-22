import {emptyInventory,transfer} from './inventory.js'
import {createClock} from './clock.js'
import {cast,register,bindings} from './characters.js'
import {appearances,readSave} from './save.js'

export function gameplayEnabled(params,hash,links){
  return params.get('play')==='1'&&!params.has('tingyu')&&!params.has('bakeProbe')&&!params.has('bakeShops')&&
    (!hash||Object.hasOwn(links,hash.slice(1)))
}

export function createSession(people=cast){
  const actors=register(people),leases=bindings(actors),recent=[]
  let inventory=emptyInventory()
  let met=new Set(),appearance='hero',clock=createClock(),revision=0,disposed=false,dirty=false,loading=false
  function check(){if(disposed)throw Error('行旅已结束')}
  function reject(reason){
    recent.push(reason)
    if(recent.length>5)recent.shift()
    return false
  }
  function changed(){revision++;dirty=true}
  function snapshot(){
    return {schemaVersion:3,contentVersion:1,revision,inventory,gameSeconds:clock.now.seconds,worldSeed:clock.now.seed,player:{id:'player',appearance},met:[...met]}
  }
  return {
    bind(id,model){check();return leases.bind(id,model)},
    release:leases.release,
    recognize(token){
      if(loading)return false
      if(!leases.valid(token))return reject('人物已离开')
      if(!met.has(token.id)){met.add(token.id);changed()}
      return true
    },
    select(id){
      check()
      if(loading)return false
      if(!appearances.includes(id))return reject('未知外观')
      if(appearance!==id){appearance=id;changed()}
      return true
    },
    get world(){return clock.now},
    get inventory(){return inventory},
    commit(offer,current){
      if(disposed||loading||!offer||!current||offer.target!==current.target||
        offer.inventory!==inventory||current.inventory!==inventory||offer.token!==current.token||
        !leases.valid(offer.token)||offer.token.id!==(offer.target==='counter'?'clerk':'watchman'))
        return reject('目标已变化，请靠近后重试')
      const next=transfer(inventory,offer,clock.now.seconds)
      if(!next)return reject('药包已变化，请重新核对')
      inventory=next
      met.add(offer.token.id)
      changed()
      return true
    },
    advance(dt){
      if(disposed||loading)return
      const old=clock.now
      clock.advance(dt)
      if(clock.now.forecast.index!==old.forecast.index)changed()
    },
    wait(target){
      check()
      if(loading||!clock.wait(target))return reject('等待时间无效')
      changed()
      return true
    },
    inspect(){
      const world=structuredClone(clock.now)
      return {...snapshot(),inventory:structuredClone(inventory),world,dirty,recent:[...recent],actors:[...actors.values()].map(({id,name,job,place})=>
        ({id,name,job,place:id==='watchman'?world.watch.place:place,generation:leases.generation(id),met:met.has(id)}))}
    },
    serialize(position){check();return JSON.stringify({...snapshot(),position},null,2)},
    exported(){dirty=false},
    async restore(text,prepare=()=>{}){
      check()
      if(loading)throw Error('正在读取存档')
      loading=true
      try{
        const next=readSave(text,actors)
        await prepare({appearance:next.appearance,anchor:next.anchor,yaw:next.yaw})
        check()
        leases.clear()
        inventory=next.inventory
        met=new Set(next.met)
        appearance=next.appearance
        clock=createClock(next.gameSeconds,next.worldSeed)
        revision=Math.max(revision,next.revision)+1
        dirty=false
        return next.lost?'原落点已失效，已回到南局':'已恢复行旅记录'
      }catch(error){reject(error.message);throw error}
      finally{loading=false}
    },
    valid:leases.valid,
    dispose(){disposed=true;leases.clear()}
  }
}
