import {appendFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {inCity} from './replay.mjs'
import {sha} from './iteration.mjs'
import {directionKey,frameCost,frameLimit,frameMs} from './worldPlan.mjs'

function describeFailure(path,run,steps){
  const row=run?.trace?.at(-1)
  if(!row?.failed)return path+' 缺少失败检查点'
  const {step,failed,observed}=row
  const point=observed&&[observed.x,observed.y,observed.z].map(v=>v?.toFixed(2))
  const target=steps?.[step-1]?.expect?.at
  const stall=run.trace.find(r=>r.stall&&steps?.[r.step-1]?.expect?.motion!=='still')
  return path+' 第'+step+'步 '+failed+' 未满足'+(point?'，实际 (x,y,z) 为 '+point.join(', '):'')+
    (target?'，要求 (x,z,半径) 为 '+target.join(', '):'')+
    (stall?'，第'+stall.step+'步按住方向键时出现持续停滞':'')
}

// Recompute the assertions from the recorded samples. Only the declared
// difference may fail on the original, including at the target checkpoint.
function verifyTrace(path,steps,run,difference){
  const end=difference?.step??steps.length
  const positioned=s=>s&&[s.x,s.y,s.z].every(Number.isFinite)
  assert.ok(positioned(run.origin)&&run.trace?.length===end,path+' 回放不完整')
  let previous=run.origin,frames=0
  for(const [i,row] of run.trace.entries()){
    const where=path+' 第'+(i+1)+'步'
    const {observed,failed}=row
    assert.ok(row.step===i+1&&positioned(observed)&&!row.fault,where+' 缺少有效观测')
    frames+=frameCost(steps[i])
    assert.ok(frames<=frameLimit&&row.frames===frames,where+' 帧数与计划不符')
    const field=i+1===end?difference?.field:undefined
    assert.equal(failed,field,where+' 失败记录与预定差异不符')
    const expect=steps[i].expect??{}
    for(const [key,value] of Object.entries(expect)){
      if(['location','tracking'].includes(key))assert.ok(Object.hasOwn(observed,key),where+' 缺少位置或追踪记录')
      else if(typeof value==='boolean'||key==='coins')assert.equal(typeof observed[key],typeof value,where+' 缺少状态 '+key)
    }
    if(expect.status||expect.statusAbsent)assert.ok(Array.isArray(observed.statuses),where+' 缺少实时区域记录')
    if(expect.text)assert.equal(typeof observed.visibleText,'string',where+' 缺少可见文字记录')
    if(expect.inputStatus)assert.ok(Array.isArray(observed.inputStatuses),where+' 缺少即时提示记录')
    // A missing control is an input failure. Any observations declared on
    // that step must still match, just as they must on preceding steps.
    const allowed=field&&field!=='button'&&field!=='track'?[field]:[]
    const failures=Object.keys(expect).filter(k=>mismatch({[k]:expect[k]},observed,previous))
    assert.deepEqual(failures,allowed,where+' 实测不符 '+failures.join('、')+
      (field?'，原版仅允许 '+field+' 不符':''))
    previous=observed
  }
}

export function verifyBaseline(plan,before){
  assert.equal(before?.passed,false,'原版已满足行为目标或缺少原版对照')
  if(!plan?.difference)return
  const {step,field}=plan.difference
  const row=before.trace?.at(-1)
  assert.ok(row?.step===step&&row.failed===field,describeFailure('before',before,plan.play)+
    '，未复现预定的 play 第'+step+'步 '+field+' 差异')
  verifyTrace('before',plan.play,before,plan.difference)
}

export function verifyWorld({plan,before,play,control}){
  verifyBaseline(plan,before)
  for(const [name,run] of Object.entries({play,control})){
    if(run?.passed!==true)throw Error('候选未通过全部回放，'+describeFailure(name,run,plan?.[name]))
    if(plan?.difference)verifyTrace(name,plan[name],run)
  }
  // A new HUD label is fine. A different spawn, bankroll or movement mode
  // would invalidate a comparison even if individual checkpoints passed.
  for(const field of ['x','y','z','coins','onPunt','ride','air','flight','swimming','ragdoll','thirdPerson','touring']){
    for(const run of [play,control])assert.equal(run.origin[field],before.origin[field],'回放起点不一致 '+field)
  }
}

export function mismatch(expect,now,before){
  for(const [field,value] of Object.entries(expect)){
    if(field==='at'){
      const [x,z,r]=value
      if(!(Math.hypot(x-now.x,z-now.z)<=r))return field
    }else if(field==='motion'){
      const d=Math.hypot(now.x-before.x,now.z-before.z)
      if(!Number.isFinite(d)||(d>.1?'moving':'still')!==value)return field
    }else if(field==='text'||field==='absent'){
      if(now.text.includes(value)!==(field==='text'))return field
      if(field==='text'&&now.visibleText!==undefined&&!now.visibleText.includes(value.replace(/\s/g,'')))return field
    }else if(field==='inputStatus'){
      if(!now.inputStatuses?.includes(value))return field
    }else if(field==='status'){
      if(!now.statuses?.includes(value))return field
    }else if(field==='statusAbsent'){
      if(!now.statuses?.length||now.statuses.some(s=>s.includes(value)))return field
    }else if(now[field]!==value)return field
  }
}

// Executed inside Chromium. Only expose visible live regions in the active UI.
export function observeWorld(readText=true){
  const b=window.__blade,s=b.travel.state,{x,y,z}=s.p
  if(![x,y,z].every(Number.isFinite))throw Error('玩家位置异常')
  const dialog=document.querySelector('dialog[open]'),root=dialog??document.body
  const inView=(rect,el)=>{
    let left=0,top=0,right=innerWidth,bottom=innerHeight
    // The body's overflow propagates to the viewport. A fixed HUD can be
    // visible even when the body itself has no in-flow height.
    for(let parent=el;parent&&parent!==document.body;parent=parent.parentElement){
      const style=getComputedStyle(parent)
      if(style.overflowX==='visible'&&style.overflowY==='visible')continue
      const box=parent.getBoundingClientRect()
      if(style.overflowX!=='visible'){left=Math.max(left,box.left);right=Math.min(right,box.right)}
      if(style.overflowY!=='visible'){top=Math.max(top,box.top);bottom=Math.min(bottom,box.bottom)}
    }
    return Math.max(rect.left,left)<Math.min(rect.right,right)&&Math.max(rect.top,top)<Math.min(rect.bottom,bottom)
  }
  const shown=el=>el instanceof HTMLElement&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    !el.closest('[aria-hidden="true"],[aria-live="off"]')
  const visible=el=>shown(el)&&Array.from(el.getClientRects()).some(r=>inView(r,el.parentElement))
  // innerText retains faded toasts and scrolled-off rows. Keep the full
  // transcript for absence checks, and require visible glyphs for matches.
  let visibleText
  if(readText){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),range=document.createRange()
    visibleText=''
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(!node.data.trim()||!shown(node.parentElement))continue
      range.selectNodeContents(node)
      if(Array.from(range.getClientRects()).some(r=>inView(r,node.parentElement)))visibleText+=node.data.replace(/\s/g,'')
    }
  }
  const statuses=Array.from(root.querySelectorAll('[role="status"],[aria-live="polite"],[aria-live="assertive"]'))
    .filter(visible)
    .map(el=>el.innerText.trim()).filter(Boolean)
  const here=root.querySelector('#location'),wind=root.querySelector('#listenWind')
  const location=visible(here)?here.innerText.trim():null
  const tracking=!visible(wind)?null:!wind.hasAttribute('data-follow')?false:
    visible(wind.querySelector('span'))?wind.querySelector('span').innerText.trim():null
  // A message about unsaved progress may predate the action under review.
  // Keep the counters at spawn and after each step alongside the visible UI.
  const {inventory,gameSeconds,revision,dirty}=b.game()
  return {x,y,z,dialog:!!dialog,touring:b.walk?.active??null,text:root.innerText,visibleText,statuses,location,tracking,gameSeconds,revision,dirty,
    onPunt:!!s.onPunt,ride:!!s.ride,air:!!s.air,swimming:!!s.swimming,
    flight:!!s.flight,ragdoll:!!s.ragdoll,thirdPerson:s.thirdPerson,coins:inventory.coins}
}

