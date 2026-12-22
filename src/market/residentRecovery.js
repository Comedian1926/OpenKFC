import {regainBalance,losesBalance,pushSteps} from './balance.js'
import {ragdoll,contactFloor,fallShadow} from '../ragdoll.js'

export function residentRecovery(height,bodies){
  function react(actor,impact){
    const {root}=actor
    if(actor.reaction?.strike){
      actor.inContact=actor.reaction.strike(impact)
      return
    }
    actor.inContact=true
    actor.rejoin?.steps.restore()
    actor.rejoin=null
    actor.pushSteps?.restore()
    actor.pushSteps=null
    actor.reaction?.stop()
    const floor=contactFloor(root.position,height)
    if(losesBalance(root,impact))impact.tryStep=true
    if(impact.kind==='fall'||impact.tryStep)actor.reaction=ragdoll(root,impact.impulse,floor,{...impact,standClip:actor.restClip})
    else{
      actor.reaction=regainBalance(root,impact,floor)
      if(bodies&&actor.routeNow)actor.pushSteps=pushSteps(root,floor)
    }
  }

  function advance(actor,{dt,now,position,range}){
    const {root,patch,animation}=actor
    if(!actor.reaction.update(dt)){
      if(actor.reaction.landing&&actor.restClip){
        actor.tray?.restore()
        actor.gesture?.restore()
        actor.worker?.restore()
        actor.vendor?.restore()
        actor.bearing?.restore()
        actor.feet?.restore()
        actor.stridePose?.reset()
        actor.feet?.reset()
        actor.resumeAt=now
        animation.start('idle')
        animation.advance(0)
      }
      if(actor.reaction.landing&&root.position.distanceToSquared(actor.reaction.origin)>.0004){
        const floor=contactFloor(root.position,height)
        actor.rejoin={steps:pushSteps(root,floor),moving:true}
      }
      actor.reaction=null
      actor.poseClock.at=now
    }
    if(actor.reaction?.center)fallShadow(patch,actor.reaction)
    else{
      patch.position.copy(root.position)
      patch.position.y+=.026
    }
    const anchor=actor.reaction?.origin??root.position
    root.visible=patch.visible=Math.hypot(anchor.x-position.x,anchor.z-position.z)<range
  }
  return {react,advance}
}
