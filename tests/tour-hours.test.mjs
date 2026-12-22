import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createArchitecture} from '../src/architecture.js'
import {eastSluice} from '../src/capital/eastSluice.js'
import {gateAhead,tourGateHint} from '../src/capital/tourHours.js'
import {schedule} from '../src/capital/bianCourse.js'
import {createClock} from '../src/game/clock.js'
import {gameplayEnabled} from '../src/game/session.js'
import {walks} from '../src/walks.js'

const contacts=[]
const sluice=eastSluice(new Group(),createArchitecture().materials,contacts)
const gate=contacts.at(-1)
const [u,v]=gate.axis
const point=(along,depth)=>[gate.x+along*u-depth*v,gate.z+along*v+depth*u]
const id='grand-walk/bian'

test('only the two low crossings and their connected tour warn at entry',()=>{
  const routes=walks.filter(w=>/^(grand-walk|country-passage|bian-passage|wall-passage|trade-passage)\//.test(w.id))
  assert.deepEqual(['grand-walk','country-passage','bian-passage','wall-passage','trade-passage']
    .map(f=>routes.filter(w=>w.id.startsWith(f+'/')).length),[5,28,30,30,24])
  assert.deepEqual(routes.filter(w=>tourGateHint(w.id)).map(w=>w.id),
    ['bian-passage/outer-south','bian-passage/outer-north',id])
  assert.match(tourGateHint(id),/东水门南北栈夜间落闸/)
  for(const side of [-1,1]){
    const [x,z]=point(12*side,2*side),p={x,z,y:.12},target=point(12*side,-5*side)
    assert.ok(gateAhead(id,p,target,gate))
    assert.ok(!gateAhead(id,p,target,null))
    assert.ok(!gateAhead(id,p,point(12*side,4*side),gate))
    assert.ok(!gateAhead(id,{...p,y:9.24},target,gate))
    assert.ok(!gateAhead('wall-passage/汴水东关',p,target,gate))
    assert.ok(!gateAhead('trade-passage/tow',p,target,gate))
  }
})

test('the clock requests night, but traffic and then feet keep the leaf up until clear',()=>{
  const clock=createClock(7*3600-1),traffic=schedule()
  assert.equal(clock.now.phase,2)
  clock.advance(.1)
  assert.equal(clock.now.phase,3)
  traffic.setHour(clock.now.phase)
  sluice.setHour(clock.now.phase)
  const [x,z]=point(0,8),bank={x,z,y:0}
  const first=traffic.advance(.1)
  assert.ok(first.passing)
  sluice.update(bank,first.passing)
  assert.ok(gate.min>5)
  let t=.1,state=first
  while(t<60&&state.passing)state=traffic.advance(t+=.1)
  assert.ok(!state.passing&&state.speed===0)
  sluice.update({x:gate.x,z:gate.z,y:.12},state.passing)
  assert.ok(gate.min>5)
  sluice.update(bank,state.passing)
  assert.ok(gate.min<0)
  assert.ok(clock.wait(17*3600-1))
  assert.equal(clock.now.phase,3)
  clock.advance(.1)
  assert.equal(clock.now.phase,0)
  traffic.setHour(clock.now.phase)
  sluice.setHour(clock.now.phase)
  sluice.update(bank)
  assert.ok(traffic.advance(t+.1).speed>0&&gate.min>5)
})

test('numbered walks and aerial links are scene entries even with play requested',()=>{
  const params=new URLSearchParams('play=1')
  assert.ok(gameplayEnabled(params,'',{}))
  for(const hash of ['#walk-1568','#bian-voyage','#bian-voyage-7'])
    assert.ok(!gameplayEnabled(params,hash,{}))
})
