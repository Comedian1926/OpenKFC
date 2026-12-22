// Fast GitHub check of game logic. Independent review also requires rendered evidence.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {createSession} from '../src/game/session.js'
import {interactionTargets} from '../src/game/interaction.js'
import {errand} from '../src/game/errand.js'
import {survey} from './survey.mjs'
import {scenarios} from './catalog.mjs'

const save=readFileSync(new URL('../tests/fixtures/held.save.json',import.meta.url),'utf8')
const game=createSession()
await game.restore(save)
assert.equal(game.wait(4200),true)
const {watch,forecast,seconds}=game.world
assert.equal(seconds,4200)
assert.equal(forecast.key,'rain')
assert.equal(watch.work,'楼内值守')
assert.equal(game.inventory.item.ownerId,'player')
const actor=new Group()
new Group().add(actor)
actor.position.set(watch.x,watch.y,watch.z)
const actors=[{id:'watchman',root:actor,token:game.bind('watchman',actor)}]
function pose(y,z,yaw){
  const p=new Vector3(-204.3,y,z)
  const camera=new PerspectiveCamera(60,16/9,.1,100)
  camera.position.copy(p).y+=1.35
  camera.rotation.y=-yaw
  camera.updateMatrixWorld()
  const offer=interactionTargets(game,{state:{p,yaw},worldHeight:()=>0},actors,camera)()
  return {detail:errand(game.inventory,watch,p).detail,offer}
}

const tower=pose(7.05,44.31,Math.PI/2)
assert.equal(tower.offer?.action,'chart')
const desk=()=>pose(.62,45.27,0)
const ground=desk()
assert.equal(ground.detail,'面向巡卒周衡')
assert.equal(ground.offer?.action,'deliver')
assert.ok(game.commit(ground.offer,desk().offer))
assert.equal(game.commit(ground.offer,desk().offer),false)
assert.equal(game.inventory.coins,20)
assert.equal(game.inventory.receipt.instanceId,ground.offer.instanceId)
const restored=createSession()
await restored.restore(game.serialize(JSON.parse(save).position))
assert.deepEqual(restored.inventory,game.inventory)
const results=survey()
const findings=scenarios.filter(s=>results[s.id].failures>0).map(({id,title})=>({id,title}))
console.log(JSON.stringify({mode:'logic',status:findings.length?'found':'clear',results,findings,seconds,weather:forecast.key,
  tower:tower.detail,chart:tower.offer.action,ground:ground.detail,delivery:ground.offer.action,
  restoredCoins:restored.inventory.coins},null,2))
