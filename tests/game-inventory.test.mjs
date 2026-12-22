import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {createSession} from '../src/game/session.js'
import {interactionTargets,reachable} from '../src/game/interaction.js'
import {actionFor,emptyInventory} from '../src/game/inventory.js'

const position={anchor:'academy-well',yaw:2.86,reset:false}
function setup(){
  const game=createSession()
  const clerk=game.bind('clerk',{}),watchman=game.bind('watchman',{})
  function offer(target='counter'){
    const inventory=game.inventory
    return {target,token:target==='counter'?clerk:watchman,inventory,
      instanceId:inventory.item?.instanceId,action:actionFor(inventory,target)}
  }
  function commit(order){return game.commit(order,offer(order.target))}
  return {game,offer,commit}
}

test('pickup, return, reissue and delivery transfer only one seal even with repeated inputs',()=>{
  const {game,offer,commit}=setup()
  const take=offer()
  assert.equal(commit(offer('watchman')),false)
  assert.ok(commit(take))
  assert.equal(commit(take),false)
  const stale=offer('watchman'),giveBack=offer()
  assert.equal(game.inventory.item.quantity,1)
  assert.ok(commit(giveBack))
  assert.equal(game.inventory.item.ownerId,'clerk')
  assert.equal(commit(giveBack),false)
  assert.ok(commit(offer()))
  assert.notEqual(game.inventory.item.instanceId,stale.instanceId)
  assert.equal(commit(stale),false)
  game.select('traveler')
  game.wait(3612)
  const deliver=offer('watchman')
  assert.equal(commit({...deliver,instanceId:stale.instanceId}),false)
  assert.equal(commit({...deliver,token:take.token}),false)
  assert.ok(commit(deliver))
  assert.equal(commit(deliver),false)
  assert.equal(commit(offer()),false)
  assert.equal(game.inventory.item.ownerId,'watchman')
  assert.equal(game.inventory.coins,20)
  assert.deepEqual(game.inventory.receipt,{instanceId:deliver.instanceId,recipientId:'watchman',amount:20,at:3612})
  assert.ok(game.inspect().dirty)
})
test('a stale model, a departed target and another scene cannot authorize a transfer',()=>{
  const {game,offer,commit}=setup()
  assert.ok(commit(offer()))
  const order=offer('watchman'),before=game.serialize(position)
  assert.equal(game.commit(order,null),false)
  const foreign=setup().offer()
  assert.equal(game.commit(foreign,foreign),false)
  const token=game.bind('watchman',{})
  assert.equal(game.commit(order,order),false)
  assert.equal(game.commit(order,{...order,token}),false)
  assert.equal(game.serialize(position),before)
  const fresh={...order,token}
  assert.ok(game.commit(fresh,fresh))
})
test('v2 migration and v3 checkpoints preserve inventory with no reward replay',async()=>{
  const {game,offer,commit}=setup()
  const legacy=JSON.parse(game.serialize(position))
  legacy.schemaVersion=2
  delete legacy.inventory
  assert.ok(commit(offer()))
  const held=game.serialize(position)
  assert.ok(commit(offer('watchman')))
  const paid=game.serialize(position)
  const loaded=createSession()
  await loaded.restore(held)
  assert.equal(loaded.inventory.item.ownerId,'player')
  await loaded.restore(paid)
  await loaded.restore(paid)
  assert.deepEqual(loaded.inventory,game.inventory)
  assert.equal(loaded.inventory.coins,20)
  assert.equal(loaded.inspect().dirty,false)
  loaded.inspect().inventory.coins=0
  assert.equal(loaded.inventory.coins,20)
  await loaded.restore(JSON.stringify(legacy))
  assert.deepEqual(loaded.inventory,emptyInventory())
})
test('invalid inventory or mismatched receipts are rejected before changing the scene',async()=>{
  const {game,offer,commit}=setup()
  commit(offer())
  commit(offer('watchman'))
  const raw=game.serialize(position),{item,receipt}=game.inventory
  let prepared=0
  for(const fields of [{item:null},{batch:0},{batch:-1},{coins:40},{coins:.5},{coins:-1},{receipt:null},
    {item:{...item,definitionId:'herbs'}},{item:{...item,ownerId:'player'}},{item:{...item,quantity:2}},
    {item:{...item,recipientId:'clerk'}},{receipt:{...receipt,amount:40}},{receipt:{...receipt,at:1}},
    {receipt:{...receipt,instanceId:'nanju-123'}}]){
    const data=JSON.parse(raw)
    Object.assign(data.inventory,fields)
    await assert.rejects(game.restore(JSON.stringify(data),()=>prepared++))
  }
  assert.equal(prepared,0)
  assert.equal(game.serialize(position),raw)
})
test('distance, walls, floors, facing and movement modes gate access from the player feet',()=>{
  const state={p:new Vector3(-164,0,54.55),yaw:Math.PI}
  const near=(s,ground=()=>0)=>reachable(s,-164,0,56.55,2.75,ground)
  assert.ok(near(state))
  assert.equal(near(state,(x,z)=>Math.abs(z-55.6)<.06?3:0),false)
  assert.equal(near({...state,yaw:0}),false)
  assert.equal(near({...state,p:new Vector3(-164,3.83,54.55)}),false)
  assert.equal(near({...state,p:new Vector3(-164,0,52)}),false)
  for(const key of ['ride','swimming','flight','air','ragdoll'])assert.equal(near({...state,[key]:true}),false)
})
test('standing at the same coordinates on a different floor or facing away never opens the chart',()=>{
  const game=createSession(),camera=new PerspectiveCamera(70,1.5,.1,100),state={p:new Vector3()}
  const root=new Group(),actors=['clerk','watchman'].map(id=>{
    const model=new Group()
    root.add(model)
    return {id,root:model,token:game.bind(id,model)}
  })
  const candidate=interactionTargets(game,{state,worldHeight:()=>0},actors,camera)
  function pose(x,y,z,yaw){
    state.p.set(x,y,z)
    state.yaw=yaw
    camera.position.set(x,y+1.67,z)
    camera.rotation.set(-.1,-yaw,0,'YXZ')
    camera.updateMatrixWorld()
    return candidate()
  }
  assert.equal(pose(-204.3,7.05,44.31,Math.PI/2).action,'chart')
  assert.equal(pose(-204.3,3.83,44.31,Math.PI/2),null)
  assert.equal(pose(-204.3,7.05,44.31,-Math.PI/2),null)
  assert.equal(pose(-184.7,.2,89.57,2.84).action,'take')
  actors[0].root.removeFromParent()
  assert.equal(candidate(),null)
})
