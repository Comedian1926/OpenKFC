import {captureTransitions} from './motion/heroCapture.js'
import {smoothClip} from './motion/smoothClip.js'
import {motionController} from '../motion/controller.js'
import {LoopOnce,MathUtils,Quaternion,Vector3} from 'three'
import {resolveEcctrlAnimationState} from 'ecctrl'
import {limbJoints} from '../impactPose.js'
const names={IDLE:'idle',WALK:'walk',RUN:'run',JUMP_START:'takeoff',JUMP_IDLE:'air',JUMP_FALL:'air',JUMP_LAND:'land'}

// Ground contact and stride matching run after the mixer. Carry their
// final pose into the jump in local space, leaving world motion immediate.
export function takeoffPose(root){
  const hip=root.getObjectByName('Hip')
  const joints=[hip,root.getObjectByName('Spine01'),...limbJoints(root).flat()]
    .map(bone=>({bone,from:new Quaternion(),base:new Quaternion()}))
  const origin=new Vector3(),basePosition=new Vector3()
  let elapsed=Infinity,applied=false
  return {
    capture(){
      origin.copy(hip.position)
      for(const {bone,from} of joints)from.copy(bone.quaternion)
      elapsed=0
    },
    restore(){
      if(!applied)return
      hip.position.copy(basePosition)
      for(const {bone,base} of joints)bone.quaternion.copy(base)
      applied=false
    },
    apply(dt,airborne){
      elapsed=airborne?elapsed+dt:Infinity
      if(elapsed>=.14)return
      const weight=1-MathUtils.smoothstep(elapsed,0,.14)
      basePosition.copy(hip.position)
      hip.position.lerp(origin,weight)
      for(const {bone,from,base} of joints){
        base.copy(bone.quaternion)
        bone.quaternion.slerp(from,weight)
      }
      applied=true
    }
  }
}

// Add weight transfer above the hips in the avatar's +X forward frame.
// Undo it before the mixer runs, including when the pose has not changed.
function weightShift(root,twist,captured){
  const spine=root.getObjectByName('Spine01'),head=root.getObjectByName('Head')
  const back=new Quaternion(),neck=new Quaternion(),q=new Quaternion(),parent=new Quaternion()
  const axis=new Vector3()
  const arms=['L_Upperarm','R_Upperarm','L_Forearm','R_Forearm'].map(name=>({
    bone:root.getObjectByName(name),base:new Quaternion()
  }))
  let brace=0,settle=0
  let active=false,lean=0,bank=0,rest=0,elapsed=0
  function tilt(bone,x,y,z,angle){
    bone.parent.getWorldQuaternion(parent).invert()
    axis.set(x,y,z).applyQuaternion(root.quaternion).applyQuaternion(parent)
    bone.quaternion.premultiply(q.setFromAxisAngle(axis,angle))
  }
  return {
    restore(){
      if(!active)return
      spine.quaternion.copy(back)
      head.quaternion.copy(neck)
      for(const {bone,base} of arms)bone.quaternion.copy(base)
      active=false
    },
    apply(dt,acceleration,turn,speed,reset,look,pressure){
      if(reset){brace=lean=bank=rest=elapsed=settle=0;return}
      const standing=speed<.07&&!pressure
      settle=MathUtils.clamp(settle+dt*(standing?1.2:-3.6),0,1)
      const pose=MathUtils.smoothstep(settle,0,1)
      rest=MathUtils.damp(rest,speed<.07?1:0,speed<.07?3:13,dt)
      elapsed=rest<.01?0:elapsed+dt
      // Preserve the authored idle. A short glance every few breaths
      // fades back to neutral and yields to an intentional pivot.
      const breath=.021*Math.sin(elapsed*1.85)*rest
      const glance=rest*(captured?.075:.24)*Math.sin(elapsed*.87)*MathUtils.smoothstep(Math.sin(elapsed*1.14-2),.28,.98)
      const gaze=look+glance*(1-pressure)*(1-MathUtils.smoothstep(Math.abs(look),0,.23))
      lean=MathUtils.damp(lean,MathUtils.clamp(acceleration*.011+pressure*.12,-.095,.14),19,dt)
      bank=MathUtils.damp(bank,MathUtils.clamp(turn*speed*.014,-.17,.17),17,dt)
      brace=MathUtils.damp(brace,pressure,pressure>brace?20:11,dt)
      if(pose+brace+Math.abs(lean)+Math.abs(bank)+Math.abs(gaze)+Math.abs(breath)<.0001)return
      active=true
      for(const {bone,base} of arms)base.copy(bone.quaternion)
      back.copy(spine.quaternion)
      neck.copy(head.quaternion)
      tilt(spine,0,0,1,-lean+breath)
      tilt(spine,0,1,0,gaze*.27+twist*pose)
      tilt(spine,1,0,0,-bank)
      tilt(head,0,0,1,lean*.52-breath*.64)
      tilt(head,0,1,0,bank*.75+gaze*.73-twist*pose*.84)
      for(const [i,{bone}] of arms.entries()){
        tilt(bone,0,0,1,brace*(i<2?.64:.82))
        if(i<2)tilt(bone,1,0,0,brace*(i===0?.12:-.12))
      }
    }
  }
}

