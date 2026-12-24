import {appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {inCity} from './replay.mjs'

export async function playReplay(web,out,plan,supplement=false){
  return inCity(web,'#'+plan.place,async page=>{
    page.setDefaultTimeout(20000)
    await page.evaluate(()=>window.__blade.frame(0))
    const panel=page.locator('#pastimes'),picker=panel.locator('select')
    const moves=panel.locator('.moves button')
    const text=selector=>panel.locator(selector).innerText()
    const pose=()=>page.evaluate(()=>window.__blade.travel.state.p.toArray())
    const origin=await pose()
    async function capture(name){
      await panel.locator('img').evaluate(img=>img.decode())
      await page.screenshot({path:join(out,name+'.png')})
    }
    async function observe(){
      return panel.evaluate(el=>({
        status:el.dataset.status,stats:el.querySelector('strong').innerText,
        message:el.querySelector('output').innerText,alt:el.querySelector('img').alt,
        actions:[...el.querySelectorAll('.moves button')].map(b=>[b.lastChild.textContent,b.disabled])
      }))
    }
    async function perform(n,input){
      const button=moves.nth(n-1)
      assert.ok(await button.isVisible()&&await button.isEnabled(),'不可用操作 '+n)
      if(input==='keyboard')await page.keyboard.press('Digit'+n)
      else if(input==='touch')await button.tap()
      else await button.click()
    }
    async function path(sequence,expected,input,name=expected){
      const trace=[]
      for(const n of sequence){
        const old=await observe()
        assert.equal(old.status,'playing')
        await perform(n,input)
        const now=await observe()
        appendFileSync(join(out,'steps.jsonl'),JSON.stringify({path:name,step:trace.length+1,input:n,observed:now})+'\n')
        assert.notDeepEqual(now,old,'操作没有可观察的结果')
        trace.push(now)
        if(input==='keyboard'&&trace.length===Math.ceil(sequence.length/2))await capture('progress')
      }
      assert.equal(trace.at(-1).status,expected)
      assert.equal(await moves.count(),0)
      const record=await text('footer span')
      await page.keyboard.press('Digit1')
      assert.equal(await text('footer span'),record)
      await capture(name)
      return {trace,record}
    }
    await page.screenshot({path:join(out,'city.png')})
    await page.keyboard.press('i')
    await panel.waitFor()
    if(await picker.isVisible())await picker.selectOption({label:plan.title})
    assert.equal(await text('h2'),plan.title)
    const initial=await observe()
    assert.ok(initial.status==='playing'&&initial.actions.length>=2&&initial.actions.length<=6)
    await capture('start')
    await perform(plan.win[0],'keyboard')
    await page.keyboard.press('Escape')
    await panel.waitFor({state:'hidden'})
    await page.locator('#openPastimes').click()
    assert.deepEqual(await observe(),initial,'中断后不能重新开局')
    const lost=await path(plan.lose,'lost','mouse')
    await panel.locator('.retry').click()
    assert.deepEqual(await observe(),initial,'重试改变了起点')
    const won=await path(plan.win,'won','keyboard')
    assert.equal(lost.record,'战绩　0 胜 · 1 负')
    assert.equal(won.record,'战绩　1 胜 · 1 负')
    const extra=[]
    let wins=1,losses=1
    for(const {steps,expect} of plan.extra??[]){
      await panel.locator('.retry').click()
      assert.deepEqual(await observe(),initial,'补充回放改变了起点')
      const result=await path(steps,expect,'mouse','extra-'+(extra.length+1))
      if(expect==='won')wins++
      else losses++
      assert.equal(result.record,'战绩　'+wins+' 胜 · '+losses+' 负')
      extra.push({steps,expect,...result})
    }
    let touch
    if(supplement){
      await page.setViewportSize({width:390,height:844})
      await panel.locator('.retry').tap()
      assert.deepEqual(await observe(),initial,'触屏重试改变了起点')
      touch=await path(plan.win,'won','touch','touch-win')
      assert.deepEqual(touch.trace,won.trace,'触屏与键盘胜局不一致')
      assert.equal(touch.record,'战绩　'+(wins+1)+' 胜 · '+losses+' 负')
      await page.setViewportSize({width:960,height:540})
    }
    await panel.locator('.next').click()
    const next=await observe()
    assert.equal(next.status,'playing')
    await page.setViewportSize({width:390,height:844})
    await capture('narrow')
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'窄屏横向溢出')
    const legal=next.actions.findIndex(([,disabled])=>!disabled)
    assert.ok(legal>=0)
    await moves.nth(legal).tap()
    assert.notDeepEqual(await observe(),next,'触屏没有改变局势')
    await page.setViewportSize({width:780,height:360})
    await capture('landscape')
    await page.keyboard.press('i')
    await panel.waitFor({state:'hidden'})
    assert.deepEqual(await pose(),origin,'数字键意外触发城市传送')
    return {initial,lost,won,extra,next,origin,touch}
  },true)
}
