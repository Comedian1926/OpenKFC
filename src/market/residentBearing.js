import {MathUtils,Quaternion,Vector3} from 'three'

// Applied over the sampled clip, below the work and conversation layers.
// Only the spine and head move. Foot planting and lane travel stay independent.
export function residentBearing(root){
  const {age,width}=root.userData.appearance
  const elder=age==='elder',child=age==='child'
  const spine=root.getObjectByName('Spine01'),head=root.getObjectByName('Head')
  if(!spine||!head)return
  const back=new Quaternion(),gaze=new Quaternion()
  const axis=new Vector3(),turn=new Quaternion(),inv=new Quaternion()
  let active=false
  function restore(){
    if(!active)return
    spine.quaternion.copy(back)
    head.quaternion.copy(gaze)
    active=false
  }
  function rotate(joint,y,z,angle){
    if(!angle)return
    joint.parent.getWorldQuaternion(inv).invert()
    axis.set(0,y,z).applyQuaternion(root.quaternion).applyQuaternion(inv)
    joint.quaternion.premultiply(turn.setFromAxisAngle(axis,angle))
  }
  function apply(actor,time,distance2,weight,now=time){
    restore()
    if(!weight||actor.duty||actor.task||actor.danger||actor.rejoin||actor.pushSteps)return
    const near=1-MathUtils.smoothstep(distance2,64,144)
    const lean=elder?-.112:child?.026:width>1.12?.034:0
    if(!lean&&(!near||actor.vendor||root.userData.citizen?.court))return
    back.copy(spine.quaternion)
    gaze.copy(head.quaternion)
    active=true
    rotate(spine,0,1,weight*lean)
    let pitch=-.72*lean,yaw=0
    if(near&&!actor.vendor&&!root.userData.citizen?.court){
      // Short, intermittent glances. Look up only when the accompanying
      // adult is nearby and in front, including on either turn of a lane.
      const t=time+actor.offset
      const look=near*MathUtils.smoothstep(Math.sin(t*.84),.38,.95)
      const adult=actor.parent?.root
      if(child&&adult?.visible){
        const dx=adult.position.x-root.position.x,dz=adult.position.z-root.position.z
        const a=Math.atan2(-dz,dx)-root.rotation.y
        const focus=look*MathUtils.smoothstep(Math.cos(a),0,.65)*(1-MathUtils.smoothstep(dx*dx+dz*dz,2,6))
        yaw=.48*Math.sin(a)*focus
        pitch+=.22*focus
      }else if(!child)yaw=(elder?.13:.21)*look*Math.sin(t*.4)
      const animal=actor.animalLook
      if(animal&&now<animal.end){
        const dx=animal.x-root.position.x,dz=animal.z-root.position.z
        const angle=Math.atan2(-dz,dx)-root.rotation.y
        const blend=near*MathUtils.smoothstep(now-animal.start,0,.22)*
          MathUtils.smoothstep(animal.end-now,0,.33)*MathUtils.smoothstep(Math.cos(angle),-.25,.35)
        yaw=MathUtils.lerp(yaw,.84*Math.sin(angle),blend)
        pitch=MathUtils.lerp(pitch,child?-.38:-.47,blend)
      }
    }
    rotate(head,0,1,weight*pitch)
    rotate(head,1,0,weight*yaw)
  }
  return {apply,restore}
}
