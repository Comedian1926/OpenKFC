import {timeWheel} from './timeWheel.js'
import {skySign} from './weatherGlyph.js'
import {worldAt} from './clock.js'
import {forecasts} from '../weather.js'

const date=world=>'第'+world.day+'日　'+world.branch+' '+world.label
const sky=world=>forecasts[world.forecast.key][0]

export function hourLabel(now,future){
  // Split dates from times so six columns still fit on narrow displays.
  const day=future.day>now.day?'明日':now.hour>=18?'今日':''
  return day?day+'\n'+future.label:future.label
}

export function almanac(game,{open,toast,focus}){
  const panel=document.createElement('dialog')
  panel.id='almanac'
  panel.setAttribute('aria-labelledby','calendarTitle')
  panel.innerHTML=`<button class="close" aria-label="关闭">×</button>
    <h2 id="calendarTitle"></h2>
    <p class="today"></p>
    <div class="hours"></div>
    <p class="legend">骤雨、初雪或入夜后，巡卒去望火楼值守。换岗约需九分钟。</p>
    <div class="choices"></div>
    <output aria-live="polite"></output>
    <button id="waitConfirm"></button>`
  document.body.append(panel)
  const get=s=>panel.querySelector(s)
  const hours=get('.hours'),choices=get('.choices'),confirm=get('#waitConfirm')
  let target
  const dial=timeWheel(panel,game,choose)
  function choose(selected){
    const seconds=Number(selected.dataset.until)
    const next=worldAt(seconds,game.world.seed)
    target=seconds
    dial(next,sky(next))
    for(const button of panel.querySelectorAll('[data-until]'))
      button.setAttribute('aria-pressed',String(button===selected))
    const post=next.watch.place==='fire-watch'?'望火楼':'太学公井'
    get('output').textContent=sky(next)+'　·　周衡'+(next.watch.moving?next.watch.work:'在'+post+'值守')
    confirm.textContent='等到 '+next.label+(next.day>game.world.day?'（明日）':'')
  }
  function option(parent,seconds,label){
    const button=document.createElement('button')
    button.dataset.until=seconds
    button.textContent=label
    button.onclick=()=>choose(button)
    parent.append(button)
    return button
  }
  function show(){
    if(panel.open){panel.close();return}
    if(!open(panel))return
    const now=game.world
    get('h2').textContent='观象'
    get('.today').textContent=date(now)+'　'+sky(now)+' · '+now.watch.work
    hours.replaceChildren()
    for(let i=0;i<6;i++){
      const t=now.forecast.next+i*3600,future=worldAt(t,now.seed)
      const hour=option(hours,t,hourLabel(now,future))
      hour.classList.toggle('dated',future.day>now.day)
      hour.insertAdjacentHTML('beforeend',skySign(future.forecast.key))
      hour.append(sky(future))
    }
    choices.replaceChildren()
    for(const [minutes,label] of [[10,'十分钟'],[60,'一小时'],[120,'一时辰'],[720,'六时辰']])
      option(choices,now.seconds+minutes*60,label)
    choose(hours.firstElementChild)
  }
  get('.close').onclick=()=>panel.close()
  panel.onclose=focus
  confirm.onclick=()=>{
    if(!game.wait(target))return
    panel.close()
    toast(date(game.world)+'　'+sky(game.world)+' · '+game.world.watch.work)
  }
  const period=document.getElementById('period')
  function update(){
    const {branch,label}=game.world
    const text=branch+' '+label
    if(period.textContent!==text)period.textContent=text
  }
  update()
  return {panel,show,update}
}
