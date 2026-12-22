import {Vector3,Quaternion,MathUtils} from 'three'

const {clamp}=MathUtils
const location=bone=>bone.getWorldPosition(new Vector3())
const mid=(a,b)=>a.clone().lerp(b,.5)

// In the source GLBs some limb pivots are ordinary transform nodes, not
// members of the skin's bone array. Rotate those pivots, including twists
// and every layer of clothing downstream, without rewriting skin weights.
export function limbJoints(root){
  const hero=root.getObjectByName('Hip'),han=root.getObjectByName('hip')
  const side=(letter,number)=>{
    const names=hero?['Thigh','Calf','Foot','Upperarm','Forearm','Hand'].map(n=>letter+'_'+n):
      han?['thigh','leg','foot','arm','forearm','hand'].map(n=>n+'_'+letter):
      ['thigh_stretch','leg_stretch','foot','arm_stretch','forearm_stretch','hand']
        .map((n,i)=>n+letter.toLowerCase()+'_'+number[i])
    return names.map(n=>root.getObjectByName(n))
  }
  return [side('L',['02','03','04','031','032','033']),side('R',['08','09','010','019','020','021']),
    root.getObjectByName(hero?'Head':han?'head':'headx_00')]
}

// Capture the live animation once. Balance steps and getting back up use
// the same anatomical axes, segment lengths and planted ankle orientation.
export function impactPose(root){
  root.updateMatrixWorld(true)
  const [left,right,head]=limbJoints(root)
  const origin=root.position.clone(),rotation=root.quaternion.clone()
  const rest=[...left,...right,head].map(location)
  const hip=mid(rest[0],rest[6]),shoulders=mid(rest[3],rest[9])
  const size=clamp(shoulders.distanceTo(hip)/.48,.55,1.24)
  const up=shoulders.clone().sub(hip).normalize()
  // Head pivot is at the base of the skull.
  rest[12].addScaledVector(up,.105*size)
  rest.push(mid(hip,shoulders))
  const lateral=rest[3].clone().sub(rest[9]).setY(0).normalize()
  const forward=new Vector3(-lateral.z,0,lateral.x)
  const delta=new Vector3()
  const bones=[...left,...right,head]
  const local=bones.map(o=>o.quaternion.clone())
  const world=bones.map(o=>o.getWorldQuaternion(new Quaternion()))
  const spine=root.getObjectByName('Spine01')??root.getObjectByName('spine1')??root.getObjectByName('spine_02x_015')
  const straight=spine?.quaternion.clone()
  const axes=bones.map((bone,i)=>{
    if(i===12||i%3===2)return null
    return rest[i+1].clone().sub(rest[i]).normalize()
      .applyQuaternion(bone.parent.getWorldQuaternion(new Quaternion()).invert())
  })
  const q=new Quaternion(),parent=new Quaternion(),identity=new Quaternion()
  function restore(){
    root.position.copy(origin)
    root.quaternion.copy(rotation)
    if(spine)spine.quaternion.copy(straight)
    bones.forEach((o,i)=>o.quaternion.copy(local[i]))
  }
  function turn(bone,angle,around=lateral){
    bone.parent.getWorldQuaternion(parent).invert()
    const axis=delta.copy(around).applyQuaternion(parent)
    bone.quaternion.premultiply(q.setFromAxisAngle(axis,angle))
  }
  function aim(i,direction,limit){
    const bone=bones[i]
    bone.parent.getWorldQuaternion(parent).invert()
    delta.copy(direction).normalize().applyQuaternion(parent)
    q.setFromUnitVectors(axes[i],delta)
    const angle=q.angleTo(identity)
    if(angle>limit)q.slerp(identity,1-limit/angle)
    bone.quaternion.premultiply(q)
  }
  // Analytic two-link IK. The pole selects the anatomical side of the
  // hinge even when the limb is nearly straight. Clamp unreachable targets.
  function solve(i,target,pole,softness=.08){
    const a=rest[i].distanceTo(rest[i+1]),b=rest[i+1].distanceTo(rest[i+2])
    const ray=target.sub(location(bones[i]))
    const reach=a+b,soft=reach*softness
    const distance=ray.length()
    const d=clamp(distance,Math.max(Math.abs(a-b)+.001,reach*.31),
      reach-soft*Math.exp(-Math.max(0,distance-reach+soft)/soft))
    ray.normalize()
    const along=(a*a-b*b+d*d)/(2*d)
    const offset=Math.sqrt(Math.max(0,a*a-along*along))
    const link=pole.addScaledVector(ray,-pole.dot(ray)).normalize()
      .multiplyScalar(offset).addScaledVector(ray,along)
    aim(i,link,2.68)
    aim(i+1,ray.multiplyScalar(d).sub(link),2.7)
  }
  function plant(a,target,softness,kneeLift=0){
    const pole=forward.clone().addScaledVector(lateral,a===0?.17:-.17)
    pole.y=kneeLift
    solve(a,target,pole,softness)
    // Counter-rotate the ankle to keep the sole level while the shin tilts.
    const foot=bones[a+2]
    foot.parent.getWorldQuaternion(parent).invert()
    foot.quaternion.copy(parent.multiply(world[a+2]))
  }
  return {origin,rest,hip,size,up,lateral,forward,bones,local,spine,head,
    restore,turn,aim,solve,plant}
}

