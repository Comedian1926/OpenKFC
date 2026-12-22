import {MathUtils} from 'three'
import {motions} from '../motion/library.js'

const {smoothstep}=MathUtils

export const exchangePhase=(now,address)=>(now+(address%101)*.31)%(8+address%4)

// Use time in the simulation, never the number of visible mixer ticks.
// A shopkeeper's next stroke is tied to the address, not the borrowed body.
export function dailyAction(actor,now,dt,distance2,exchange){
  const {animation,root,task,visit,expression}=actor
  const {citizen,social,kind}=root.userData
  const free=distance2<100&&!actor.duty&&!actor.rejoin&&!actor.pushSteps&&!actor.danger&&
    !actor.stepping&&visit?.activity!=='yield'
  if(!free||task&&task.kind!=='chat'){
    animation.interrupt()
    return 0
  }
  let name,time=0,weight=0
  if(task){
    // Pointing, helping and working need precise hand targets. Talking
    // borrows the recorded arms but keeps the live gaze and speaking beat.
    if(social==='talk'&&kind!=='child'&&expression){
      name='talk'
      time=expression.speechTime
      // A resident's restrained or animated gestures follow the identity
      // when the ward streams a different skeleton into the same job.
      weight=(.70+.06*(citizen.seed%6))*expression.emphasis
      expression.gesture*=.2
    }
  }else if(exchange!==undefined){
    // Both hands follow one stall clock, even if one skeleton missed a tick.
    // Select stock, present it, then leave the customer a beat to inspect it.
    const phase=exchangePhase(now,exchange)
    if(actor.vendor){
      name=phase<1.28?'reach':'present'
      // Ease through the display pose while the customer reaches, then
      // bring the arm back. Remain phase-locked at different LOD cadences.
      const show=phase-1.28
      time=phase<1.28?phase*.72:show*.84-.91*smoothstep(show,1,2.8)
    }else{
      name=phase<3.28?'relaxed':'reach'
      time=phase<3.28?phase:(phase-3.28)*.59
    }
    const length=motions[name].duration
    weight=(name==='relaxed'?.42:.92)*smoothstep(time,0,.19)*(1-smoothstep(time,length-.23,length))
  }else if(actor.vendor){
    const cycle=9+citizen.seed%5
    const local=now+(citizen.seed%97)*.37
    name=(Math.floor(local/cycle)+citizen.seed)%2?'present':'reach'
    time=(local%cycle)*(name==='reach'?.65:1)
    const length=motions[name].duration
    weight=.95*smoothstep(time,0,.18)*(1-smoothstep(time,length-.2,length))
  }else if(visit?.activity==='browse'&&root.userData.neighbour!=='han-basket'){
    name='relaxed'
    time=now+actor.offset
    weight=.78*(1-visit.speed)
  }else if(citizen.role==='顾客'||citizen.court){
    const local=now+(citizen.seed%97)*.31
    const phase=local%11
    name=(Math.floor(local/11)+citizen.seed)%2?'wait':'relaxed'
    time=phase
    weight=smoothstep(phase,0,.75)*(1-smoothstep(phase,6.8,7.55))
  }
  weight*=1-smoothstep(distance2,81,100)
  animation.upper(name,time,weight,dt)
  return weight
}
