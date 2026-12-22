import {MathUtils,Quaternion,Vector3} from 'three'
import {limbJoints} from '../impactPose.js'
import {sampleMotion} from './pose.js'
import {motions} from './library.js'

// Retarget directions in the actor's +X forward frame. The native walk
// still owns the pelvis, legs and bone lengths. Leave head tracking to IK.
export function upperBody(root){
  const [left,right]=limbJoints(root)
  const bones=left.concat(right)
  const spine=root.getObjectByName('Spine01')??root.getObjectByName('spine1')
  if(!spine||![3,4,5,9,10,11].every(i=>bones[i]))return null
  const joints=[-1,3,4,9,10].map(i=>({i,bone:i<0?spine:bones[i],base:new Quaternion(),offset:new Quaternion()}))
  const from=new Vector3(),to=new Vector3(),delta=new Vector3()
  const rotation=new Quaternion(),parent=new Quaternion(),target=new Quaternion(),identity=new Quaternion()
  let samples,active=false
  function restore(){
    if(active)for(const j of joints)j.bone.quaternion.copy(j.base)
    active=false
  }
  function clear(){
    restore()
    for(const j of joints)j.offset.identity()
  }
  function apply(name,time,weight,dt){
    if(name){
      const motion=motions[name]
      const u=Math.max(0,time)/motion.duration
      const phase=motion.loop?u%1:Math.min(1,u)
      samples=sampleMotion(name,phase,samples)
      root.getWorldQuaternion(rotation)
    }
    const mix=1-Math.exp(-dt*(name?16:22))
    for(const {i,bone,base,offset} of joints){
      base.copy(bone.quaternion)
      if(!name)target.identity()
      else{
        bone.parent.getWorldQuaternion(parent).invert()
        if(i<0){
          delta.lerpVectors(samples[0],samples[6],.5).sub(samples[12])
          const bend=MathUtils.clamp(Math.atan2(-delta.z,-delta.y)-.15,-.12,.42)
          to.set(0,0,1).applyQuaternion(rotation).applyQuaternion(parent)
          target.setFromAxisAngle(to,-bend)
        }else{
          bone.getWorldPosition(from)
          bones[i+1].getWorldPosition(to)
          from.subVectors(to,from).normalize().applyQuaternion(parent)
          delta.subVectors(samples[i+1],samples[i])
          to.set(delta.z,delta.y,-delta.x).normalize().applyQuaternion(rotation).applyQuaternion(parent)
          target.setFromUnitVectors(from,to)
        }
        target.slerp(identity,1-MathUtils.clamp(weight,0,1))
      }
      // Smooth the correction rather than the whole pose. The first
      // frame after an interruption still follows the live base clip.
      const angle=offset.angleTo(target)
      if(angle>0)offset.slerp(target,Math.min(mix,dt*5.8/angle))
      if(offset.w*offset.w>1-1e-7)offset.identity()
      else{
        bone.quaternion.premultiply(offset)
        active=true
      }
    }
    return active
  }
  return {restore,clear,apply}
}
