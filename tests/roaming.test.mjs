import test from 'node:test'
import assert from 'node:assert/strict'
import {createTravel,ground} from '../src/travel.js'
import {BANK,destinations,district} from '../src/layout.js'
import {windStops} from '../src/game/windCompass.js'
import {crowdEnabled} from '../src/market/cityLibrary.js'
import {streetNote} from '../src/capital/streetNotes.js'
import visitLinks from '../src/capital/visitLinks.json' with {type:'json'}

test('坊巷志在御街、潘府及南局就地显示，离开地面后隐藏',()=>{
  for(const [name,x,z] of [['御街杈子',0,-60],['潘府',-182.55,58.7],['熟药惠民南局',-184.7,88.9]]){
    const at=y=>streetNote({p:{x,y,z},yaw:0,pitch:0})
    const note=at(0)
    assert.equal(note?.name,name)
    assert.ok(note.source&&note.body)
    assert.equal(at(8),null)
  }
})

test('roaming, tours and quest arrivals include the street crowd by default',()=>{
  const enabled=(params='',hash='')=>crowdEnabled(new URLSearchParams(params),hash,visitLinks)
  assert.ok(enabled())
  assert.ok(enabled('quality=low'))
  assert.ok(enabled('play=1','#dispensary'))
  for(const hash of ['#people-1','#walk-12','#bian-voyage-2','#fanlou','#zhouqiao']){
    assert.ok(enabled('',hash))
    assert.ok(!enabled('people=0',hash))
  }
  assert.ok(!enabled('people=0'))
  assert.ok(!enabled('cast=guards'))
  assert.ok(!enabled('','#cinema-1'))
  assert.ok(enabled('people=1','#cinema-1'))
})

test('free roam and the first travel shortcut start outside Tingyu facing east along the bank',()=>{
  const {state,go,move,keys}=createTravel([])
  const {p}=state
  const entry=p.clone()
  assert.equal(district(p.x,p.z),'听雨楼')
  assert.ok(p.z>BANK&&p.z<destinations.find(d=>d.name==='听雨楼正门').z)
  assert.ok(!destinations[0].roof)
  assert.equal(p.y,ground(p.x,p.z))
  keys.add('KeyW')
  for(let i=0;i<60;i++)move(1/60)
  assert.ok(p.x>entry.x+4)
  assert.ok(Math.abs(p.z-entry.z)<.5)
  go(0)
  assert.deepEqual(p,entry)
  assert.equal(state.air,false)
})

test('the HUD counts the three jumps and recovers on landing',()=>{
  const {state,leap,move}=createTravel([])
  assert.equal(state.leapsLeft,3)
  for(const left of [2,1,0,0]){
    leap()
    move(1/60)
    assert.equal(state.leapsLeft,left)
  }
  for(let i=0;i<180&&state.air;i++)move(1/60)
  assert.equal(state.leapsLeft,3)
})

test('wind keeps a moving errand and a distant pin ahead of local landmarks',()=>{
  const p={x:0,z:0},quest={x:-5,z:0},pin={x:105,z:0}
  const stops=[pin,{x:9,z:0},{x:-4,z:0},{x:1,z:0},{x:6,z:0},{x:4,z:0}]
  const original=stops.slice()
  assert.deepEqual(windStops(p,stops,quest,pin),[quest,pin,stops[5],stops[4]])
  assert.deepEqual(windStops(p,stops,null,null),[stops[2],stops[5],stops[4],stops[1]])
  assert.deepEqual(stops,original)
})