// Use the name picker even when the map has culled an overlapping label.
// Never interpret the proposed name as a selector or as a destination index.
export async function trackPlace(page,name){
  const panel=page.locator('#travel[open]')
  if(!await panel.isVisible())return false
  const track=panel.getByRole('button',{name:'追踪',exact:true})
  if(!await track.isVisible()||!await track.isEnabled())return false
  await track.click()
  const picker=panel.getByRole('combobox',{name:'按地名追踪',exact:true})
  if(!await picker.isVisible()||!await picker.isEnabled())return false
  const matches=await picker.evaluate((el,name)=>Array.from(el.options)
    .filter(o=>!o.disabled&&o.value&&o.text.split(' · ')[0]===name).map(o=>o.index),name)
  if(matches.length!==1)return false
  await picker.selectOption({index:matches[0]})
  return !await panel.isVisible()
}

// The HUD and its sibling toast fade independently, including after a tour.
// Wait only for short opacity transitions, never for an expected message.
export async function settleHud(){
  if(document.querySelector('dialog[open]'))return
  const animations=['hud','note'].flatMap(id=>document.getElementById(id)?.getAnimations()??[])
  await Promise.allSettled(animations.filter(a=>a.transitionProperty==='opacity'&&a.playState==='running'&&
    a.effect.getComputedTiming().endTime<=1000).map(a=>a.finished))
}

