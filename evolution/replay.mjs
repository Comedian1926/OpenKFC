// Reuse the game's manual clock and the real save importer. No server or live network.
import assert from 'node:assert/strict'
import {readFile,realpath} from 'node:fs/promises'
import {join,sep} from 'node:path'
import {chromium} from 'playwright'
import {inspectViews} from './experiments.mjs'

export async function inCity(web,entry,inspect,hasTouch=false){
  const dir=await realpath(web)
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
  try{
    const page=await browser.newPage({hasTouch,viewport:{width:960,height:540},serviceWorkers:'block',reducedMotion:'reduce'})
    page.setDefaultTimeout(120000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
    await page.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url())
      if(url.origin!=='https://openkfc.test')return route.abort()
      try{
        const file=await realpath(join(dir,decodeURIComponent(url.pathname)))
        if(!file.startsWith(dir+sep))return route.abort()
        const range=/^bytes=(\d+)-(\d+)$/.exec(request.headers().range)
        if(!range)return await route.fulfill({path:file})
        const data=await readFile(file),start=Number(range[1]),end=Number(range[2])
        await route.fulfill({status:206,body:data.subarray(start,end+1),
          headers:{'Content-Range':`bytes ${start}-${end}/${data.length}`}})
      }catch(e){
        if(!page.isClosed())errors.push(url.pathname+' '+e.message)
        await route.abort().catch(()=>{})
      }
    })
    await page.goto('https://openkfc.test/index.html?debug&manual&backend=webgl2&quality=low'+entry,{timeout:180000})
    await page.waitForFunction(()=>window.__blade||document.querySelector('#loading.failed'),null,{timeout:180000})
    assert.ok(await page.evaluate(()=>!!window.__blade),errors.join('\n')||'启动失败')
    const result=await inspect(page)
    assert.deepEqual(errors,[])
    return result
  }finally{await browser.close()}
}

export async function replay(web,out,{cases=[],discover=false,supplement,legacy,repair}={}){
  const save=JSON.parse(await readFile(new URL('../tests/fixtures/held.save.json',import.meta.url)))
  save.gameSeconds=4200
  return inCity(web,'&play=1#dispensary',async page=>{
    const step=pose=>page.evaluate(pose=>{
      const b=window.__blade,s=b.travel.state
      if(pose){
        const [x,y,z,yaw]=pose
        s.p.set(x,y,z)
        Object.assign(s,{yaw,pitch:0,thirdPerson:false})
      }
      b.frame(0)
      const prompt=document.querySelector('#interact'),detail=document.querySelector('#gameBook span')
      const {world,inventory}=b.game()
      return {position:s.p.toArray(),seconds:world.seconds,weather:world.forecast.key,watch:world.watch,
        detail:detail.innerText,visible:!!detail.getClientRects().length,
        action:prompt.hidden?'':prompt.lastChild.textContent,inventory}
    },pose)
    const load=async buffer=>{
      await page.locator('#journal input').setInputFiles({name:'test.json',mimeType:'application/json',buffer})
      await page.locator('#journal').waitFor({state:'hidden'})
    }
    const capture=(i,panel)=>page.screenshot({path:join(out,`sample-${i}-${panel}.jpg`),quality:82})
    const inspect=()=>inspectViews({page,step,load,save,capture,captureHud:repair?.panel==='hud'},cases)
    await step()
    if(discover){
      const samples=await inspect()
      return {samples}
    }
    const result={}
    // Registered scenarios always run the original complete comparison.
    if(!supplement||supplement.includes('delivery')){
      await page.keyboard.press('l')
      await load(Buffer.from(JSON.stringify(save)))
      await step()
      const tower=await step([-204.3,7.05,44.31,Math.PI/2])
      await page.screenshot({path:join(out,'tower.jpg'),quality:86})
      console.log('望火楼三层',tower.detail,tower.action,tower.position)
      assert.equal(tower.weather,'rain')
      assert.equal(tower.seconds,4200)
      assert.equal(tower.watch.work,'楼内值守')
      assert.equal(tower.inventory.item?.ownerId,'player')
      assert.equal(tower.visible,true,'任务提示不可见')
      assert.equal(tower.action,'查看巡街图')
      // Inspect the same target through a second, independent navigation UI.
      await page.keyboard.press('x')
      const wind=page.locator('#windRose')
      assert.equal(await wind.locator('.windInfo strong').innerText(),'巡卒周衡')
      const compass=await wind.locator('.windInfo span').innerText()
      await page.screenshot({path:join(out,'compass.jpg'),quality:86})
      await page.keyboard.press('ArrowRight')
      assert.notEqual(await wind.locator('.windInfo strong').innerText(),'巡卒周衡')
      await page.keyboard.press('x')
      await step()
      await page.keyboard.press('e')
      await page.locator('#decline').click()
      const desk=[-204.3,.62,45.27,0]
      const ground=await step(desk)
      await page.screenshot({path:join(out,'desk.jpg'),quality:86})
      console.log('望火楼一层',ground.detail,ground.action,ground.position)
      assert.equal(ground.detail,'面向巡卒周衡')
      assert.equal(ground.action,'交付药包')
      await page.keyboard.press('e')
      await page.locator('#accept').waitFor()
      await page.keyboard.down('Enter')
      await page.keyboard.down('Enter')
      await page.keyboard.up('Enter')
      const signed=await step()
      assert.equal(signed.inventory.coins,20)
      assert.equal(signed.inventory.receipt?.instanceId,tower.inventory.item.instanceId)
      await page.keyboard.press('l')
      const download=page.waitForEvent('download')
      await page.locator('#exportGame').click()
      await load(await readFile(await (await download).path()))
      const restored=await step(desk)
      assert.deepEqual(restored.inventory,signed.inventory)
      assert.equal(restored.action,'查看收据')
      Object.assign(result,{tower,ground,signed,restored,compass})
    }
    if(!supplement||supplement.includes('clock')){
      // Import a late evening save. Check all six slots and exercise both
      // cancellation and confirmation without relying on wall-clock delays.
      await page.keyboard.press('l')
      await load(Buffer.from(JSON.stringify({...save,gameSeconds:39000})))
      assert.equal((await step()).seconds,39000)
      await page.keyboard.press('y')
      const buttons=page.locator('#almanac .hours button')
      const hours=await buttons.allInnerTexts()
      assert.equal(hours.length,6)
      for(let i=0;i<6;i++){
        await buttons.nth(i).click()
        const value=await page.locator('#waitConfirm').innerText()
        const time=['23:00','00:00','01:00','02:00','03:00','04:00'][i]
        assert.ok(value.includes(time)&&hours[i].includes(time))
        assert.equal(value.includes('明日'),i>0)
      }
      await page.screenshot({path:join(out,'forecast.jpg'),quality:86})
      await page.keyboard.press('y')
      const cancelled=(await step()).seconds
      assert.equal(cancelled,39000)
      await page.keyboard.press('t')
      await buttons.nth(1).click()
      await page.locator('#waitConfirm').click()
      const confirmed=(await step()).seconds
      assert.equal(confirmed,43200)
      result.hours=hours
      if(supplement)Object.assign(result,{cancelled,confirmed})
    }
    if(legacy)result.legacy=await legacy(page)
    if(!supplement||cases.length)result.samples=await inspect()
    if(repair){
      const capture=(i,panel)=>page.screenshot({path:join(out,'control-'+i+'-'+panel+'.jpg'),quality:86})
      result.controls=await inspectViews({page,step,load,save,capture},repair.controls,repair.panel)
    }
    return result
  })
}
