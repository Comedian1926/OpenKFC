import {MathUtils,Vector3} from 'three'
import {motions} from './library.js'

// Positions in the source's left/up/forward frame. Retarget directions,
// never copy local bone rotations or translate the character a second time.
export function sampleMotion(name,phase,out){
  const {frames}=motions[name]
  const t=MathUtils.clamp(phase,0,1)*(frames.length-1)
  const a=frames[Math.floor(t)],b=frames[Math.ceil(t)],mix=t-Math.floor(t)
  out??=Array.from({length:13},()=>new Vector3())
  for(let i=0;i<13;i++){
    const j=i*3
    out[i].set(a[j]+mix*(b[j]-a[j]),a[j+1]+mix*(b[j+1]-a[j+1]),
      a[j+2]+mix*(b[j+2]-a[j+2])).multiplyScalar(.001)
  }
  return out
}

export function armMotion(pose,points,amount){
  if(amount<=0)return
  const {bones,local,aim,lateral,forward}=pose
  const delta=new Vector3(),dir=new Vector3()
  for(const i of [3,4,9,10]){
    delta.subVectors(points[i+1],points[i])
    dir.copy(lateral).multiplyScalar(delta.x).addScaledVector(forward,delta.z)
    dir.y=delta.y
    const prior=bones[i].quaternion.clone()
    bones[i].quaternion.copy(local[i])
    aim(i,dir,2.25)
    bones[i].quaternion.slerp(prior,1-amount)
  }
}
