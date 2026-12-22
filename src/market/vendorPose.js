import {poseChain} from './castMotionBudget.js'
import * as T from 'three'

// Add a greeting and a reach over the merchandise to the existing idle.
// Rotations are in the actor's axes (+X forward), converted into each
// joint's parent frame. Always restore before advancing the mixer.
export function vendorPose(root){
  const joints=['Spine02','Head','R_Upperarm','R_Forearm'].map(name=>root.getObjectByName(name))
  if(joints.some(j=>!j))return null
  const saved=joints.map(()=>new T.Quaternion())
  const q=new T.Quaternion(),parent=new T.Quaternion(),axis=new T.Vector3()
  const chain=poseChain(root)
  let active=false
  function rotate(index,angle,yaw=false){
    const joint=joints[index]
    chain.beforeTurn(joint,parent)
    axis.set(0,yaw?1:0,yaw?0:1).applyQuaternion(root.quaternion).applyQuaternion(parent.invert())
    joint.quaternion.premultiply(q.setFromAxisAngle(axis,angle))
  }
  return {
    restore(){
      if(active)joints.forEach((j,i)=>j.quaternion.copy(saved[i]))
      active=false
    },
    apply(t,visitor,weight=1){
      joints.forEach((j,i)=>saved[i].copy(j.quaternion))
      active=true
      chain.begin()
      const reach=T.MathUtils.smoothstep(Math.sin(.98*t),-.37,.86)
      const call=T.MathUtils.smoothstep(Math.cos(.98*t+1.05),.07,.96)
      const dx=visitor.x-root.position.x,dz=visitor.z-root.position.z
      const facing=Math.atan2(-dz,dx)-root.rotation.y
      const look=Math.cos(facing)>0?Math.sin(facing)*(1-T.MathUtils.smoothstep(dx*dx+dz*dz,4,30)):0
      rotate(0,-.115*reach)
      rotate(1,-.21*reach+.039*call)
      rotate(1,.41*look+.115*Math.sin(.53*t),true)
      rotate(2,.88*reach+.33*call)
      const follow=T.MathUtils.smoothstep(Math.cos(.98*t+.88),.07,.96)
      rotate(3,.67*reach+1.45*follow)
      if(weight<1)joints.forEach((j,i)=>j.quaternion.slerp(saved[i],1-weight))
    }
  }
}
