import {Vector3,MathUtils} from 'three'
import {armMotion,sampleMotion} from '../motion/pose.js'
import {createFootTarget,evaluateSwing,swingArc} from '../motion/footTarget.js'
import {impactPose,gripProps} from '../impactPose.js'

const {smoothstep,clamp}=MathUtils
const vertical=new Vector3(0,1,0)

// Project a short catch step along the impact direction. A loaded forward
// foot can arrest a borderline stumble. An airborne one cannot.
export function losesBalance(root,impact){
  if(impact.kind!=='stagger'||impact.strength<3.55)return false
  const {rest,hip,size,origin}=impactPose(root)
  const push=impact.impulse.clone().setY(0).normalize()
  let reach=0
  for(const i of [2,8]){
    const ankle=rest[i]
    const loaded=1-smoothstep((ankle.y-origin.y)/size,.08,.21)
    reach=Math.max(reach,ankle.clone().sub(hip).dot(push)*loaded/size)
  }
  return impact.strength>3.87+Math.min(.62,reach*2.4)
}

// A short, reversible interruption of the current stance. The actor still
// owns their route and the supporting foot stays on the local street grade.
export function regainBalance(root,{kind,impulse,strength,height,normal},street){
  const pose=impactPose(root)
  const {origin,rest,size,lateral,forward,bones,local,head,spine,restore,turn,plant}=pose
  const props=gripProps(root)
  const brush=kind==='brush',stagger=kind==='stagger'
  const load=strength===undefined?1:clamp(strength/(stagger?3:1.1),.76,1.36)
  const duration=(brush?.44:stagger?.86:.62)*Math.sqrt(load)
  const push=impulse.clone().setY(0).normalize()
  const lean=vertical.clone().cross(push)
  const across=push.dot(lateral)
  const side=normal?.dot(lateral)??-across
  const high=smoothstep((height??1.07)/size,.86,1.38)
  const glance=clamp(Math.atan2(-across,-push.dot(forward)),-.78,.78)
  const lead=Math.abs(across)>.35?(across>0?0:6):(rest[2].y>rest[8].y?0:6)
  const step=brush||root.userData.neighbour==='young-priestess'?0:(stagger?.30:.18)*size*load
  const chest=spine??bones[3].parent
  const straight=chest.quaternion.clone()
  let elapsed=0
  root.userData.reaction=kind
  function stop(){
    props?.release()
    restore()
    chest.quaternion.copy(straight)
    delete root.userData.reaction
  }
  function update(dt){
    elapsed+=dt
    if(elapsed>=duration){stop();return false}
    restore()
    chest.quaternion.copy(straight)
    const t=elapsed/duration
    const pulse=(a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d))
    const flinch=pulse(0,.16,.23,.61),look=pulse(.08,.4,.62,1)
    const shift=pulse(.02,.32,.52,.96)
    const counter=stagger?pulse(.32,.53,.56,.87):0
    if(step){
      root.position.addScaledVector(push,.59*step*shift)
      street.confine?.(root.position,origin,.2)
      root.position.y+=street(root.position.x,root.position.z)-street(origin.x,origin.z)
        -size*(.036*shift+.025*flinch+.023*counter)
      for(const a of [0,6]){
        const target=rest[a+2].clone()
        const leading=a===lead
        const phase=leading?pulse(.03,.32,.69,.96):stagger?pulse(.32,.49,.53,.69):0
        // The second step is shorter, but still needs a full contact phase.
        const travel=leading?phase:.36*phase
        target.addScaledVector(push,step*travel)
        street.confine?.(target,rest[a+2],.08)
        const floor=street(target.x,target.z)
        target.y=MathUtils.lerp(target.y,floor+.055*size,shift)+(leading?.065:.043)*size*swingArc(phase)
        plant(a,target)
        for(let i=a;i<a+3;i++)bones[i].quaternion.slerp(local[i],1-pulse(0,.18,.79,1))
      }
    }
    turn(chest,(brush?.065:stagger?.24:.14)*flinch-.13*counter,lean)
    turn(chest,glance*(brush?.38:.19)*look+side*(.07+.13*high)*flinch,vertical)
    turn(head,glance*.72*look,vertical)
    turn(head,-(.052+.1*high)*pulse(.045,.225,.3,.64),lean)
    const brace=pulse(.02,.25,.36,.88)*(brush?.18:stagger?1:.65)
    for(const a of [0,6]){
      const loadSide=(a===0?1:-1)*side
      const arm=brace*(1+loadSide*(.24+.27*high))
      turn(bones[a+3],(a===0?1:-1)*.48*arm,forward)
      turn(bones[a+3],-.32*arm)
      turn(bones[a+4],-.69*arm)
    }
    // The impact side and step are physical. Keep the authored recoil and
    // release in the upper body, with a short blend out to the live pose.
    const u=clamp(t/(brush?.87:.72),0,1)
    const clip=sampleMotion(high>.66?'head':'chest',u)
    const recoil=pulse(0,.11,.46,.83)
    const pitch=(clip[12].z-(clip[0].z+clip[6].z)*.5)
    turn(head,clamp(-pitch,-.18,.18)*recoil,lean)
    armMotion(pose,clip,(brush?.22:stagger?.54:.38)*recoil)
    props?.fit(street)
    return true
  }
  return {origin,update,stop}
}

