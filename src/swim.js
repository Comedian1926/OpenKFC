import {MathUtils,Quaternion,Vector3} from 'three'

// Both rigs face +X. Work in that frame so their different rest rotations
// and shoulder widths survive the stroke.
export function swimPose(root){
  const bone=name=>root.getObjectByName(name)
  const head=bone('Head'),neck=bone('NeckTwist01')
  const layers=[]
  for(const side of [-1,1]){
    const prefix=side<0?'L_':'R_'
    for(const [joint,end] of [['Upperarm','Forearm'],['Forearm','Hand'],['Thigh','Calf'],['Calf','Foot']]){
      layers.push({joint:bone(prefix+joint),end:bone(prefix+end),side,base:new Quaternion()})
    }
  }
  const neckBase=new Quaternion(),axis=new Vector3()
  const q=new Quaternion(),parent=new Quaternion(),yaw=new Quaternion()
  const a=new Vector3(),b=new Vector3(),target=new Vector3()
  let active=false
  function restore(){
    if(!active)return
    for(const l of layers)l.joint.quaternion.copy(l.base)
    neck.quaternion.copy(neckBase)
    active=false
  }
  function apply({immersion:w,stroke,swimSpeed},nativeWeight=0){
    if(!w)return
    active=true
    const moving=MathUtils.smoothstep(swimSpeed,0,.55)
    const phase=stroke*Math.PI*2,sweep=Math.cos(phase),pull=Math.sin(phase)
    // Leave the waterline constraint in place as the native stroke takes over.
    const procedural=w*(1-nativeWeight)
    const tilt=procedural*(.18+moving*(.86+.07*pull))
    yaw.copy(root.quaternion)
    root.rotateZ(-tilt)
    // Lift the chin as the trunk leans forward.
    neckBase.copy(neck.quaternion)
    neck.parent.getWorldQuaternion(parent).invert()
    axis.set(0,0,1).applyQuaternion(yaw).applyQuaternion(parent)
    neck.quaternion.premultiply(q.setFromAxisAngle(axis,tilt*.82))
    // Pin the head near the surface while the hips and feet trail behind.
    head.getWorldPosition(a).sub(root.position)
    root.position.y+=w*(.112+.034*pull-a.y)
    root.position.x-=w*a.x
    root.position.z-=w*a.z
    for(const {joint,end,side,base} of layers){
      base.copy(joint.quaternion)
      if(procedural<.0001)continue
      const kick=Math.sin(phase*2+side*Math.PI/2)
      if(joint.name.endsWith('Upperarm')){
        target.set(.12+moving*(.24+.68*sweep),-.18+.18*moving+.13*pull,side*(.74-.54*moving*sweep))
      }else if(joint.name.endsWith('Forearm')){
        target.set(.64+.31*sweep,-.1+.21*pull,side*(.48*pull-.27+.16*sweep))
      }else if(joint.name.endsWith('Thigh')){
        target.set(.25*kick-.9*moving,-.9+.5*moving,side*.16)
      }else{
        target.set(-.58-.4*moving,-.64+.47*moving+.27*kick,side*.08)
      }
      joint.getWorldPosition(a)
      end.getWorldPosition(b).sub(a).normalize()
      joint.parent.getWorldQuaternion(parent).invert()
      b.applyQuaternion(parent)
      target.normalize().applyQuaternion(yaw).applyQuaternion(parent)
      q.setFromUnitVectors(b,target).multiply(base)
      joint.quaternion.slerp(q,procedural)
    }
  }
  return {restore,apply}
}
