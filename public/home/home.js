const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
all('dialog').forEach(dialog => {
  const close = document.createElement('button')
  close.className = 'close'
  close.setAttribute('aria-label','关闭')
  close.innerHTML = icon('close')
  close.onclick = () => dialog.close()
  dialog.append(close)
  dialog.onclick = e => {
    const box = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close()
  }
})
all('[data-show]').forEach(button => {
  button.onclick = () => document.getElementById(button.dataset.show).showModal()
})
const game = $('.game')
$('.start').onclick = () => {
  if(!/^https?:$/.test(location.protocol) || !location.pathname.match(/\/home\/(index.html)?$/)) {
    $('#local').showModal()
    return
  }
  const frame = document.createElement('iframe')
  frame.src = '../?play=1'
  frame.title = 'OpenKFC · 开封城'
  frame.allowFullscreen = true
  const exit = document.createElement('button')
  exit.className = 'exit'
  exit.textContent = '退出游戏'
  exit.onclick = () => {
    frame.remove()
    exit.remove()
    game.classList.remove('running')
    schedule()
    $('.start').focus()
  }
  game.classList.add('running')
  schedule()
  game.append(frame,exit)
  frame.focus()
}
const login = $('#login'), form = $('#compose form'), detail = $('#detail')
let signedIn = false, afterLogin
function authenticate(next) {
  if (signedIn) return next()
  afterLogin = next
  login.showModal()
}
$('.account').onclick = () => login.showModal()
$('.confirm').onclick = () => {
  signedIn = !signedIn
  $('.account').textContent = signedIn ? '行客' : '登录'
  $('#account-title').textContent = signedIn ? '行客 · 演示账号' : '登录 OpenKFC'
  $('.confirm').textContent = signedIn ? '退出模拟登录' : '体验模拟登录'
  login.close()
  if (signedIn) afterLogin?.()
  else if (filter === 'mine') render('hot')
}
login.addEventListener('close',() => { afterLogin = null })
const wishes = [
  {name:'在州桥边开一家茶馆',author:'一盏清茶',votes:326,state:'开发中',
    text:'采买新茶，招待路过的客人。下雨时，想让避雨的街坊也能来喝杯热茶。',
    history:['策划 AI 选定州桥北岸的铺面。','开发 AI 正在制作点茶和待客交互。']},
  {name:'上元夜和朋友放河灯',author:'月上柳梢',votes:284,state:'已入选',
    text:'在灯上写下愿望，看它沿着汴河漂过州桥。',history:['AI 已评估放灯动作和水面漂流效果。','进入开发队列，等待排期。']},
  {name:'把巷口的狸花猫带回家',author:'檐下听雨',votes:197,state:'评估中',
    text:'能不能每天带小鱼干去喂猫？熟悉以后，它就会一路跟着我。',history:['策划 AI 正在评估喂食和跟随行为。']},
  {name:'跟着巡夜人听更鼓、报时辰',author:'汴梁闲人',votes:86,state:'待评估',
    text:'天黑后想跟着巡夜人走一段，看看夜市收摊后的街巷。',history:['已收到愿望，等待 AI 评估。']}
]
let filter = 'hot', opened
const node = (tag,text,cls) => {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  el.textContent = text
  return el
}
function showWish(wish) {
  opened = wish
  $('#detail-title').textContent = wish.name
  $('#detail p').textContent = wish.text
  $('#detail ol').replaceChildren(...wish.history.map(step => node('li',step)))
  if (!detail.open) detail.showModal()
}
$('.return').onclick = () => {
  detail.close()
  if (!$('#wishes').open) $('#wishes').showModal()
}
const composer = $('.composer')
composer.onsubmit = e => {
  e.preventDefault()
  authenticate(() => {
    form.elements.name.value = composer.elements.title.value
    $('#compose').showModal()
    form.elements.name.focus()
  })
}
function render(mode=filter) {
  filter = mode
  all('.filters button').forEach(button => button.setAttribute('aria-pressed',button.dataset.filter === mode))
  const sorted = mode==='hot' ? [...wishes].sort((a,b) => b.votes-a.votes) :
    [...wishes].reverse().filter(w => mode!=='mine' || w.mine)
  const list = $('.list')
  list.replaceChildren()
  if(!sorted.length) list.append(node('p','还没有愿望，关闭许愿池，写下第一个想法吧。','empty'))
  for (const wish of sorted.slice(0,mode==='mine'?sorted.length:3)) {
    const row = node('article','','item panel')
    const summary = node('button','','summary')
    const id = wishes.indexOf(wish)
    const meta = node('span','','meta')
    meta.append(wish.author," · ",
      wish.mine?'刚刚':(4-id)+' 天前')
    const badge = wish.state==='已入选'?'queued':wish.state==='开发中'?'active':'review'
    summary.append(node('span',wish.state,'status '+badge),node('strong',wish.name),meta)
    summary.onclick = () => showWish(wish)
    const vote = node('button','','vote')
    vote.innerHTML = icon('up')
    vote.append(String(wish.votes))
    vote.setAttribute('aria-label','支持「'+wish.name+'」，'+wish.votes+' 票')
    vote.setAttribute('aria-pressed',!!wish.voted)
    vote.onclick = () => authenticate(() => {
      wish.voted = !wish.voted
      wish.votes += wish.voted ? 1 : -1
      render()
    })
    row.append(summary,vote)
    list.append(row)
  }
}
all('.filters button').forEach(b => b.onclick = () => {
  const mode = b.dataset.filter
  if (mode==='mine') authenticate(() => render(mode))
  else render(mode)
})
render()
form.onsubmit = e => {
  e.preventDefault()
  const title = form.elements.name
  if (!title.value.trim()) { title.value = ''; title.reportValidity(); return }
  const wish = {name:title.value.trim(),text:form.elements.detail.value.trim(),mine:true,
    author:'行客',votes:0,state:'评估中',history:['已收到愿望。','策划 AI 正在评估玩法难度和开发资源。']}
  wishes.push(wish)
  form.reset()
  composer.reset()
  $('#compose').close()
  render('mine')
  showWish(wish)
  setTimeout(() => {
    wish.state = '候选中'
    wish.history[1] = '模拟评估完成，已加入候选池。'
    wish.history.push('系统将结合支持票数、实现难度与可用资源，决定开发顺序。')
    if (detail.open && opened === wish) showWish(wish)
    render()
  },2600)
}


