import {MathUtils,Quaternion,Vector3} from 'three'

const {smoothstep,lerp}=MathUtils
const {PI,sin,cos}=Math

// The feet advance on alternating half cycles. Subtracting distance during
// stance cancels controller travel. During swing the foot catches up with a
// cubic ease, with the same velocity on both sides of the contact boundary.
export function stepCycle(){
  const up=new Vector3(0,1,0),sideAxis=new Vector3(),point=new Vector3(),flat=new Quaternion(),pitch=new Quaternion()
  return function place(leg,left,root,forward,direction,amount){
    const {phase,stride,side,back}=direction
    const u=(phase+(left?0:.5))%1
    const running=direction.run>0
    const captureRun=running&&direction.captured
    const t=u>.7?u-1:u
    // Only retime the brief contact of a running stride. The authored
    // airborne pose and knee fold remain intact between footfalls.
    if(running){
      const weight=captureRun
        ?smoothstep(t,-.082,.047)*(1-smoothstep(t,.15,.32))
        :smoothstep(t,-.067,.016)*(1-smoothstep(t,.17,.25))
      amount=direction.run*weight
      if(amount<=0)return
    }
    const swing=smoothstep(u,.53,1)
    const reach=(running?.10-t:.265-u+swing)*stride
    const lateral=running?0:Math.abs(side)
    const advance=running?1:Math.sqrt(Math.max(0,1-side*side))*(1-2*back)
    const scale=direction.scale??1
    const width=lerp(captureRun?.073:running?.105:direction.walkWidth??.105,direction.captured?.198:.235,lateral)*scale
    sideAxis.set(-forward.z,0,forward.x)
    const lift=running?0:sin(PI*Math.max(0,u-.53)/.47)
    // Roll around the heel at touch-down and the forefoot at push-off.
    const roll=running?.105*(1-smoothstep(t,-.015,.046))-(captureRun?.46:.66)*smoothstep(t,.101,.225)
      :(.085*(1-smoothstep(u,0,.095))-.19*smoothstep(u,.39,.53)
      +.275*swing)*advance
    const radius=roll>0?.052:.165
    point.copy(root.position).addScaledVector(forward,advance*reach+(left?.035:-.035)*(direction.captured&&!running?side:lateral))
      .addScaledVector(sideAxis,(left?-width:width)+side*reach)
    // Low ankle pivots need earlier toe clearance during a side step.
    const liftHeight=direction.walkLift??.144
    const height=lerp(liftHeight,Math.max(liftHeight,.119),back)
    const toeLift=lateral*Math.max(0,.035*scale-leg.clearance)*smoothstep(lift,0,.4)
    point.y+=leg.clearance+lerp(height,.103,lateral)*lift*scale+toeLift+radius*Math.abs(sin(roll))
    // Keep the swinging boot clear until it has finished reaching forward.
    if(direction.captured&&!running&&advance>0)point.y+=(direction.stanceWidth ? .009 : .032)*lift*scale*smoothstep(u,.71,.89)
    point.addScaledVector(forward,Math.sign(roll)*radius*(cos(roll)-1))
    // Follow the captured swing between toe-off and heel strike. Preserve
    // the controller's contacts and its side/back steps on all surfaces.
    if(direction.captured&&!running&&advance>0&&!direction.stanceWidth)
      amount*=1-.68*lift*lift*advance*(1-lateral)
    leg.target.lerp(point,amount)
    flat.multiplyQuaternions(root.quaternion,leg.neutral)
    flat.premultiply(pitch.setFromAxisAngle(sideAxis,roll))
    if(direction.captured&&lateral>0){
      const lead=(left?-1:1)*side
      flat.premultiply(pitch.setFromAxisAngle(up,-side*(lead>0?.32:.08)))
    }
    leg.sole.slerp(flat,amount)
  }
}