export function animateHero(root,clips,{walkSpeed=1.1,runSpeed=5.5,walkLength=1,twist=0,captured=false,aerial=captured,profile}={}){
  const transitions=captured?captureTransitions(root,profile?.bank):null
  const motion=motionController(root,clips.map(smoothClip))
  const {actions}=motion
  const {walk,run}=actions,loops=[walk,run],shift=weightShift(root,twist,captured)
  // Standard clips carry measured distances in unscaled model units.
  function gait(action,speed){
    const {duration,userData}=action.getClip()
    const {cycles=1,stride,leftContact=0}=userData??{}
    return {cycles,duration,leftContact,stride:stride?stride*root.scale.y:speed*duration}
  }
  const walking=gait(walk,walkSpeed),running=gait(run,runSpeed)
  function seek(action,clip,cycle){
    action.time=(cycle/clip.cycles+clip.leftContact)%1*clip.duration
  }
  for(const a of loops)a.timeScale=0
  let current='idle',grounded=true,lastJump=0,still=0
  motion.start(current)
  let cycle=0,transitionAge=0,previousSpeed=0,landing=0,kick=0,side=0
  // Air steps never rewind the launch clip. Lift alternating knees on top
  // of the in-flight pose, and restore that pose before the next mixer tick.
  const limbs=['L_Thigh','L_Calf','R_Thigh','R_Calf','L_Upperarm','R_Upperarm']
    .map(n=>({joint:root.getObjectByName(n),base:new Quaternion()}))
  const axis=new Vector3(),parent=new Quaternion(),q=new Quaternion()
  function update(dt,state,speed,warp=false,turn=0,look=0,direction){
    motion.restore()
    if(kick&&!aerial)for(const {joint,base} of limbs)joint.quaternion.copy(base)
    shift.restore()
    transitions?.restore()
    const {air,flight,jumpId,falling}=state
    const ground=!air&&!flight
    const jump=!ground&&!flight&&jumpId!==lastJump
    const airStep=jump&&!grounded&&!warp
    if(warp||ground||flight)kick=0
    else if(airStep){kick=.36;side=jumpId%2}
    else kick=Math.max(0,kick-dt)
    if(ground&&!grounded&&!warp)landing=MathUtils.lerp(.065,.165,MathUtils.smoothstep(state.landingSpeed??0,3,18))
    else landing=warp||!ground?0:Math.max(0,landing-dt)
    lastJump=jumpId
    const resting=current==='idle'||current==='lookAround'
    const moving=speed>(resting ? .14 : .07)
    const phase=resolveEcctrlAnimationState({
      isOnGround:ground,wasOnGround:warp?ground:grounded||jump,isFalling:falling,
      isMoving:moving,runActive:speed>1.45,jumpActive:jump&&!warp
    })
    const free=ground&&!state.passive&&!warp&&!state.immersion
    const quiet=free&&!direction?.gesturing&&!state.pressure&&!turn&&!look
    let next=airStep?'air':flight||!ground&&state.glide?'glide':names[phase]
    if(actions.swim&&state.swimming&&state.swimSpeed>.08){
      next='swim'
      actions.swim.timeScale=.85+.4*state.swimSpeed
    }else if(!captured&&quiet&&next==='idle'&&actions.lookAround&&
      (current==='lookAround'?actions.lookAround.isRunning():still>=actions.idle.getClip().duration)){
      next='lookAround'
    }
    const hold=actions[current].isRunning()&&!jump&&!warp&&(
      current==='takeoff'&&!ground&&!flight&&!state.glide||
      current==='land'&&ground&&!state.swimming&&(!moving||landing>0))
    if(warp){
      motion.reset()
      cycle=0
    }
    if(!hold&&(current!==next||jump||warp)){
      if(actions[next].loop===LoopOnce)actions[next].reset()
      // The common idle has the left foot forward. Match it on release.
      if(resting&&loops.includes(actions[next])&&direction&&walk.weight+run.weight<.01)cycle=direction.startPhase??.08
      if(!(loops.includes(actions[current])&&loops.includes(actions[next])))transitionAge=0
      current=next
    }
    // Interpolate from the actual weights so reversing a transition does
    // not pop to a full-weight walk, jog or idle for one frame.
    // Keep striding under a moving landing. The compression and landing
    // action carry the impact while the legs already cover ground.
    const runOut=current==='land'&&moving&&!state.hardLanding
    const gait=loops.includes(actions[current])||runOut
    const recovery=runOut?MathUtils.lerp(.45,.78,MathUtils.smoothstep(speed,.4,4)):1
    const jog=gait?MathUtils.smoothstep(speed,1.12,3.7):0
    // Keep takeoff responsive, but do not whip the trailing thigh forward
    // when sprint is toggled repeatedly in the middle of a stride.
    const rate=current==='land'?16:actions[current].loop===LoopOnce?25:gait&&walk.weight+run.weight>.9?12:23
    // Ease into the fade over its first few frames. Integrate the ramp
    // over the frame so short and long frames advance by the same amount.
    const ramp=current==='takeoff'||current==='land'?.035:.075
    const start=Math.max(0,ramp-transitionAge)
    transitionAge+=dt
    const end=Math.max(0,ramp-transitionAge)
    const mix=warp?1:1-Math.exp(-rate*Math.max(0,dt-(start*start-end*end)/(2*ramp)))
    motion.blend(current,gait?(1-jog)*recovery:0,gait?jog*recovery:0,mix)
    update.swimWeight=actions.swim?.weight??0
    // Share a left-contact clock across gaits, preserving both strides.
    if(direction)direction.weight=direction.run=0
    if(gait){
      const stride=MathUtils.lerp(walking.stride*walkLength,running.stride*(captured?(profile?.runLength??1.18):1),run.weight/(walk.weight+run.weight||1))
      const side=Math.abs(direction?.side??0)
      const reverse=direction?.back??0
      const length=MathUtils.lerp(MathUtils.lerp(stride,1.08,reverse),captured?.615:.79,side)*(captured?direction?.approach??1:1)
      // Match the first running contact to the leg extended in flight.
      if(captured&&state.landed&&speed>2.5&&direction?.leadLeft!=null)
        cycle=(direction.leadLeft?0:.5)+.02-dt*speed/length
      cycle=(cycle+dt*speed/length)%Math.max(walking.cycles,running.cycles)
      if(direction){
        direction.phase=cycle%1
        direction.stride=length
        direction.run=MathUtils.smoothstep(run.weight,.68,.995)
        direction.weight=walk.weight*(1-MathUtils.smoothstep(speed,1.25,2.5))
      }
    }
    seek(walk,walking,cycle)
    seek(run,running,cycle)
    motion.advance(dt)
    transitions?.apply(dt,free&&!state.pressure&&!landing,previousSpeed,speed,direction)
    shift.apply(dt,dt>0?(speed-previousSpeed)/dt:0,turn,speed,
      !free||!grounded||current==='land',look,state.pressure??0)
    if(kick&&!aerial){
      const u=1-kick/.36
      const pulse=MathUtils.smoothstep(u,0,.32)*(1-MathUtils.smoothstep(u,.38,1))
      for(const [i,{joint,base}] of limbs.entries()){
        base.copy(joint.quaternion)
        const lead=(i<4?i>>1:i-4)===side
        const angle=i>=4?(lead?-.28:.33):i%2?(lead?-.68:-.14):(lead?.56:-.18)
        joint.parent.getWorldQuaternion(parent).invert()
        axis.set(0,0,1).applyQuaternion(root.quaternion).applyQuaternion(parent)
        joint.quaternion.premultiply(q.setFromAxisAngle(axis,pulse*angle))
      }
    }
    still=quiet&&current==='idle'?still+dt:0
    if(!free||actions.lookAround)motion.interrupt()
    else motion.upper(still>4?'relaxed':null,still-4,.72*MathUtils.smoothstep(still,4,5),dt)
    previousSpeed=speed
    grounded=ground
    return kick?'Air_Step':actions[current].getClip().name
  }
  return update
}
