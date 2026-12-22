import {passengerStops,voyageDistance,voyageDuration} from '../capital/bianPassenger.js'
import './boat.css'

export function boatPanel(travel,{open,focus,toast,depart}){
  const {passenger:boat,state}=travel
  const panel=document.createElement('dialog')
  panel.id='boatPanel'
  panel.setAttribute('aria-labelledby','boatTitle')
  panel.innerHTML=`
    <button class="close" aria-label="取消选站">×</button>
    <h2 id="boatTitle">汴河客船</h2>
    <p></p><div class="piers"></div><small></small>`
  document.body.append(panel)
  const list=panel.querySelector('.piers'),hint=panel.querySelector('small')
  const action=document.getElementById('boatAction'),label=action.querySelector('span'),verb=action.querySelector('strong')
  const atlasButton=document.getElementById('openBoat')
  panel.querySelector('.close').onclick=()=>panel.close()
  panel.onclose=focus

  function show(){
    if(boat.occupied)return
    if(state.ride||state.flight||state.swimming||state.ragdoll||state.air||state.onPunt){
      toast(state.ride?'请先下马':'请先在岸上站稳')
      return
    }
    const from=travel.pier()
    panel.querySelector('p').textContent=from?'从'+from.name+'出发，选择下船地点':'选择出发码头，抵达后再选航线。'
    hint.textContent=from?'途中可拖动视角，也可选择直接靠岸。':'也可步行至北岸木栈，看到「乘船」后选站。'
    list.replaceChildren()
    for(const stop of passengerStops){
      const b=document.createElement('button')
      const here=from===stop
      const distance=from?voyageDistance(from,stop):Math.hypot(state.p.x-stop.x,state.p.z-stop.z)
      const detail=here?'当前码头':from?Math.round(distance)+' 米 · 约 '+Math.round(voyageDuration(from,stop))+' 秒':'距此 '+Math.round(distance)+' 米'
      b.innerHTML='<i></i><span>'+stop.name+'<small>'+detail+'</small></span>'
      b.disabled=here
      if(!here){
        const call=document.createElement('strong')
        call.textContent=from?'登船':'前往码头'
        b.append(call)
        b.onclick=()=>{
          if(!panel.open)return
          const ready=from?travel.pier()===from&&travel.board(stop):travel.visitPier(stop)
          if(!ready){
            hint.textContent='暂时无法通行，请稍后再试。'
            return
          }
          panel.close()
          depart()
          update()
        }
      }
      list.append(b)
    }
    if(open(panel))list.querySelector('button:enabled').focus({preventScroll:true})
  }
  function activate(){
    if(!boat.occupied)return show()
    if(boat.arrived){
      if(!travel.disembark())return toast('栈桥上有人，请稍后下船')
    }else travel.dock()
    focus()
    update()
  }
  function key(e){
    if(e.code==='KeyC'&&!e.repeat)panel.close()
    if(e.repeat&&['Enter','Space'].includes(e.code))e.preventDefault()
  }
  function update(touring=false){
    const stop=travel.pier()
    const hide=touring||!boat.occupied&&!stop
    if(atlasButton.hidden!==boat.occupied){
      atlasButton.hidden=boat.occupied
      action.classList.toggle('aboard',boat.occupied)
    }
    if(action.hidden!==hide)action.hidden=hide
    if(hide)return
    const text=stop?stop.name:boat.arrived?boat.to.name+' · 已靠岸':boat.to.name+' · 余 '+Math.max(1,Math.round(boat.remaining))+' 米'
    const task=stop?'乘船':boat.arrived?'下船':'直接靠岸'
    if(label.textContent!==text)label.textContent=text
    if(verb.textContent!==task)verb.textContent=task
  }
  return {panel,show,activate,key,update}
}
