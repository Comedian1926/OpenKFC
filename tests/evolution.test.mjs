import test from 'node:test'
import assert from 'node:assert/strict'
import {round,directionIsClear} from '../evolution/round.mjs'

const wrong={tower:{detail:'面向巡卒周衡',visible:true}}
const fixed={tower:{detail:'请到一楼找周衡',visible:true}}
function simulate(observations,attempts=2,code='candidate'){
  const evidence=[],requests=[]
  const result=round({
    observe(stage,source){
      const value=observations.shift()
      if(value instanceof Error)throw value
      if(stage!=='before')assert.equal(source,code)
      return value
    },
    generate(input){requests.push(input);return code},
    attempts,record(data){evidence.push(data)}
  })
  return {result,evidence,requests}
}

test('a clean baseline or a scan never spends a model call',async()=>{
  for(const [observation,status] of [[fixed,'clear'],[wrong,'found']]){
    const run=simulate([observation],status==='clear'?2:0)
    assert.equal(await run.result,status)
    assert.equal(run.requests.length,0)
  }
})
test('a visible improvement can be proposed after one correction',async()=>{
  const run=simulate([wrong,wrong,fixed])
  assert.equal(await run.result,'review')
  assert.equal(run.requests[1].before,wrong)
  assert.match(run.requests[1].feedback,/面向巡卒周衡/)
  assert.deepEqual(run.evidence.map(x=>x.stage),['before','attempt-1','attempt-2'])
})
test('a broken baseline stops before generation',async()=>{
  const run=simulate([Error('missing save')])
  await assert.rejects(run.result,/missing save/)
  assert.equal(run.requests.length,0)
})
test('a missing replay cannot be turned into acceptance or a blind retry',async()=>{
  const run=simulate([wrong,Error('browser timeout'),fixed])
  assert.equal(await run.result,'unobserved')
  assert.equal(run.requests.length,1)
  assert.match(run.evidence[1].error,/timeout/)
})
test('failed checks never promote a candidate, even after retrying',async()=>{
  const broken=Object.assign(Error('test failed'),{checkFailed:true})
  const run=simulate([wrong,broken,wrong,fixed])
  assert.equal(await run.result,'rejected')
  assert.equal(run.requests.length,2)
  assert.equal(run.requests[1].feedback,'test failed')
})
test('no diff stops the round and hidden guidance cannot pass',async()=>{
  assert.equal(await simulate([wrong],2,null).result,'stopped')
  assert.equal(directionIsClear({tower:{...fixed.tower,visible:false}}),false)
  assert.equal(directionIsClear({tower:{...fixed.tower,detail:'面向巡卒周衡（一楼）'}}),false)
})
