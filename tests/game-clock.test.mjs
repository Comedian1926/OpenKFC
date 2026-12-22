import assert from 'node:assert/strict'
import test from 'node:test'
import {createSession} from '../src/game/session.js'
import {createClock,worldAt,rate} from '../src/game/clock.js'
import {shiftDuration} from '../src/game/schedule.js'
import {forecasts,weatherState} from '../src/weather.js'
import {weatherAt,defaultSeed} from '../src/game/forecast.js'

const position={anchor:'academy-well',yaw:2.86,reset:false}
test('one simulated second is twelve world seconds, including split frames',()=>{
  for(const fps of [10,30,60,144]){
    const c=createClock()
    for(let i=0;i<fps;i++)c.advance(1/fps)
    assert.equal(c.now.seconds,12)
  }
})
test('four lighting periods, midnight, day count and twelve branches agree',()=>{
  const hours=Array.from({length:24},(_,i)=>worldAt(i*3600))
  assert.equal(new Set(hours.map(w=>w.branch)).size,12)
  for(const [i,phase] of [[0,1],[5,2],[7,3],[12,3],[17,0],[20,1]])assert.equal(hours[i].phase,phase)
  assert.equal(hours[11].branch,'子时')
  assert.equal(hours[11].day,1)
  assert.equal(hours[12].branch,'子时')
  assert.equal(hours[12].label,'00:00')
  assert.equal(hours[12].day,2)
})
test('hourly forecasts are addressable, cover all renderer keys, and previews do not consume state',()=>{
  const series=seed=>Array.from({length:48},(_,i)=>weatherAt(seed,i))
  const expected=series(defaultSeed)
  assert.deepEqual(expected.slice(0,5),['clear','rain','drizzle','fog','snow'])
  assert.deepEqual(new Set(expected),new Set(Object.keys(forecasts)))
  assert.notDeepEqual(series(defaultSeed+1),expected)
  assert.deepEqual(series(defaultSeed),expected)
})
test('walking, repeated waits and one jump agree during a transfer and across midnight',()=>{
  const step=createClock(),wait=createClock(),jump=createClock()
  for(const target of [3600,3612,3870,4140,7200,43200,61200,86400]){
    while(step.now.seconds<target)step.advance(Math.min(.1,(target-step.now.seconds)/rate))
    assert.ok(wait.wait(target))
    assert.deepEqual(step.now,wait.now)
    assert.deepEqual(step.now,worldAt(target))
  }
  jump.wait(86400)
  assert.deepEqual(jump.now,step.now)
  for(const invalid of [NaN,Infinity,0,86400,172801])assert.equal(jump.wait(invalid),false)
})
test('the same guard travels out and back and keeps identity during night duty',()=>{
  const game=createSession()
  const guard=game.bind('watchman',{})
  game.recognize(guard)
  const well=game.world.watch
  game.wait(3600+shiftDuration/2)
  assert.equal(game.world.watch.moving,true)
  assert.equal(game.inspect().actors[1].place,'fire-watch')
  const middle=game.world.watch.x
  game.wait(3600+shiftDuration)
  assert.equal(game.world.watch.work,'楼内值守')
  assert.equal(game.world.watch.y,.62)
  game.wait(7200+shiftDuration/2)
  assert.equal(game.world.watch.x,middle)
  game.wait(7200+shiftDuration)
  assert.deepEqual(game.world.watch,well)
  game.wait(12*3600)
  assert.equal(game.world.watch.place,'fire-watch')
  assert.deepEqual(game.inspect().met,['watchman'])
  assert.ok(game.valid(guard))
})
test('a half-faded save reconstructs all four channels, even after a manual preview',async()=>{
  const game=createSession(),weather=weatherState()
  game.wait(3612)
  weather.advance(1,1,game.world.forecast)
  const halfway=weather.climate.value.toArray()
  assert.equal(halfway[0],.5)
  const file=game.serialize(position)
  weather.set('snow',true)
  assert.equal(game.serialize(position),file)
  const loaded=createSession()
  await loaded.restore(file)
  weather.advance(.1,9,loaded.world.forecast)
  assert.deepEqual(weather.climate.value.toArray(),halfway)
  assert.deepEqual(loaded.world,game.world)
  loaded.advance(1)
  weather.advance(.1,10,loaded.world.forecast)
  assert.deepEqual(weather.climate.value.toArray(),forecasts.rain.slice(1))
})
test('rejected seeds keep old world and bindings intact, debug snapshots are detached',async()=>{
  const game=createSession(),token=game.bind('clerk',{})
  const data=JSON.parse(game.serialize(position))
  for(const worldSeed of [-1,1.5,2**32,null,'2950596'])
    await assert.rejects(game.restore(JSON.stringify({...data,worldSeed})))
  assert.ok(game.valid(token))
  game.inspect().world.watch.x=0
  assert.deepEqual(game.world,worldAt(0))
  await game.restore(JSON.stringify({...data,worldSeed:123,gameSeconds:3780}))
  assert.deepEqual(game.world,worldAt(3780,123))
})

test('the patrol follows clear street and step heights in both directions',async()=>{
  const {academyQuarter}=await import('../src/capital/taixue.js')
  const {createTravel}=await import('../src/travel.js')
  const {Group,MeshStandardMaterial}=await import('three')
  const solid=[],mat=new MeshStandardMaterial()
  const materials=new Proxy({label:()=>[0,0,1,1]},{get:(o,k)=>o[k]??mat})
  function obstacle(x,z,w,d,h,min=0,roof=null){solid.push({x,z,w:w/2,d:d/2,h,min,roof})}
  academyQuarter({root:new Group(),homes:new Group(),trees:new Group(),plants:{tree:()=>new Group()},materials,obstacle,structures:[]})
  const travel=createTravel(solid)
  for(const start of [3600,7200])for(let second=0;second<=shiftDuration;second++){
    const {x,y,z}=worldAt(start+second).watch
    const ground=travel.height(x,z,y,.001,1.8)
    assert.ok(Math.abs(ground-y)<.01,JSON.stringify({x,z,y,ground}))
  }
})
