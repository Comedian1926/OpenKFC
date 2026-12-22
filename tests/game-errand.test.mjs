import test from 'node:test'
import assert from 'node:assert/strict'
import {errand,counter} from '../src/game/errand.js'
import {worldAt} from '../src/game/clock.js'
import {emptyInventory,restoreInventory} from '../src/game/inventory.js'

const player={x:-190.7,z:86.6}
const noon=worldAt(0).watch
const held=restoreInventory({batch:1,item:{instanceId:'nanju-1',definitionId:'sealed-medicine',ownerId:'player',recipientId:'watchman',quantity:1},coins:0,receipt:null},0)

test('errand points to the counter at spawn and after a return',()=>{
  assert.deepEqual(errand(emptyInventory(),noon,player),{title:'南局取药',detail:'东南 · 8 米',place:'dispensary'})
  assert.equal(errand({item:{ownerId:'clerk'}},noon,counter).detail,'面向柜台药包')
})

test('carried medicine follows the watchman through his weather shift',()=>{
  assert.equal(errand(held,noon,player).place,'academy-well')
  assert.equal(errand(held,noon,noon).detail,'面向巡卒周衡')
  const moving=worldAt(3800).watch,arrived=worldAt(4200).watch
  assert.equal(errand(held,moving,player).title,'周衡正往望火楼')
  assert.equal(errand(held,moving,moving).detail,'面向巡卒周衡')
  assert.equal(errand(held,arrived,player).title,'送药至望火楼')
  assert.equal(errand(held,arrived,player).place,'fire-watch')
})

test('a receipt clears the destination and shows the credited balance',()=>{
  assert.deepEqual(errand({receipt:{},coins:20},noon,player),{title:'周衡已签收',detail:'查看收据 · 20 文'})
})
