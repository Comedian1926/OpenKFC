import {cargoLine} from './exchange.js'
import {errand,errandTarget} from './errand.js'
import links from '../capital/visitLinks.json'
import {places} from './characters.js'
import {maxBytes,checkpoint} from './save.js'
import './journal.css'
import './travel-hud.css'

export function journal(game,state,destinations,{open,visit,restore,toast}){
  const anchors=places.map(id=>{
    const index=destinations.findIndex(d=>d.name===links[id])
    if(index<0)throw Error('缺少行旅地点 '+id)
    return {...destinations[index],index,id}
  })
  const button=document.createElement('button')
  button.id='gameBook'
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-controls','journal')
  button.title='行旅手记 · L'
  button.setAttribute('aria-keyshortcuts','L')
  button.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1 30 16 16 31 2 16Z M16 6 25 16 16 26 7 16Z"/><path fill="currentColor" d="m16 11 4 5-4 5-4-5Z"/></svg>
    <strong></strong><span></span><kbd>L</kbd>`
  const hud=document.getElementById('hud')
  hud.classList.add('travelling')
  hud.append(button)
  const title=button.querySelector('strong'),detail=button.querySelector('span')
  function update(){
    const task=errand(game.inventory,game.world.watch,state.p,state)
    if(title.textContent!==task.title){
      if(title.textContent&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        button.animate([{transform:'translateX(-8px)',opacity:.4},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'})
      title.textContent=task.title
      button.setAttribute('aria-label','行旅手记 · '+task.title)
    }
    if(detail.textContent!==task.detail)detail.textContent=task.detail
    return errandTarget(game.inventory,game.world.watch)
  }
  const book=document.createElement('dialog')
  book.id='journal'
  book.setAttribute('aria-labelledby','journalTitle')
  book.innerHTML=`<button class="close" aria-label="关闭">×</button>
    <div class="bookHead"><h2 id="journalTitle">行旅手记</h2><div class="summary"></div></div>
    <div class="pages">
      <section><h3>南局送药</h3><div class="cargo"></div><p class="guide"></p></section>
      <div class="stops"></div>
    </div>
    <div class="files"><p class="position"></p><button id="importGame">导入存档</button><button id="exportGame">导出存档</button></div>
    <input type="file" accept=".json,application/json" hidden>
    <output role="status"></output>`
  document.body.append(book)
  const find=s=>book.querySelector(s),status=find('output'),input=find('input')
  const close=find('.close')
  let busy=false
  const rows=anchors.map(a=>{
    const row=document.createElement('div'),text=document.createElement('span'),go=document.createElement('button')
    go.dataset.place=a.id
    go.textContent='前往'
    go.setAttribute('aria-label','前往'+a.name)
    go.onclick=()=>{book.close();visit(a.index)}
    row.append(text,go)
    find('.stops').append(row)
    return text
  })
  function show(){
    if(!open(book))return
    const {player,met,actors,dirty,world,inventory}=game.inspect()
    const task=errand(inventory,world.watch,state.p,state)
    book.classList.toggle('signed',!!inventory.receipt)
    find('.cargo').textContent=cargoLine(inventory)
    const held=inventory.item?.ownerId==='player'
    const duty=world.watch.place==='fire-watch'&&!world.watch.moving?'在望火楼一楼值守':world.watch.work
    find('.guide').textContent=inventory.receipt?'可到望火楼三层东墙查阅巡街图。':
      held?'周衡'+duty+'。靠近他交付药包，或回南局柜台退件。':
      '到南局柜前，面向药包按 E 或点提示领取。'
    find('.summary').textContent=(player.appearance==='hero'?'主角':'女侠')+'　·　相识 '+met.length+' / '+actors.length
    const pos=checkpoint(state,anchors)
    find('.position').textContent='读档落点 · '+links[pos.anchor]+(pos.reset?'（最近安全点）':'')
    status.textContent=dirty?'有新记录，离开前请导出。':'本局进度需手动导出保存。'
    anchors.forEach((a,i)=>{
      const actor=actors.find(person=>person.place===a.id)
      rows[i].parentElement.classList.toggle('destination',task.place===a.id)
      rows[i].textContent=a.name+'\n'+(actor?actor.job+' · '+(actor.met?actor.name:'未相识')+(actor.id==='watchman'&&world.watch.moving?' · 途中':''):a.desc)
    })
  }
  button.onclick=show
  close.onclick=()=>{if(!busy)book.close()}
  book.oncancel=e=>{if(busy)e.preventDefault()}
  find('#exportGame').onclick=()=>{
    try{
      const data=game.serialize(checkpoint(state,anchors))
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
      link.download='汴京行旅-'+Date.now()+'.json'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      game.exported()
      status.textContent='已请求下载，请确认文件已保存。'
    }catch{status.textContent='导出失败，请重试。'}
  }
  find('#importGame').onclick=()=>input.click()
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file||busy)return
    input.value=''
    busy=true
    for(const b of book.querySelectorAll('button'))b.disabled=true
    status.textContent='正在读取行旅记录…'
    try{
      if(file.size>maxBytes)throw Error('存档超过 64 KiB')
      const message=await game.restore(await file.text(),next=>restore(next,anchors.find(a=>a.id===next.anchor).index))
      book.close()
      toast(message)
    }catch(error){status.textContent='导入失败 · '+error.message}
    finally{
      busy=false
      for(const b of book.querySelectorAll('button'))b.disabled=false
    }
  }
  window.addEventListener('beforeunload',event=>{
    if(game.inspect().dirty){event.preventDefault();event.returnValue=true}
  })
  return {book,update,toggle(){if(book.open)close.click();else show()}}
}
