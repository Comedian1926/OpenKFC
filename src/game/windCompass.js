import {errandTarget} from './errand.js'

const bearings=['北','东北','东','东南','南','西南','西','西北']
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const polar=(angle,r)=>[r*Math.sin(angle),-r*Math.cos(angle)]
const bird='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" stroke="none" d="M1 28Q17 24 29 33Q37 13 62 5L48 16L56 14L38 28L45 26L36 34Q45 31 50 36L56 37L47 39Q41 45 30 43L8 58L21 43L3 46L22 37L13 33L20 32Z"/><path d="M3 21Q17 19 25 25M27 54Q50 47 60 28"/></svg>'

export function windStops(p,destinations,quest,pinned){
  const nearby=destinations.filter(d=>distance(p,d)>3&&d!==pinned&&(!quest||distance(quest,d)>4))
    .sort((a,b)=>distance(p,a)-distance(p,b))
  return [quest,pinned,...nearby].filter(Boolean).slice(0,4)
}

// Bearings are relative to the camera. The thread gives a direction, not a path through walls.
function rose(yaw,angle){
  let ticks='',labels=''
  for(let i=0;i<120;i++){
    const a=i*Math.PI/60-yaw
    ticks+='M'+polar(a,302)+'L'+polar(a,i%15?i%5?296:290:278)
    if(i%15===0){
      const [x,y]=polar(a,330)
      labels+='<text x="'+x+'" y="'+y+'">'+bearings[i/15]+'</text>'
    }
  }
  const deg=angle*180/Math.PI
  const streams=Array.from({length:8},(_,i)=>{
    const n=i-3
    return '<path opacity="'+(i===3?1:.4)+'" stroke-width="'+(i===3?3:.9)+'" d="M'+(n*6)+' 42 Q'+(-140+n*12)+' -60 '+(-10+n*4)+' -147 T0 -304"/>'
  }).join('')
  return `<svg viewBox="-380 -380 760 760" aria-hidden="true">
    <circle r="311" opacity=".55"/><circle r="283" opacity=".22"/><circle r="275" stroke-dasharray="1 11"/>
    <path d="${ticks}" opacity=".82"/>${labels}
    <g transform="rotate(${deg})" class="thread">${streams}
      <path class="pulse" stroke-width="4" d="M0 42Q-140 -60 -10 -147T0 -304"/>
      <path fill="currentColor" d="M0 -324L-10 -300L0 -307L10 -300Z"/>
      <circle cy="-305" r="20"/><circle cy="-305" r="26" stroke-dasharray="1 5"/>
    </g></svg>`
}

export function windReading(p,d,state={}){
  if(d.quest&&d.place==='fire-watch'&&!d.moving&&!state.air&&!state.flight&&
    p.y-d.y>=3&&distance(p,d)<=3)return '下到一楼找周衡'
  const metres=Math.round(distance(p,d))
  const angle=Math.atan2(d.x-p.x,p.z-d.z)
  const bearing=bearings[(Math.round(angle*4/Math.PI)+8)%8]
  return metres?bearing+'　·　直距 '+metres+' 米':'已在此处'
}

export function windCompass(state,destinations,game,{open,toast,focus}){
  const panel=document.createElement('dialog'),button=document.createElement('button')
  panel.id='windRose'
  panel.setAttribute('aria-labelledby','windName')
  panel.innerHTML=`<button class="close" aria-label="关闭听风">×</button>
    <h2 id="windName">听风<small>辨位</small></h2>
    <div class="windDial"></div><div class="windInfo" aria-live="polite"><small></small><strong></strong><span></span></div>
    <div class="windList" aria-label="选择方位"></div><button id="followWind"></button>`
  document.body.append(panel)
  button.id='listenWind'
  button.innerHTML=bird+'<span>听风</span><kbd>X</kbd>'
  button.title='听风辨位 · X'
  button.setAttribute('aria-keyshortcuts','X')
  button.setAttribute('aria-haspopup','dialog')
  document.getElementById('hud').append(button)
  const get=s=>panel.querySelector(s),list=get('.windList'),confirm=get('#followWind')
  let pinned=null,options=[],index=0
  function clear(){
    pinned=null
    button.querySelector('span').textContent='听风'
    button.removeAttribute('data-follow')
  }
  function select(i){
    index=(i+options.length)%options.length
    const d=options[index],p=state.p
    const angle=Math.atan2(d.x-p.x,p.z-d.z)
    get('.windDial').innerHTML=rose(state.yaw,angle-state.yaw)
    get('.windInfo small').textContent=d.desc
    get('.windInfo strong').textContent=d.name
    get('.windInfo span').textContent=windReading(p,d,state)
    Array.from(list.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(index===j)))
    confirm.textContent=d===pinned?'取消追踪':d.quest?'跟随委托':'追踪此处'
  }
  function show(){
    if(!open(panel))return
    const target=game&&errandTarget(game.inventory,game.world.watch)
    const quest=target&&{...target,quest:true,name:target.place?'巡卒周衡':'南局药包',
      desc:target.place?'南局送药　·　'+target.work:'南局送药　·　柜台领取'}
    options=windStops(state.p,destinations,quest,pinned)
    list.replaceChildren()
    options.forEach((d,i)=>{
      const item=document.createElement('button')
      item.textContent=d.name
      item.onclick=()=>select(i)
      list.append(item)
    })
    select(Math.max(0,options.indexOf(pinned)))
    confirm.focus({preventScroll:true})
  }
  button.onclick=show
  get('.close').onclick=()=>panel.close()
  panel.onclose=focus
  function follow(d){
    const cancel=d===pinned
    clear()
    if(!d.quest&&!cancel){
      pinned=d
      button.querySelector('span').textContent=d.name
      button.setAttribute('data-follow','')
    }
    toast(cancel?'已取消追踪':'循风而行　·　'+d.name)
  }
  confirm.onclick=()=>{panel.close();follow(options[index])}
  function key(e){
    if(!['KeyX','ArrowLeft','ArrowRight','KeyA','KeyD','Enter','Space'].includes(e.code))return
    if(e.repeat){e.preventDefault();return}
    if(e.code==='Space'||e.code==='Enter')return
    e.preventDefault()
    if(e.code==='KeyX')panel.close()
    else{
      select(index+(['ArrowLeft','KeyA'].includes(e.code)?-1:1))
      confirm.focus({preventScroll:true})
    }
  }
  function track(){
    if(!pinned)return null
    if(distance(state.p,pinned)<=3){
      toast('已抵达　·　'+pinned.name)
      clear()
      return null
    }
    return pinned
  }
  return {panel,show,key,track,clear,follow}
}
