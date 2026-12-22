import {paintWatchChart} from '../capital/watchChart.js'
import {fee} from './inventory.js'
import {worldAt} from './clock.js'
import './exchange.css'

const labels={
  take:'领取药包',return:'退回药包',deliver:'交付药包',directions:'询问药包',chart:'查看巡街图',receipt:'查看收据'
}
const results={take:'已取药包，按 L 查看去向',return:'已退回南局，可重新领取',deliver:'已交付周衡 · 收到 '+fee+' 文'}
export function cargoLine({item,receipt,coins,batch}){
  if(receipt){
    const when=worldAt(receipt.at)
    return '周衡已签收　·　'+coins+' 文\n收据第'+batch+'号　·　第'+when.day+'日 '+when.label
  }
  if(item?.ownerId==='player')return '随身 · 南局药包 第'+batch+'号　'+coins+' 文'
  return (item?'第'+batch+'号已退回南局':'随身 · 暂无物品')+'　'+coins+' 文'
}

export function exchange(game,candidate,{open,toast,focus}){
  const button=document.createElement('button')
  button.id='interact'
  button.hidden=true
  button.innerHTML='<kbd>E</kbd><span></span>'
  document.getElementById('hud').append(button)
  const panel=document.createElement('dialog')
  panel.id='exchange'
  panel.setAttribute('aria-labelledby','exchangeTitle')
  panel.innerHTML=`<button class="close" aria-label="关闭">×</button>
    <small></small><h2 id="exchangeTitle"></h2>
    <canvas width="768" height="768" hidden aria-label="南局至望火楼与公井的街道图"></canvas>
    <p></p><div class="cargo"></div>
    <div class="decisions"><button id="decline">暂且离开</button><button id="accept"></button></div>`
  document.body.append(panel)
  const get=s=>panel.querySelector(s)
  const accept=get('#accept'),chart=get('canvas')
  let preview,offer,pending=false
  function cancel(){
    pending=false
    offer=null
    panel.close()
  }
  panel.onclose=focus
  panel.oncancel=()=>{pending=false;offer=null}
  get('#decline').onclick=get('.close').onclick=cancel
  accept.onclick=()=>{
    if(!panel.open||pending||!offer||accept.hidden)return
    pending=true
    accept.disabled=true
  }
  button.onclick=()=>{
    if(!preview||button.hidden||panel.open)return
    const now=candidate()
    if(!now||now.target!==preview.target||now.token!==preview.token||now.inventory!==preview.inventory){
      toast('目标已变化，请重新靠近')
      return
    }
    if(!open(panel))return
    button.hidden=true
    offer=now
    const {action,inventory,target}=offer
    const status=game.world.watch.work
    get('small').textContent=target==='counter'?'熟药惠民南局 · 顾安':target==='chart'?'望火楼 · 三层东壁':'当值巡卒 · 周衡'
    get('h2').textContent=labels[action]
    get('p').textContent={
      take:'请把封好的药包交给巡卒周衡，可得 '+fee+' 文。\n周衡'+status+'。如需退件，请回到这处柜台。',
      return:'退件后，本次药包的封号作废。\n若仍想送药，请另领一包。',
      deliver:'将第'+inventory.batch+'号南局药包交给周衡。\n签收后可在行旅手记查看收据。',
      receipt:'这份药包已经签收。',
      directions:'药包在熟药惠民南局柜台。\n打开行旅手记可前往南局。',
      chart:'红线从南局通向望火楼，青线通往太学公井。\n周衡'+status+'。'
    }[action]
    chart.hidden=action!=='chart'
    if(!chart.hidden)paintWatchChart(chart.getContext('2d'),game.world.watch)
    get('.cargo').textContent=cargoLine(inventory)
    accept.disabled=false
    accept.hidden=!Object.hasOwn(results,action)
    accept.textContent=labels[action]
    get('#decline').textContent=accept.hidden?'合上':'暂且离开'
    if(!accept.hidden)accept.focus()
  }
  function update(playing,available){
    if(panel.open){
      if(pending){
        const current=available?candidate():null
        const success=game.commit(offer,current)
        const message=success?results[offer.action]:game.inspect().recent.at(-1)
        cancel()
        toast(message)
      }
      return
    }
    preview=playing?candidate():null
    button.hidden=!preview
    if(preview&&button.dataset.action!==preview.action)button.dataset.action=preview.action
    if(preview&&button.lastChild.textContent!==labels[preview.action])
      button.lastChild.textContent=labels[preview.action]
  }
  return {panel,button,update}
}
