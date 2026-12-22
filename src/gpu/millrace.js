// Local rim coordinates and release angle match capital/millrace.js.
// Keep the polar projection inside the small wetted area below each lift.
import {Fn,If,uniform,vec2,vec3,float,sin,cos,smoothstep,reflect,atan,asin,mix} from 'three/tsl'

export function millFrame(p,eye,clock,wheel){
  const centre=uniform(wheel.centre),axis=uniform(wheel.axis)
  const count=uniform(wheel.paddles),angle=axis.z.add(clock.mul(axis.w))
  const delta=p.xz.sub(centre.xy),across=vec2(axis.y.negate(),axis.x)
  const local=vec2(delta.dot(axis.xy),delta.dot(across))
  const blend=smoothstep(26,69,eye.length()).oneMinus()
  const radius=centre.z,axle=centre.w,dist2=delta.dot(delta)
  const wash=Fn(()=>{
    const result=vec3(0).toVar()
    If(blend.greaterThan(0).and(dist2.lessThan(100)),()=>{
      const reach=radius.mul(radius).sub(axle.mul(axle)).max(.001).sqrt()
      const tail=local.sub(vec2(reach,0)),arc=tail.mul(vec2(.72,1.37))
      const ring=arc.length()
      const gain=smoothstep(.17,4.31,ring).oneMinus().mul(smoothstep(-.89,.04,tail.x),blend)
      const pulse=ring.mul(12).sub(angle.sub(asin(reach.div(radius))).mul(count))
      const slope=arc.div(ring.max(.024)).mul(sin(pulse),gain,.051)
      const foam=gain.mul(smoothstep(.28,1.86,ring).oneMinus(),cos(pulse).mul(.31).add(.65))
      result.assign(vec3(axis.xy.mul(slope.x).add(across.mul(slope.y)),foam))
    })
    return result
  })()
  const shadow=(n,wet,rim,depth)=>Fn(()=>{
    const result=float(0).toVar()
    If(blend.greaterThan(0).and(dist2.lessThan(81)),()=>{
      const ray=reflect(eye.normalize().negate(),n)
      const side=eye.xz.add(delta).dot(across).greaterThanEqual(0).select(1,-1)
      const rz=ray.xz.dot(across)
      const hit=side.mul(.376).sub(local.y).mul(rz.greaterThanEqual(0).select(1,-1)).div(rz.abs().max(.001))
      If(hit.greaterThan(0).and(hit.lessThan(28)).and(ray.y.greaterThan(0)),()=>{
        const polar=vec2(local.x.add(ray.xz.dot(axis.xy).mul(hit)),ray.y.mul(hit).sub(axle))
        const r=polar.length(),aa=hit.mul(.008).add(.026).add(wet.mul(.045))
        const a=atan(polar.y,polar.x.add(.00001)).sub(angle)
        const spoke=sin(a.mul(count,.5)).abs().mul(2,r).div(count)
        const tie=r.sub(radius.sub(.32)).abs().sub(.065)
        const bar=spoke.sub(mix(.045,.105,smoothstep(radius.sub(.46),radius.sub(.22),r)))
        const gap=tie.min(r.sub(.285)).min(bar)
        const timber=smoothstep(aa.negate(),aa,gap).oneMinus()
          .mul(smoothstep(radius.sub(aa),radius.add(aa),r).oneMinus())
        result.assign(timber.mul(blend,depth,smoothstep(.033,.22,rz.abs()),rim.mul(.32).add(.44)))
      })
    })
    return result
  })()
  return {wash,shadow}
}
