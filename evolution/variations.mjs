// Held-out positions complement the visible browser replay. Run only on candidates.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {worldAt} from '../src/game/clock.js'
import {errand} from '../src/game/errand.js'
import {directionIsClear} from './round.mjs'

import {windReading} from '../src/game/windCompass.js'
import {hourLabel} from '../src/game/almanac.js'
import {survey} from './survey.mjs'
import {lookup} from './catalog.mjs'

const selected=process.env.OPENKFC_SCENARIO||'watchtower'
for(const seconds of [4170,15000,31620]){
  const {watch,label,forecast}=worldAt(seconds)
  test('送药指引区分上下楼 · '+label+' '+forecast.key,()=>{
    assert.equal(watch.place,'fire-watch')
    assert.equal(watch.moving,false)
    const inventory={item:{ownerId:'player'}}
    for(const dz of [.9,1.8,2.4]){
      const p={x:watch.x,z:watch.z+dz,y:7.05}
      const above=errand(inventory,watch,p)
      assert.equal(above.place,'fire-watch')
      if(selected==='watchtower'||selected==='experiment')
        assert.ok(directionIsClear({tower:{visible:true,detail:above.detail}}),above.detail)
      const below=errand(inventory,watch,{...p,y:watch.y})
      assert.equal(below.detail,'面向巡卒周衡')
    }
    const far=errand(inventory,watch,{x:watch.x+20,z:watch.z,y:7.05})
    assert.match(far.detail,/20 米/)
  })
}

test('所选系统通过跨时刻与位置扫描',()=>{
  const results=survey()
  const ids=selected==='experiment'?Object.keys(results):[lookup(selected).id]
  for(const id of ids){
    const result=results[id]
    assert.ok(result.samples>0)
    assert.equal(result.failures,0,JSON.stringify(result.example))
  }
})
test('同层、飞行、路上的任务和普通地标不能误报下楼',()=>{
  const {watch}=worldAt(4200)
  const quest={...watch,quest:true}
  const p={x:watch.x,y:watch.y,z:watch.z+2}
  const inventory={item:{ownerId:'player'}}
  assert.match(windReading(p,quest),/北.*2 米/)
  for(const state of [{air:true},{flight:true}]){
    const high={...p,y:7.05}
    assert.doesNotMatch(errand(inventory,watch,high,state).detail,/一楼/)
    assert.doesNotMatch(windReading(high,quest,state),/一楼/)
  }
  for(const target of [{...watch,quest:false},{...quest,moving:true}]){
    assert.match(windReading({...p,y:7.05},target),/北.*2 米/)
  }
})
test('不同种子和午夜预报保持时刻与当日标注',()=>{
  for(const seed of [0,110,0xffffffff])for(const t of [60,43199,43200,129510]){
    const now=worldAt(t,seed)
    const next=worldAt(now.forecast.next,seed)
    const label=hourLabel(now,next)
    assert.ok(label.includes(next.label))
    if(selected==='forecast'||now.day===next.day)assert.equal(label.includes('明日'),now.day!==next.day)
  }
})
