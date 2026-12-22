import {Vector4} from 'three'
import {Fn,If,Loop,uniform,uniformArray,vec3,smoothstep,sin,cos} from 'three/tsl'
import {lifetime} from '../swimWake.js'

// Only shade the patch around recent contacts. XY bends the reflection,
// Z catches light on the leading crest and the short burst at impact.
export function swimWaves(trail,p,clock,updates){
  const marks=uniformArray(trail.marks,'vec4'),bounds=uniform(new Vector4())
  updates.push(()=>{
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(const mark of trail.marks){
      if(!mark.w||clock.value-mark.z>=lifetime)continue
      left=Math.min(left,mark.x);right=Math.max(right,mark.x)
      top=Math.min(top,mark.y);bottom=Math.max(bottom,mark.y)
    }
    if(left>right)bounds.value.set(0,0,-1,-1)
    else bounds.value.set((left+right)/2,(top+bottom)/2,(right-left)/2+2.5,(bottom-top)/2+2.5)
  })
  return Fn(()=>{
    const wave=vec3(0).toVar()
    const edge=p.sub(bounds.xy).abs().sub(bounds.zw)
    If(edge.x.max(edge.y).lessThan(0),()=>{
      Loop(trail.marks.length,({i})=>{
        const mark=marks.element(i)
        const age=clock.sub(mark.z)
        const delta=p.sub(mark.xy)
        If(age.lessThan(lifetime).and(delta.dot(delta).lessThan(6.25)),()=>{
          const r=delta.length()
          const front=r.sub(age.mul(1.38).add(.09))
          const phase=front.mul(32)
          const fade=smoothstep(0,lifetime,age).oneMinus().mul(mark.w)
          const envelope=smoothstep(.025,.24,front.abs()).oneMinus().mul(fade)
          const slope=delta.div(r.max(.035)).mul(sin(phase)).mul(envelope).mul(.14)
          const burst=smoothstep(0,.21,age).oneMinus().mul(smoothstep(0,.32,r).oneMinus()).mul(fade)
          wave.addAssign(vec3(slope,cos(phase).max(0).mul(envelope).mul(.42).add(burst)))
        })
      })
    })
    return wave
  })()
}
