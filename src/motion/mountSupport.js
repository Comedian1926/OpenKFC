import {MathUtils,Quaternion,Vector3} from 'three'

const {clamp,smoothstep}=MathUtils

// Finish the authored mounting arc against targets in the moving horse's
// frame. The rider layer restores the same joints before the next frame.
export function mountSupport(root){
  const chain=(prefix,names)=>names.map(n=>root.getObjectByName(prefix+n))
  const limbs=['L_','R_'].map(prefix=>({
    arm:chain(prefix,['Upperarm','Forearm','Hand']),
    leg:chain(prefix,['Thigh','Calf','Foot'])
  }))
  const a=new Vector3(),b=a.clone(),c=a.clone(),goal=a.clone(),pole=a.clone()
  const ray=a.clone(),from=a.clone(),to=a.clone(),knee=a.clone()
  const before=new Quaternion(),after=new Quaternion(),inv=new Quaternion(),turn=new Quaternion(),sole=new Quaternion()
  function aim(joint,origin,end,target){
    joint.parent.getWorldQuaternion(inv).invert()
    from.subVectors(end,origin).normalize().applyQuaternion(inv)
    to.subVectors(target,origin).normalize().applyQuaternion(inv)
    joint.quaternion.premultiply(turn.setFromUnitVectors(from,to))
  }
  function solve([upper,lower,tip],weight,foot){
    if(weight<=0)return
    upper.getWorldPosition(a)
    lower.getWorldPosition(b)
    tip.getWorldPosition(c)
    if(foot)tip.getWorldQuaternion(sole)
    before.copy(upper.quaternion)
    after.copy(lower.quaternion)
    goal.lerp(c,1-weight)
    const u=a.distanceTo(b),v=b.distanceTo(c)
    ray.subVectors(goal,a)
    const d=clamp(ray.length(),Math.abs(u-v)+.02,u+v-.004)
    ray.normalize()
    const along=(u*u-v*v+d*d)/(2*d)
    pole.addScaledVector(ray,-pole.dot(ray)).normalize()
    knee.copy(a).addScaledVector(ray,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)))
    aim(upper,a,b,knee)
    lower.getWorldPosition(b)
    tip.getWorldPosition(c)
    aim(lower,b,c,goal)
    const fade=1-smoothstep(weight,0,.58)
    upper.quaternion.slerp(before,fade)
    lower.quaternion.slerp(after,fade)
    if(foot)tip.quaternion.copy(tip.parent.getWorldQuaternion(inv).invert()).multiply(sole)
  }
  return (horse,t,side,floor)=>{
    const near=side>0?0:1
    const reach=smoothstep(t,.035,.23)*(1-smoothstep(t,.5,.76))
    for(const [i,{leg,arm}] of limbs.entries()){
      const support=i===near
      // Brace on the front and rear edges of the pad, then release to the reins.
      goal.set(support?.275:-.18,1.56,-side*.235).applyQuaternion(horse.quaternion).add(horse.position)
      pole.set(support?.52:-.52,-1,-side*.7).applyQuaternion(horse.quaternion)
      solve(arm,reach,false)
      if(support){
        goal.set(.135,.971,-side*.406).applyQuaternion(horse.quaternion).add(horse.position)
        pole.set(1,.28,-side*.46).applyQuaternion(horse.quaternion)
        solve(leg,smoothstep(t,.085,.34)*(1-smoothstep(t,.65,.91)),true)
      }
      if(t<.4){
        leg[2].getWorldPosition(goal)
        const ground=floor(goal.x,goal.z,horse.position.y,.04,.4)
        if(Math.abs(ground-horse.position.y)>.32||goal.y>=ground+.052)continue
        goal.y=ground+.052
        pole.set(.68,0,-side*.65).applyQuaternion(horse.quaternion)
        solve(leg,smoothstep(t,0,.065),true)
      }
    }
  }
}
