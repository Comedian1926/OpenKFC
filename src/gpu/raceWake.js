import {Fn,If,uniform,vec2,vec3,smoothstep,cos} from 'three/tsl'

// The two races share the existing planar reflection. Stern ripples are
// local to the western pool, so they cannot disturb the adjacent canal.
export function raceWake(p,clock,tracks){
  const frames=tracks.map(t=>uniform(t))
  return Fn(()=>{
    const result=vec3(0).toVar()
    const q=p.sub(vec2(-4175,-30)).abs()
    If(q.x.lessThan(104).and(q.y.lessThan(23)),()=>{
      for(const frame of frames){
        const d=p.sub(frame.xy),heading=frame.zw,side=vec2(heading.y.negate(),heading.x)
        const x=d.dot(heading),z=d.dot(side)
        const behind=smoothstep(-21,-7,x).mul(smoothstep(4.3,7.45,x).oneMinus())
        const ridge=z.abs().sub(x.mul(-.196).add(2.04))
        const edge=smoothstep(.12,1.26,ridge.abs()).oneMinus().mul(behind)
        const draw=cos(ridge.mul(10).add(clock.mul(3.61))).mul(edge)
        const trail=smoothstep(-19,-8,x).mul(smoothstep(-6,-2,x).oneMinus())
          .mul(smoothstep(.31,1.7,z.abs()).oneMinus())
        result.addAssign(vec3(side.mul(z.sign()).mul(draw).mul(.029),
          edge.mul(draw.add(1.4)).mul(.096).add(trail.mul(.16))))
      }
    })
    return result
  })()
}

// The closest two moving vessels occupy fixed uniform slots. Their
// heading length carries throttle so night mooring leaves no ghost wake.
export const transitSlope=.032
export function transitWake(p,clock,tracks){
  const frames=tracks.map(t=>uniform(t))
  return Fn(()=>{
    const result=vec3(0).toVar()
    for(const f of frames){
      const q=p.sub(f.xy),speed=f.zw.length()
      If(speed.greaterThan(.003).and(q.dot(q).lessThan(484)),()=>{
        const heading=f.zw.div(speed),side=vec2(heading.y.negate(),heading.x)
        const x=q.dot(heading),z=q.dot(side)
        const crest=z.abs().sub(x.mul(-.192).add(1.69))
        const crestMask=smoothstep(.08,1.08,crest.abs()).oneMinus()
        const envelope=smoothstep(-21,-6,x).mul(smoothstep(3.1,5.42,x).oneMinus()).mul(speed)
        const wave=cos(crest.mul(12).add(clock.mul(3.86)))
        const line=wave.mul(crestMask).mul(envelope)
        const froth=smoothstep(.1,1.33,z.abs()).oneMinus().mul(smoothstep(-5,-3,x).oneMinus())
        result.addAssign(vec3(side.mul(z.sign()).mul(line).mul(transitSlope),
          wave.add(1.7).mul(crestMask).mul(.087).add(froth.mul(.133)).mul(envelope)))
      })
    }
    return result
  })()
}