// Work props normally have world-space targets. During an interruption
// the hand owns them, including the animated blades of the flower shears.
export function gripProps(root){
  const props=root.children.filter(o=>o.visible&&o.userData.grip)
  if(!props.length)return
  const grips=props.map(prop=>{
    const hand=root.getObjectByName(prop.userData.grip)
    hand.attach(prop)
    return {prop,hand,offset:prop.position.clone(),rotation:prop.quaternion.clone()}
  })
  const direction=new Vector3(),level=new Vector3(),wrist=new Vector3()
  const parent=new Quaternion(),turn=new Quaternion()
  return {
    fit(floor){
      for(const {prop,hand,offset,rotation} of grips){
        // Turn about the grip, never translate the worker to clear a tool.
        prop.position.copy(offset)
        prop.quaternion.copy(rotation)
        hand.getWorldPosition(wrist)
        const reach=prop.userData.reach
        hand.getWorldQuaternion(parent)
        direction.set(1,0,0).applyQuaternion(rotation).applyQuaternion(parent)
        const y=floor(wrist.x+direction.x*reach,wrist.z+direction.z*reach)
        const limit=clamp((y+.066-wrist.y)/reach,-1,.75)
        if(direction.y>=limit)continue
        level.copy(direction).setY(0)
        if(level.lengthSq()<1e-6)level.set(1,0,0)
        level.setLength(Math.sqrt(1-limit*limit)).setY(limit)
        parent.invert()
        turn.setFromUnitVectors(direction.applyQuaternion(parent),level.applyQuaternion(parent))
        prop.quaternion.premultiply(turn)
        prop.position.applyQuaternion(turn)
      }
    },
    release(){for(const {prop} of grips)root.attach(prop)}
  }
}

// Sample the actual rig's idle once, independently of its running mixer.
// Keep transforms outside the IK chains (pelvis, spine twists, etc.) too.
export function standingPose(root,clip){
  const channels=[]
  for(const track of clip.tracks){
    const [name,key]=track.name.split('.')
    const joint=root.getObjectByName(name)
    if(!joint||joint===root||!(key==='position'||key==='quaternion'))continue
    const value=joint[key]
    channels.push({value,start:value.clone(),end:value.clone().fromArray(track.values)})
  }
  function apply(t){
    for(const {value,start,end} of channels){
      if(value.isQuaternion)value.slerpQuaternions(start,end,t)
      else value.lerpVectors(start,end,t)
    }
  }
  apply(1)
  const pose=impactPose(root)
  pose.soles=[2,8].map(i=>pose.bones[i].getWorldQuaternion(new Quaternion()))
  apply(0)
  pose.apply=apply
  return pose
}
