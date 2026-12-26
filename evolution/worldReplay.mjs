import {appendFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {inCity} from './replay.mjs'
import {sha} from './iteration.mjs'

export function verifyWorld({before,play,control}){
  assert.ok(before.passed===false&&play.passed&&control.passed,'候选未通过全部回放')
  // A new HUD label is fine. A different spawn, bankroll or movement mode
  // would invalidate a comparison even if individual checkpoints passed.
  for(const field of ['x','y','z','coins','onPunt','ride','air','flight','swimming','ragdoll','thirdPerson']){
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
    }else if(field==='status'){
      if(!now.statuses?.includes(value))return field
    }else if(field==='statusAbsent'){
      if(!now.statuses?.length||now.statuses.some(s=>s.includes(value)))return field
    }else if(now[field]!==value)return field
  }
}

// Executed inside Chromium. Only expose visible live regions in the active UI.
export function observeWorld(){
  const b=window.__blade,s=b.travel.state,{x,y,z}=s.p
  if(![x,y,z].every(Number.isFinite))throw Error('玩家位置异常')
  const dialog=document.querySelector('dialog[open]'),root=dialog??document.body
  const visible=el=>el instanceof HTMLElement&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    !el.closest('[aria-hidden="true"],[aria-live="off"]')&&Array.from(el.getClientRects()).some(
      r=>r.width&&r.height&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth)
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
  return {x,y,z,dialog:!!dialog,text:root.innerText,statuses,location,tracking,gameSeconds,revision,dirty,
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
  return page.evaluate(([now,ms])=>{
    do{
      const dt=Math.min(ms,100)
      window.__blade.frame(now+=dt)
      ms-=dt
    }while(ms>0)
    return now
  },[time,wait])
}

// Each path starts in a fresh browser. A normal unmet expectation is a
// baseline observation. Exceptions, page errors and timeouts are never one.
export async function worldReplay(web,out,plan,name,steps,supplement=false){
  return inCity(web,'&play=1#'+plan.place,async page=>{
    page.setDefaultTimeout(45000)
    let time=0
    const trace=[]
    const draw=async wait=>{time=await drawWorld(page,time,wait)}
    const observe=()=>page.evaluate(observeWorld)
    const capture=step=>page.screenshot({path:join(out,name+'-'+step+'.jpg'),quality:86})
    await draw()
    const origin=await observe()
    let before=origin
    for(const [i,step] of steps.entries()){
      const {key,click,tap,move,hold,wait,expect,face,track}=step
      let failed
      if(key)await page.keyboard.press(key)
      else if(track){
        if(!await trackPlace(page,track))failed='track'
      }else if(face){
        if(before.dialog||before.air||before.flight||before.swimming||before.onPunt||before.ragdoll||before.ride)
          failed='face'
        else await page.evaluate(yaw=>{
          const b=window.__blade
          if(b.walk.active)throw Error('游览期间不能单独校准朝向')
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
          await page.evaluate(ms=>{
            const b=window.__blade
            if(document.querySelector('dialog[open]')||b.walk.active)throw Error('菜单或游览期间不能单独推进移动')
            const n=Math.ceil(ms*60/1000)
            for(let i=0;i<n;i++)b.travel.move(ms/(n*1000))
          },move??hold[1])
        }finally{if(hold)await page.keyboard.up(hold[0])}
      }
      if(wait||expect||move||hold||face||track)await draw(wait)
      // Keep consecutive raw inputs immediate, settle UI at assertion points.
      if(before.dialog||expect)await page.evaluate(settleHud)
      const now=await observe()
      if(!failed&&expect)failed=mismatch(expect,now,before)
      trace.push({step:i+1,observed:now,failed})
      appendFileSync(join(out,'steps.jsonl'),JSON.stringify({path:name,input:step,...trace.at(-1)})+'\n')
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