// Manual frames cannot complete a pending Worker transfer. Yield to the
// browser before drawing, leaving consecutive raw inputs free to cancel it.
// Never wait for an expected label or position: those are assertions.
export async function drawWorld(page,time,wait=0){
  try{
    await page.waitForFunction(()=>window.__blade.navigationPending()===false)
  }catch(error){
    if(error.name!=='TimeoutError')throw error
    throw Error('等待目的地加载超时',{cause:error})
  }
  return page.evaluate(([now,ms,limit])=>{
    do{
      const dt=Math.min(ms,limit)
      window.__blade.frame(now+=dt)
      ms-=dt
    }while(ms>0)
    return now
  },[time,wait,frameMs])
}

// Runs in Chromium after any real keydown. A direction key can hand control
// back to the player. Do not stop a tour, dismiss a dialog or skip a tick here.
function advanceController({ms,directional}){
  const b=window.__blade
  if(document.querySelector('dialog[open]'))throw Error('菜单仍打开，不能单独推进移动')
  if(b.walk.active)throw Error('游览仍在进行，随行用 wait，手动移动须先接手')
  const n=Math.ceil(ms*60/1000),dt=ms/n
  const p=b.travel.state.p
  let x=p.x,z=p.z,since=0,stall
  for(let i=1;i<=n;i++){
    b.travel.move(ms/(n*1000))
    if(!directional||stall)continue
    if(Math.hypot(p.x-x,p.z-z)>.1){
      x=p.x;z=p.z;since=i
    }else if((i-since)*dt>=1000){
      stall={fromMs:Math.round(since*dt),toMs:Math.round(i*dt),x:p.x,y:p.y,z:p.z}
    }
  }
  return stall
}

