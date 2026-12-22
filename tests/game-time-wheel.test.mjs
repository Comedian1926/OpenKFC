import test from 'node:test'
import assert from 'node:assert/strict'
import {dialTime} from '../src/game/timeWheel.js'
import {worldAt} from '../src/game/clock.js'

test('the dial previews the next occurrence across midnight and rounds to ten minutes',()=>{
  assert.equal(dialTime(0,12),86400)
  assert.equal(dialTime(1,12+5/60),600)
  assert.equal(dialTime(600,12+10/60),87000)
  assert.equal(worldAt(dialTime(0,0)).label,'00:00')
  assert.equal(worldAt(dialTime(0,0)).day,2)
  assert.equal(worldAt(dialTime(43210,23)).label,'23:00')
  for(const t of [0,310.123,124000.125,5*86400]){
    for(let h=0;h<24;h++){
      const next=dialTime(t,h)
      assert.ok(t<next&&next<=t+86400)
      assert.equal(worldAt(next).hour,h)
    }
  }
})
