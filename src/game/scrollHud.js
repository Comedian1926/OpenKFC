import {Vector3,MathUtils} from 'three'
import {datum} from '../capital/relief.js'

export function scrollHud(hud,state){
  const meter=document.createElement('meter')
  meter.id='leaps'
  meter.max=3
  meter.setAttribute('aria-label','剩余轻功次数')
  const mark=document.createElement('span')
  mark.id='waypoint'
  mark.setAttribute('aria-hidden','true')
  hud.append(meter,mark)
  const point=new Vector3()
  return (target,camera)=>{
    const unavailable=!!(state.flight||state.ride||state.swimming||state.ragdoll||state.ferry)
    if(meter.hidden!==unavailable)meter.hidden=unavailable
    if(meter.value!==state.leapsLeft)meter.value=state.leapsLeft
    const distance=target?Math.round(Math.hypot(target.x-state.p.x,target.z-state.p.z)):0
    const hidden=!camera||distance<=3
    if(mark.hidden!==hidden)mark.hidden=hidden
    if(mark.hidden)return
    camera.updateMatrixWorld()
    point.set(target.x,datum(target.x,target.z)+(target.y??0)+2.35,target.z).project(camera)
    // Behind the camera projection is mirrored. Use the player's right vector instead.
    const behind=point.z>1||!Number.isFinite(point.x)
    const side=behind?(target.x-state.p.x)*Math.cos(state.yaw)+(target.z-state.p.z)*Math.sin(state.yaw):point.x
    const edge=behind||Math.abs(point.x)>=.9
    const direction=edge?(side<0?'left':'right'):'ahead'
    if(mark.dataset.direction!==direction)mark.dataset.direction=direction
    mark.style.left=edge?(side<0?'32px':'calc(100% - 32px)'):50*(point.x+1)+'%'
    mark.style.top=edge?'46%':MathUtils.clamp(50*(1-point.y),33,66)+'%'
    const label=distance+'米'
    if(mark.textContent!==label)mark.textContent=label
  }
}
