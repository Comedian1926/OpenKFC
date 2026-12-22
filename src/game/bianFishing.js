import './bianFishing.css'

const spots={
  州桥西埠:{delay:.6,fish:'鲫鱼'},
  州桥东埠:{delay:1,fish:'鲤鱼'}
}
const windowSeconds=2
const hints={
  wait:['等漂下沉','早提会空钩'],
  bite:['漂尖已沉','快提竿，迟了会脱钩'],
  tension:['鱼在挣扎','先让线，硬收会断线'],
  slack:['线已松','快收线，迟了会脱钩']
}

export function bianFishing(travel,available,focus){
  const hud=document.getElementById('hud')
  function add(parent,tag,cls,text=''){
    const el=document.createElement(tag)
    el.className=cls
    el.textContent=text
    parent.appendChild(el)
    return el
  }
  const box=add(hud,'section','bianFishing')
  box.setAttribute('aria-label','汴河看漂')
  box.hidden=true
  const water=add(box,'span','water')
  water.setAttribute('aria-hidden','true')
  const line=add(water,'span','line')
  const bobber=add(water,'span','bobber')
  const ripple=add(water,'span','ripple')
  const info=add(box,'div','info')
  const count=add(info,'div','count')
  const message=add(info,'strong','message')
  message.setAttribute('role','status')
  message.setAttribute('aria-live','polite')
  message.setAttribute('aria-atomic','true')
  const clock=add(info,'span','clock')
  const hint=add(info,'div','hint')
  const buttons=add(box,'div','buttons')
  const main=add(buttons,'button','cast')
  main.setAttribute('aria-keyshortcuts','Z')
  add(buttons,'kbd','key','Z')
  const cancel=add(buttons,'button','cancel','收竿')
  main.type=cancel.type='button'
  cancel.title='收竿 Escape'
  main.onclick=()=>{act();focus()}
  cancel.onclick=()=>{stop();focus()}

  let pier=null,total=0,phase='idle',remaining=0
  function show(next,duration=0,result=''){
    phase=next
    remaining=duration
    box.dataset.phase=phase
    const idle=phase==='idle'
    const action=idle?'抛竿':phase==='wait'||phase==='bite'?'提竿':'收线'
    main.textContent=action
    cancel.hidden=idle
    count.textContent=pier?pier+' · 放流 '+total+' 尾':''
    message.textContent=idle?result||'汴河看漂':hints[phase][0]
    hint.textContent=idle?'漂沉提竿，线松再收':hints[phase][1]
    draw()
  }
  function draw(){
    const t=Math.ceil((remaining-1e-9)*10)
    const time=remaining?(t/10).toFixed(1)+' 秒':''
    if(clock.textContent!==time)clock.textContent=time
    const wave=Math.sin(remaining*10)
    const y=phase==='bite'?23:phase==='wait'?wave*2:0
    const x=phase==='tension'?wave*6:0
    bobber.style.transform='translate('+x+'px,'+y+'px) rotate('+(x*3+wave*5)+'deg)'
    line.style.transform='rotate('+(-x*2)+'deg)'
    ripple.style.transform='scaleX('+(1+wave*.14)+')'
  }
  function currentPier(){
    const s=travel.state
    if(!available()||hud.classList.contains('hide')||document.hidden||
      s.flight||s.onPunt||s.ride||s.ragdoll)return null
    const port=travel.pier()
    const name=port?.name??port
    return typeof name==='string'&&Object.hasOwn(spots,name)?name:null
  }
  function setPier(next){
    if(next===pier)return
    pier=next
    box.hidden=!pier
    show('idle')
  }
  function sync(dt=0){
    setPier(currentPier())
    if(dt>0&&remaining>0)advance(dt)
    return !!pier
  }
  function stop(){
    if(phase!=='idle')show('idle')
  }
  function act(){
    if(!sync())return
    switch(phase){
      case 'idle':show('wait',spots[pier].delay);break
      case 'wait':show('idle',0,'空钩');break
      case 'bite':show('tension',.6);break
      case 'tension':show('idle',0,'断线');break
      case 'slack':
        total++
        show('idle',0,spots[pier].fish+'已放流')
    }
  }
  function advance(dt){
    remaining-=dt
    if(remaining>1e-9){draw();return}
    // Preserve any fraction of this movement step beyond the cue.
    if((phase==='wait'||phase==='tension')&&remaining+windowSeconds>1e-9){
      show(phase==='wait'?'bite':'slack',remaining+windowSeconds)
    }else show('idle',0,'鱼已脱钩')
  }
  return {sync,leave:()=>setPier(null),stop,act}
}
