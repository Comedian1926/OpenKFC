import {limbJoints} from '../impactPose.js'
import {MathUtils,Quaternion,Vector3} from 'three'

const {clamp}=MathUtils

// Reversible upper-body layer, applied after the walk/idle and work poses.
// The free hand follows the actual rising elbow, including on a slope.
export function socialPose(root){
  const bone=name=>root.getObjectByName(name)
  const head=bone('Head')??bone('head')??bone('headx_00')
  const spine=bone('Spine01')??bone('spine1')??bone('spine_02x_015')??head?.parent
  const [left,right]=limbJoints(root)
  const arms=[left.slice(3),right.slice(3)]
  const breadth=root.userData.buildWidth??1
  const joints=[head,spine,...arms.flat()].filter(Boolean)
  const saved=joints.map(()=>new Quaternion())
  const axis=new Vector3(),inv=new Quaternion(),q=new Quaternion()
  const shoulder=new Vector3(),elbow=new Vector3(),hand=new Vector3(),goal=new Vector3()
  const ray=new Vector3(),bend=new Vector3(),from=new Vector3(),to=new Vector3()
  let active=false,supported,contact
  function rotate(j,x,y,z,angle){
    if(!j||!angle)return
    j.parent.getWorldQuaternion(inv).invert()
    axis.set(x,y,z).applyQuaternion(root.quaternion).applyQuaternion(inv)
    j.quaternion.premultiply(q.setFromAxisAngle(axis,angle))
  }
  function aim(j,base,end,target,w){
    j.parent.getWorldQuaternion(inv).invert()
    from.subVectors(end,base).normalize().applyQuaternion(inv)
    to.subVectors(target,base).normalize().applyQuaternion(inv)
    q.setFromUnitVectors(from,to)
    j.quaternion.slerp(q.multiply(j.quaternion),w)
  }
  function reach(index,fall,w){
    const [upper,lower,wrist]=arms[index]
    if(!wrist||!w)return
    upper.getWorldPosition(shoulder)
    lower.getWorldPosition(elbow)
    wrist.getWorldPosition(hand)
    // Choose the near arm once. Switching elbows during the rise would
    // make the wrist jump across the other person's chest.
    if(supported!==fall.elbows){
      supported=fall.elbows
      const left=supported[0].getWorldPosition(goal).distanceToSquared(shoulder)
      const right=supported[1].getWorldPosition(goal).distanceToSquared(shoulder)
      contact=supported[Number(right<left)]
    }
    contact.getWorldPosition(goal)
    const a=shoulder.distanceTo(elbow),b=elbow.distanceTo(hand)
    ray.subVectors(goal,shoulder)
    const d=clamp(ray.length(),Math.abs(a-b)+.01,a+b-.005)
    ray.normalize()
    const along=(d*d+a*a-b*b)/(2*d)
    bend.set(-.2,-1,(index?.65:-.65)*breadth).applyQuaternion(root.quaternion)
    bend.addScaledVector(ray,-bend.dot(ray)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along)))
      .addScaledVector(ray,along).add(shoulder)
    aim(upper,shoulder,elbow,bend,w)
    lower.getWorldPosition(elbow)
    wrist.getWorldPosition(hand)
    aim(lower,elbow,hand,goal,w)
  }
  function indicate(index,target,w){
    const [upper,lower,wrist]=arms[index]
    if(!wrist||!lower||!upper)return
    upper.getWorldPosition(shoulder)
    lower.getWorldPosition(elbow)
    // Aim across the counter at shelf height with a soft bend in the elbow.
    goal.copy(target).y+=1.04
    bend.copy(goal)
    bend.y-=shoulder.distanceTo(goal)*.18
    aim(upper,shoulder,elbow,bend,w)
    lower.getWorldPosition(elbow)
    wrist.getWorldPosition(hand)
    aim(lower,elbow,hand,goal,w)
  }
  return {
    restore(){
      if(active)joints.forEach((j,i)=>j.quaternion.copy(saved[i]))
      active=false
    },
    apply({yaw,pitch,alarm,gesture,help,fall,handSide,listen=0,look=0,point,target,arm}){
      joints.forEach((j,i)=>saved[i].copy(j.quaternion))
      active=true
      rotate(spine,0,1,0,yaw*.34)
      rotate(head,0,1,0,yaw*.66)
      const reachDown=help*(1-MathUtils.smoothstep(fall?.recovery??0,.36,.8))
      rotate(spine,0,0,1,.23*alarm-.47*help-.31*reachDown-.065*listen)
      rotate(head,1,0,0,.085*listen+.065*look)
      rotate(head,0,0,1,pitch+.25*help-.12*alarm)
      for(const [i,[upper,lower]] of arms.entries()){
        const wave=i?gesture:0
        rotate(upper,1,0,0,(i?-1:1)*(.44*alarm+.12*wave+.07*look)*breadth)
        rotate(upper,0,0,1,.63*alarm+.28*wave)
        rotate(lower,0,0,1,.84*alarm+.82*wave)
      }
      if(help)reach(handSide,fall,help)
      if(point)indicate(arm,target,point)
    }
  }
}