// After the street solver moves a walker, place each support in world
// space. A frozen walk clip would otherwise drag both soles with the body.
export function pushSteps(root,street){
  const {origin,rest,size,bones,local,lateral,plant}=impactPose(root)
  const legs=[0,6].map(a=>({
    a,foot:rest[a+2].clone(),goal:new Vector3(),
    clearance:clamp(rest[a+2].y-origin.y,.039*size,.067*size)
  }))
  const layers=[0,1,2,6,7,8].map(i=>({i,base:local[i].clone()}))
  const previous=origin.clone(),velocity=new Vector3(),delta=new Vector3()
  const {swing:path,rotation}=createFootTarget('left')
  const takeoff=path.start,target=path.end
  let active=false,elapsed=0,duration=0,swing,last,fade=1
  function restore(){
    if(active)for(const {i,base} of layers)bones[i].quaternion.copy(base)
    active=false
  }
  function apply(dt,displaced){
    if(dt<=0||dt>.2||root.position.distanceToSquared(previous)>1)return false
    fade=displaced?1:Math.max(0,fade-dt/.18)
    if(!fade)return false
    velocity.lerp(delta.subVectors(root.position,previous).setY(0).multiplyScalar(1/dt),1-Math.exp(-dt*24))
    previous.copy(root.position)
    const speed=velocity.length()
    const interval=clamp(.27-.075*speed,.125,.24)
    let candidate,best=.085*size
    for(const leg of legs){
      const {a,goal,foot}=leg
      goal.copy(root.position).addScaledVector(lateral,(a?-.135:.135)*size)
      goal.addScaledVector(velocity,interval*1.35)
      street.confine?.(goal,root.position,.08)
      goal.y=street(goal.x,goal.z)+leg.clearance
      const score=foot.distanceTo(goal)+Math.max(0,foot.y-goal.y)-(last===leg ? .15*size : 0)
      if(score>best){best=score;candidate=leg}
    }
    if(!swing&&candidate){
      swing=candidate
      takeoff.copy(swing.foot)
      elapsed=0
      duration=interval
    }
    if(swing){
      elapsed+=dt
      const u=smoothstep(elapsed,0,duration)
      // Lead the moving hips, then commit the landing before touching down.
      if(elapsed<=dt||u<.8){
        target.copy(swing.goal).addScaledVector(velocity,-elapsed)
        street.confine?.(target,root.position,.08)
      }
      target.y=street(target.x,target.z)+swing.clearance
      evaluateSwing(path,Math.min(1,elapsed/duration),.084*size,swing.foot,rotation)
      if(u===1){last=swing;swing=null}
    }
    active=true
    for(const {i,base} of layers){
      base.copy(bones[i].quaternion)
      bones[i].quaternion.copy(local[i])
    }
    for(const leg of legs)plant(leg.a,delta.copy(leg.foot),.009)
    if(fade<1)for(const {i,base} of layers)bones[i].quaternion.slerp(base,1-fade)
    return true
  }
  return {apply,restore}
}