async function operate(page,step,before){
  const {key,click,tap,move,hold,face,track,tourSearch}=step
  let failed,stall
  if(key)await page.keyboard.press(key)
  else if(track){
    if(!await trackPlace(page,track))failed='track'
  }else if(tourSearch){
    const guide=page.locator('#guide[open] #tourGuide[open]')
    const search=guide.getByRole('searchbox',{name:'查找导览',exact:true})
    assert.ok(await search.isVisible()&&await search.isEditable(),'须先打开游线与分镜的查找导览框')
    await search.fill(tourSearch)
    assert.equal(await search.inputValue(),tourSearch,'游线检索词输入不完整')
    const first=guide.locator('#walks').getByRole('button').first()
    if(await first.count())await first.scrollIntoViewIfNeeded()
  }else if(face){
    assert.ok(!before.dialog&&!before.air&&!before.flight&&!before.swimming&&!before.onPunt&&!before.ragdoll&&!before.ride,
      '仅能在菜单关闭、徒步落地后校准朝向')
    await page.evaluate(yaw=>{
      const b=window.__blade
      if(b.walk.active)throw Error('游览期间不能单独校准朝向，须先接手')
      b.travel.state.yaw=yaw
    },{北:0,东:Math.PI/2,南:Math.PI,西:-Math.PI/2}[face])
  }else if(click||tap){
    const button=page.getByRole('button',{name:click??tap})
    const count=await button.count()
    if(count>1)throw Error('按钮文字不唯一 '+(click??tap))
    if(!count||!await button.isVisible()||!await button.isEnabled())failed='button'
    else if(tap)await button.tap()
    else await button.click()
  }else if(move||hold){
    if(hold)await page.keyboard.down(hold[0])
    try{
      stall=await page.evaluate(advanceController,{ms:move??hold[1],directional:!!hold&&directionKey(hold[0])})
    }finally{if(hold)await page.keyboard.up(hold[0])}
  }
  return {failed,stall}
}

// Each path starts in a fresh browser. A normal unmet expectation is a
// baseline observation. Exceptions, page errors and timeouts are never one.
export async function worldReplay(web,out,plan,name,steps,supplement=false){
  return inCity(web,'&play=1#'+plan.place,async page=>{
    page.setDefaultTimeout(45000)
    let time=0,frames=0
    const trace=[]
    const draw=async wait=>{time=await drawWorld(page,time,wait)}
    const observe=(readText=false)=>page.evaluate(observeWorld,readText)
    const capture=step=>page.screenshot({path:join(out,name+'-'+step+'.jpg'),quality:86})
    await draw()
    const origin=await observe()
    let before=origin
    for(const [i,step] of steps.entries()){
      const {wait,expect,move,hold,face,track}=step
      const cost=frameCost(step)
      const log=row=>appendFileSync(join(out,'steps.jsonl'),JSON.stringify({path:name,input:step,...row})+'\n')
      let now,failed,stall
      try{
        assert.ok(frames+cost<=frameLimit,'回放超出帧数上限 '+frameLimit)
        const result=await operate(page,step,before)
        failed=result.failed
        stall=result.stall
        // A short-lived toast can expire during an expensive WebGL draw.
        // Capture it separately without changing its timer or skipping a draw.
        let inputStatuses
        if(expect?.inputStatus){
          await page.evaluate(settleHud)
          const {statuses}=await observe()
          await capture(i+1+'-input')
          assert.deepEqual((await observe()).statuses,statuses,'即时提示在截图期间改变')
          inputStatuses=statuses.filter(s=>!before.statuses.includes(s))
        }
        if(wait||expect||move||hold||face||track)await draw(wait)
        frames+=cost
        // Keep consecutive raw inputs immediate, settle UI at assertion points.
        if(before.dialog||expect)await page.evaluate(settleHud)
        now=await observe(!!expect?.text)
        if(inputStatuses)now.inputStatuses=inputStatuses
        if(!failed&&expect)failed=mismatch(expect,now,before)
      }catch(cause){
        const {x,y,z,dialog,touring,flight,air}=before
        const action=Object.keys(step).find(k=>k!=='expect')
        const fault={kind:'execution',path:name,step:i+1,action,frames,before:{x,y,z,dialog,touring,flight,air},
          message:cause.message.split('\n')[0]}
        log({step:i+1,fault})
        throw Object.assign(Error(name+' 第'+(i+1)+'步 '+action+' 执行中断，'+fault.message,{cause}),{replayError:fault})
      }
      trace.push({step:i+1,observed:now,failed,frames,stall})
      log(trace.at(-1))
      if(failed||expect)await capture(i+1)
      if(failed)return {origin,trace,passed:false}
      before=now
    }
    if(supplement&&name!=='before'){
      // Observe both endings after releasing the controls. Retain the final
      // checkpoint too, including any transient player feedback.
      await draw(300)
      await page.evaluate(settleHud)
      const idle=await observe()
      idle.digest=sha(await capture('idle'))
      return {origin,trace,passed:true,idle}
    }
    return {origin,trace,passed:true}
  },true)
}