// Condensed from the bian-float-fishing trial (run-nEkKK6). These are recorded
// milestones and screenshot numbers, never used to invent events in live mode.
const archive = [
  [1797857473306,'策划','选定州桥两处码头，测试钓鱼和放流'],
  [1797857473311,'开发','加入抛竿、提竿和收线操作'],
  [1797857498810,'构建','完成原版构建，准备对照测试'],
  [1797857649929,'构建','完成新版构建，进入试玩'],
  [1797857739815,'试玩','抵达州桥西埠，确认可以抛竿',2],
  [1797857743789,'试玩','按 Z 抛竿，等待鱼漂下沉',3],
  [1797857746936,'试玩','漂尖已沉，出现提竿提示',4],
  [1797857750580,'试玩','点击提竿，鱼在挣扎，先让线',5],
  [1797857753432,'试玩','鱼线已松，出现收线提示',6],
  [1797857759449,'试玩','按 Z 收线，已放流 1 尾鲫鱼',7],
  [1797857762351,'试玩','再次抛竿，确认放流记录仍在',8],
  [1797857764508,'试玩','按 Esc 收竿，准备换码头',9],
  [1797857779819,'试玩','乘船前往州桥东埠',11],
  [1797857789087,'试玩','到达东埠，放流记录仍为 1 尾',13],
  [1797857928776,'测试','主路径与对照测试均已通过'],
  [1797858250634,'验收','独立复核通过'],
  [1797858394183,'验收','补丁已就绪，等待人工处理']
].map(([at,actor,detail,shot])=>({at,actor,detail,shot}))

const clock = new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
const picture = $('#frame')
let cursor=2, paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let live=null, replayTimer, requestPending=false

function entry({at,actor,detail}){
  const line=node('li','')
  line.append(node('time',clock.format(at)),node('b',actor),node('span',detail))
  return line
}
function paint(){
  const feed=live?.events ?? archive.slice(0,cursor)
  const last=feed.at(-1)
  const message = live ? '本机进度 · 仅展示已记录的工作步骤' : '试玩回放 · 使用实测记录，已压缩间隔'
  $('#mode').textContent=live?'实时动态':'试玩回放'
  $('#task').textContent=live?.title ?? '汴河垂钓'
  $('#recent').replaceChildren(node('b',last.actor),node('span',last.detail))
  $('#timeline small').textContent=message+' · '+new Date(last.at).toLocaleDateString()
  $('#timeline ol').replaceChildren(...[...feed].reverse().map(entry))
  const photo=live ? live.frame : last.shot ? 'replay/'+last.shot+'.jpg' : null
  if(photo && picture.getAttribute('src')!==photo) picture.src=photo
  picture.hidden=!photo
  $('#toggle').hidden=!!live
  $('#toggle').innerHTML=icon(paused?'play':'pause')
  $('#toggle').setAttribute('aria-label',paused?'继续回放':'暂停回放')
}
function schedule(){
  clearTimeout(replayTimer)
  if (live || paused || document.hidden || game.classList.contains('running')) return
  replayTimer=setTimeout(()=>{
    cursor=cursor===archive.length?2:cursor+1
    paint()
    schedule()
  },cursor===2?5200:3200)
}
$('#toggle').onclick=()=>{paused=!paused;paint();schedule()}
const connected=/^https?:$/.test(location.protocol) && /\/home\/(index.html)?$/.test(location.pathname)
async function refresh(){
  if(!connected || requestPending || document.hidden) return
  requestPending=true
  let next
  try{
    const response=await fetch('activity.json',{cache:'no-store',signal:AbortSignal.timeout(4500),
      headers:{'X-Last-Frame':live?.version ?? ''}})
    if(response.ok && response.headers.get('Content-Type')?.includes('application/json')) next=await response.json()
  }catch{ /* A disconnected preview can only show the labeled archive. */ }
  finally{ requestPending=false }
  if(!next?.events?.length) {
    if(!live) return
    live=null
    cursor=2
  }else{
    if(live && live.events.at(-1).at===next.events.at(-1).at && live.version===next.version) return
    if(next.version && next.version===live?.version) next.frame=live.frame
    live=next
  }
  paint()
  schedule()
}
document.addEventListener('visibilitychange',()=>{schedule();refresh()})
paint()
schedule()
if(connected){
  refresh()
  setInterval(refresh,2000)
}
