import {MathUtils,Quaternion,Vector3} from 'three'

const {smoothstep,lerp}=MathUtils
const {PI,sin,cos}=Math

// The feet advance on alternating half cycles. Subtracting distance during
// stance cancels controller travel. During swing the foot catches up with a
// cubic ease, with the same velocity on both sides of the contact boundary.
export function stepCycle(){
  const sideAxis=new Vector3(),point=new Vector3(),flat=new Quaternion(),pitch=new Quaternion()
  return function place(leg,left,root,forward,direction,amount){
    const {phase,stride,side,back}=direction
    const u=(phase+(left?0:.5))%1
    const running=direction.run>0
    const t=u>.7?u-1:u
    // Only retime the brief contact of a running stride. The authored
    // airborne pose and knee fold remain intact between footfalls.
    if(running){
      amount=direction.run*smoothstep(t,-.067,.016)*(1-smoothstep(t,.17,.25))
      if(amount<=0)return
    }
    const swing=smoothstep(u,.53,1)
    const reach=(running?.10-t:.265-u+swing)*stride
    const lateral=running?0:Math.abs(side)
    const advance=running?1:Math.sqrt(Math.max(0,1-side*side))*(1-2*back)
    const scale=direction.scale??1
    const width=lerp(.105,.235,lateral)*scale
    sideAxis.set(-forward.z,0,forward.x)
    const lift=running?0:sin(PI*Math.max(0,u-.53)/.47)
    // Roll around the heel at touch-down and the forefoot at push-off.
    const roll=running?.105*(1-smoothstep(t,-.015,.046))-.66*smoothstep(t,.101,.225)
      :(.085*(1-smoothstep(u,0,.095))-.19*smoothstep(u,.39,.53)
      +.275*swing)*advance
    const radius=roll>0?.052:.165
    point.copy(root.position).addScaledVector(forward,advance*reach+(left?.035:-.035)*lateral)
      .addScaledVector(sideAxis,(left?-width:width)+side*reach)
    // Low ankle pivots need earlier toe clearance during a side step.
    const toeLift=lateral*Math.max(0,.035*scale-leg.clearance)*smoothstep(lift,0,.4)
    point.y+=leg.clearance+lerp(.144,.103,lateral)*lift*scale+toeLift+radius*Math.abs(sin(roll))
    point.addScaledVector(forward,Math.sign(roll)*radius*(cos(roll)-1))
    leg.target.lerp(point,amount)
    flat.multiplyQuaternions(root.quaternion,leg.neutral)
    flat.premultiply(pitch.setFromAxisAngle(sideAxis,roll))
    leg.sole.slerp(flat,amount)
  }
}
