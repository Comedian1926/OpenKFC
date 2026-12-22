import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaultSeed} from '../src/game/forecast.js'
import {rate} from '../src/game/clock.js'
import {cast,places} from '../src/game/characters.js'
import {createSession,gameplayEnabled} from '../src/game/session.js'
import {checkpoint,maxBytes} from '../src/game/save.js'
import {destinations} from '../src/layout.js'
import links from '../src/capital/visitLinks.json' with {type:'json'}

const sample=readFileSync(new URL('./fixtures/kaifeng-v1.json',import.meta.url),'utf8')
const position=JSON.parse(sample).position
test('only explicit travel starts opt in, including with debug or independent crowds',()=>{
  const enabled=(search,hash='')=>gameplayEnabled(new URLSearchParams(search),hash,links)
  assert.ok(enabled('play=1'))
  assert.ok(enabled('play=1&debug&manual&people=1','#dispensary'))
  for(const hash of ['#walk-16','#caravan','#people-1','#city-film','#bian-film','#tingyu-spz','#toString'])
    assert.equal(enabled('play=1',hash),false)
  for(const params of ['','people=1','play=0','play=1&tingyu','play=1&debug&bakeProbe','play=1&debug&bakeShops'])
    assert.equal(enabled(params),false)
})
test('two sessions own independent actors, time and immutable diagnostic copies',()=>{
  const a=createSession(),b=createSession()
  assert.deepEqual(a.inspect(),b.inspect())
  const token=a.bind('watchman',{})
  a.advance(.1)
  a.advance(-1)
  a.advance(NaN)
  assert.equal(a.inspect().gameSeconds,1.2)
  assert.equal(b.recognize(token),false)
  a.inspect().actors[1].id='clerk'
  a.inspect().player.appearance='traveler'
  a.inspect().met.push('watchman')
  assert.deepEqual(a.inspect().met,[])
  assert.deepEqual(a.inspect().player,b.inspect().player)
  assert.equal(a.inspect().actors[1].id,'watchman')
  a.dispose()
  assert.equal(a.recognize(token),false)
  assert.throws(()=>a.bind('watchman',{}))
  assert.equal(b.inspect().gameSeconds,0)
  b.dispose()
})
test('duplicate, reserved or missing IDs and invalid posts fail at registration, names may coincide',()=>{
  for(const second of [{id:'clerk'},{id:''},{id:'player'},{place:'missing'}])
    assert.throws(()=>createSession([cast[0],{...cast[1],...second}]))
  const game=createSession(cast.map(a=>({...a,name:'张三'})))
  assert.throws(()=>game.bind('absent',{}))
  game.recognize(game.bind('clerk',{}))
  assert.deepEqual(game.inspect().met,['clerk'])
})
test('reused models and late callbacks cannot steal a new binding or duplicate a meeting',()=>{
  const game=createSession(),model={}
  const stale=game.bind('clerk',model)
  const next=game.bind('watchman',model)
  assert.equal(game.release(stale),false)
  assert.equal(game.recognize(stale),false)
  assert.ok(game.recognize(next))
  assert.ok(game.recognize(next))
  for(let i=0;i<20;i++){
    const token=game.bind('watchman',{})
    assert.equal(game.recognize(next),false)
    assert.ok(game.recognize(token))
    assert.ok(game.release(token))
  }
  game.select('traveler')
  assert.deepEqual(game.inspect().met,['watchman'])
  assert.equal(game.inspect().revision,2)
  assert.equal(game.inspect().recent.length,5)
  assert.equal(game.inspect().player.id,'player')
})
test('v1 restores across sessions and invalidates every pre-load token, even at the same post',async()=>{
  const game=createSession(),model={}
  model.self=model
  const token=game.bind('clerk',model)
  await game.restore(sample,async next=>assert.deepEqual(next,{appearance:'traveler',anchor:'academy-well',yaw:2.86}))
  assert.equal(game.recognize(token),false)
  const rebind=game.bind('clerk',model)
  assert.ok(rebind.generation>token.generation)
  const text=game.serialize(position)
  assert.deepEqual(JSON.parse(text),{...JSON.parse(sample),revision:4,schemaVersion:3,inventory:{batch:0,item:null,coins:0,receipt:null},worldSeed:defaultSeed,gameSeconds:81.25*rate})
  const other=createSession()
  await other.restore(text)
  assert.deepEqual(other.inspect().met,game.inspect().met)
  assert.equal(other.inspect().gameSeconds,81.25*rate)
  assert.equal(other.inspect().actors[0].generation,null)
})
test('malformed and unsupported files never reach the scene and failed preparation retains the session',async()=>{
  const game=createSession(),token=game.bind('clerk',{})
  game.recognize(token)
  const before=game.serialize(position)
  let prepared=0
  const invalid=['{','null','0'.repeat(maxBytes+1),'京'.repeat(maxBytes/2),sample.replace('81.25','1e400')]
  for(const fields of [{schemaVersion:3},{schemaVersion:2},{contentVersion:0},{player:{id:'player',appearance:'bogus'}},
    {player:{id:'clerk',appearance:'hero'}},{met:['watchman','watchman']},{met:['missing']},{met:null},
    {revision:-2},{gameSeconds:-1},{position:{...position,yaw:42}},{position:null}])
    invalid.push(JSON.stringify({...JSON.parse(sample),...fields}))
  for(const bad of invalid)await assert.rejects(game.restore(bad,()=>prepared++))
  assert.equal(prepared,0)
  await assert.rejects(game.restore(sample,()=>{throw Error('asset load failed')}))
  assert.equal(game.serialize(position),before)
  assert.ok(game.valid(token))
  assert.ok(game.inspect().dirty)
})
test('only authored ground anchors can restore, unavailable sites fall back with a warning',async()=>{
  const anchors=places.map(id=>({id,...destinations.find(d=>d.name===links[id])}))
  for(const p of anchors){
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z)&&!p.roof)
    const state={p,yaw:.4}
    assert.equal(checkpoint(state,anchors).anchor,p.id)
    assert.equal(checkpoint(state,anchors).reset,false)
    for(const key of ['air','swimming','ragdoll','ride','flight'])
      assert.deepEqual(checkpoint({...state,[key]:true},anchors),{anchor:p.id,reset:true,yaw:p.yaw})
  }
  const message=await createSession().restore(sample.replace('academy-well','removed'),next=>{
    assert.equal(next.anchor,'dispensary')
    assert.equal(next.yaw,null)
  })
  assert.match(message,/南局/)
})
test('while the scene prepares a restore, a second import or a late observation cannot overwrite it',async()=>{
  const game=createSession(),token=game.bind('clerk',{})
  let finish
  const loading=game.restore(sample,()=>new Promise(resolve=>{finish=resolve}))
  await assert.rejects(game.restore(sample),/正在读取/)
  assert.equal(game.select('traveler'),false)
  assert.equal(game.recognize(token),false)
  game.advance(.5)
  assert.equal(game.inspect().gameSeconds,0)
  finish()
  await loading
  assert.equal(game.valid(token),false)
  assert.equal(game.inspect().gameSeconds,81.25*rate)
})
