import {skySign} from './weatherGlyph.js'

// Noon is at the top of the dial. Choose the next occurrence, including tomorrow.
export function dialTime(seconds,hour){
  const day=86400
  const target=Math.round(hour*6)*600-43200
  return target+(Math.floor((seconds-target)/day)+1)*day
}

export function timeWheel(panel,game,choose){
  const wheel=document.createElement('div')
  wheel.className='timeWheel'
  wheel.setAttribute('role','group')
  wheel.setAttribute('aria-label','十二时辰，点选或拖动预览')
  wheel.innerHTML='<div class="hand"></div><div class="face"><i></i><strong></strong><span></span></div>'
  const hand=wheel.querySelector('.hand')
  function pick(hour,button=hand){
    button.dataset.until=dialTime(game.world.seconds,hour)
    choose(button)
  }
  Array.from('午未申酉戌亥子丑寅卯辰巳').forEach((name,i)=>{
    const button=document.createElement('button'),angle=i*Math.PI/6
    button.textContent=name
    button.title=name+'时 · '+String((12+i*2)%24).padStart(2,'0')+':00'
    button.setAttribute('aria-label',button.title)
    button.style.left=(50+41*Math.sin(angle))+'%'
    button.style.top=(50-41*Math.cos(angle))+'%'
    button.onclick=()=>pick(12+i*2,button)
    wheel.append(button)
  })
  function drag(e){
    const r=wheel.getBoundingClientRect()
    const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
    if(Math.hypot(dx,dy)<r.width*.19)return
    pick(12+Math.atan2(dx,-dy)*12/Math.PI)
  }
  let press
  wheel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    press=e
    if(!e.target.closest('button')){
      wheel.setPointerCapture(e.pointerId)
      drag(e)
    }
  }
  wheel.onpointermove=e=>{
    if(press?.pointerId!==e.pointerId||!e.buttons)return
    if(!wheel.hasPointerCapture(e.pointerId)){
      if(Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)<6)return
      wheel.setPointerCapture(e.pointerId)
    }
    drag(e)
  }
  wheel.onpointerup=wheel.onpointercancel=()=>{press=null}
  panel.querySelector('.hours').before(wheel)
  return (world,weather)=>{
    const angle=(world.hour+world.minute/60-12)*15
    hand.style.transform='rotate('+angle+'deg)'
    wheel.querySelector('i').innerHTML=skySign(world.forecast.key)
    wheel.querySelector('strong').textContent=world.label
    wheel.querySelector('span').textContent=(world.day>game.world.day?'明日 · ':'')+world.branch+' · '+weather
    for(const b of wheel.querySelectorAll('button'))b.classList.toggle('current',b.textContent===world.branch[0])
  }
}
