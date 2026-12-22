import {registryTools} from './registryTools.js'
import {fuelDyeTools} from './fuelDyeTools.js'
import {backstreetTools} from './backstreetLife.js'
import {herbTools} from './herbLife.js'
import {silkTools} from './silkLife.js'
import {workPose} from './workPose.js'
import {dailyAction,exchangePhase} from './residentActions.js'
import {sampleDelta} from '../simulation/cadence.js'
import {strideLayer} from '../motion/matching.js'
import {footing} from '../footing.js'
import {showGesture} from './social.js'
import {street} from './residentMotion.js'
import * as T from 'three'
import {nearBridge} from '../layout.js'

const {PI}=Math
const straightStep={angle:0,leftAngle:0,rightAngle:0,leftLift:0,rightLift:0}

export function residentPose({low,walk:defaultWalk,shoes:defaultShoes,worldHeight}){
  return function animate(actor,job,motion,frame){
    const {now,dt,position}=frame
    const {point:{x,z},t,d2,inView,continuous,velocity,space}=motion
    const {root,patch,animation,offset,visit,gait,walk=defaultWalk,shoes=defaultShoes}=actor
    const {route}=job
    const nearby=route&&d2<(low?36:81)&&!!root.userData.kind&&!actor.rejoin&&!actor.pushSteps
    const resume=actor.resumeAt===undefined?1:T.MathUtils.smoothstep(now-actor.resumeAt,0,.31)
    if(route){
      const pace=actor.clock.paused?0:actor.clock.rate
      // Preserve stall browsing while a social stop slows the lane clock.
      const step=visit?4*visit.avoid*(1-visit.avoid)*Math.abs(visit.side):0
      const walkWeight=job.delivery?resume*T.MathUtils.smoothstep(velocity,.03,.55):resume*Math.max(actor.stepping,pace*(1-(1-(visit?.speed??1))*(1-step)))
      const stride=actor.stride*gait.stride
      const rate=nearby&&continuous&&velocity<3&&walkWeight>.5?
        T.MathUtils.clamp(velocity/stride,.1,1.85):route[6]/stride*Math.max(1,visit?.pace??1)
      actor.action.timeScale=rate
      animation.blend('idle',walkWeight)
    }else if(animation?.actions.walk){
      // Standing shoppers can take actual steps toward a fallen neighbour.
      animation.blend('idle',actor.stepping)
    }
    patch.position.copy(root.position)
    patch.position.y+=.026
    const bridge=route&&nearBridge(x,z)
    if(bridge){
      patch.rotation.x=-PI/2+Math.atan(2*bridge.rise*(z-bridge.z)/bridge.run**2)
    }else patch.rotation.x=-PI/2
    root.userData.housework=job.work?.id
    // Keep contact history, feet, shadow and the social clock at simulation
    // rate. Only resample the skeleton less often. Stagger buckets by body.
    actor.last=t
    const hz=nearby||d2<16||actor.rejoin||actor.task||actor.expression?0:!inView?(d2<324?6:3):
      d2>324?(low?8:12):d2>100?(low?15:20):0
    const poseDt=sampleDelta(actor.poseClock,now,dt,hz,offset,continuous,actor.duty!==job.work)
    if(poseDt===null)return
    actor.duty=job.work
    actor.tray?.restore()
    actor.vendor?.restore()
    actor.worker?.restore()
    actor.bearing?.restore()
    const tasting=job.tasting&&!actor.task&&!actor.rejoin&&!actor.pushSteps&&!actor.danger&&resume===1
    if(root.userData.teaAction)delete root.userData.teaAction
    let gesture=0
    if(actor.pose)actor.pose(t+offset)
    else{
      if(!continuous||job.work||resume<1)animation.interrupt()
      animation.advance(Math.min(.4,poseDt))
      if(job.delivery||tasting)animation.interrupt()
      else if(resume===1)gesture=dailyAction(actor,now,poseDt,d2,job.exchange)
    }
    if(nearby&&continuous&&velocity<3&&(!actor.task||actor.task.kind==='greet')&&resume===1){
      actor.stridePose??=strideLayer(root,worldHeight)
      if(actor.stridePose){
        actor.stridePose.apply(dt,velocity,space>.1||visit?.avoid>.12,gait)
        // Common residents share the source walk, including the children.
        // Named visitors keep the timing and anchors of their own rig.
        let step
        if(actor.action.getClip()===walk){
          const {cycles=1,leftContact=0}=walk.userData??{}
          step=actor.step??={scale:root.scale.y/1.86,side:0,back:0}
          step.stride=actor.stride*gait.stride*walk.duration/cycles
          step.phase=((actor.action.time/walk.duration+1-leftContact)*cycles)%1
          step.weight=actor.action.getEffectiveWeight()*T.MathUtils.smoothstep(velocity,.08,.6)
        }
        actor.feet??=footing(root,worldHeight??street,null,step?shoes:null)
        actor.feet.apply(dt,straightStep,velocity,0,step)
      }
    }else{
      actor.stridePose?.reset()
      actor.feet?.reset()
    }
    actor.bearing?.apply(actor,t,d2,resume*(1-gesture),now)
    if(tasting){
      actor.worker??=workPose(root)
      root.userData.teaAction=actor.worker?.taste(exchangePhase(now,job.exchange),job.standingTea)
    }else if(job.delivery&&!actor.task&&!actor.rejoin&&motion.point.grip>0){
      actor.worker??=workPose(root)
      actor.worker?.carry(motion.point,resume)
    }else if(job.work)actor.worker?.apply(t,job.work,resume)
    else if(actor.vendor&&d2<18*18&&!job.point?.towLoad?.(actor,job,now,resume)){
      // Hand the arms from arranging goods to conversation and back
      // without removing a fully extended reach in a single tick.
      const target=actor.task?0:resume*(1-gesture)
      const old=continuous?actor.vendorWeight??target:target
      actor.vendorWeight=old+T.MathUtils.clamp(target-old,-poseDt*4,poseDt*4)
      if(actor.vendorWeight>0)actor.vendor.apply(t+offset,position,actor.vendorWeight)
    }
    showGesture(actor)
    actor.tray?.apply()
    if(job.work&&actor.task)actor.worker?.syncGrip()
    silkTools(root,job)
    herbTools(root,job)
    backstreetTools(root,job)
    fuelDyeTools(root,job)
    registryTools(root,job)
  }
}
