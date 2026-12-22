import {rtt,Fn,If,Loop,Break,vec2,vec3,vec4,float,uniform,uv,texture,mix,smoothstep,reflect,
  getViewPosition,getNormalFromDepth,getScreenPosition} from 'three/tsl'

// Linear HDR scene colour before the grade. Reconstruct geometry from the
// primary depth only. Off-screen hits keep the baked light and sky reflection.
export function transport(view,camera,low,climate,air,sun,weatherMap){
  const color=view.getTextureNode('output'),depth=view.getTextureNode('depth')
  const inverse=uniform(camera.projectionMatrixInverse),projection=uniform(camera.projectionMatrix)
  const world=uniform(camera.matrixWorld)
  // Depth has a single level. The implicit sampler also extracts the scalar on GLSL.
  const at=st=>getViewPosition(st,depth.sample(st).r,inverse)
  const lighting=Fn(()=>{
    const st=uv(),origin=at(st).toVar()
    const result=color.rgb.toVar()
    const n=vec3(0).toVar()
    const d=origin.length()
    If(d.lessThan(48),()=>{
      // The bounce ends at 48 m and paving reflections end at 34 m.
      // Farther pixels need only their depth, not nine normal taps.
      n.assign(getNormalFromDepth(st,depth.value,inverse))
      // A short-range diffuse bounce. A sample must lie above the receiver
      // and lie within a few metres to avoid bleeding distant facades.
      const bounce=vec3(0).toVar()
      const count=low?6:12
      for(let i=0;i<count;i++){
        const angle=i*2.39996,r=.28+2.4*((i+.5)/count)**2
        const offset=vec2(Math.cos(angle)*r,Math.sin(angle)*r)
        const query=st.add(offset.mul(vec2(projection.element(0).x,projection.element(1).y)).div(origin.z.abs().max(1.3).mul(2))).clamp(.001,.999)
        const delta=at(query).sub(origin)
        const dist=delta.length().max(.001)
        const weight=delta.dot(n).div(dist).clamp().mul(smoothstep(.04,.18,dist)).mul(smoothstep(1,4,dist).oneMinus())
        bounce.addAssign(color.sample(query).level(0).rgb.min(2).mul(weight))
      }
      result.addAssign(bounce.mul(color.rgb.min(.8).add(.08)).mul(.84/count).mul(smoothstep(25,48,d).oneMinus()))
    })
    const up=world.mul(vec4(n,0)).y
    const eye=origin.normalize()
    const grazing=n.dot(eye.negate()).clamp().oneMinus()
    const ray=world.mul(vec4(origin,0)).xyz.toVar()
    const height=ray.y.add(world.element(3).y)
    // Match the dominant world-space wet patches on the paving. Dry stone
    // and upright walls should not acquire reflections when a camera turns.
    const ground=ray.xz.add(world.element(3).xz)
    const wet=texture(weatherMap,ground.mul(.094)).r.mul(.71).add(texture(weatherMap,ground.mul(.84)).r.mul(.29))
    const film=smoothstep(.43,.75,wet.add(climate.x.mul(.36))).mul(smoothstep(0,.38,climate.x))
    const amount=climate.x.mul(.22).add(.45).mul(film).mul(grazing.pow(2)).mul(smoothstep(.87,.99,up))
      .mul(smoothstep(.35,1.15,height.abs()).oneMinus()).mul(climate.y.oneMinus())
    If(amount.greaterThan(.012).and(d.lessThan(34)),()=>{
      const dir=reflect(eye,n)
      const steps=low?12:24
      Loop(steps,({i})=>{
        const t=float(i).add(1).div(steps)
        const sample=origin.add(dir.mul(t.mul(t).mul(19).add(.16))).add(n.mul(.045))
        const coord=getScreenPosition(sample,projection)
        const border=coord.min(coord.oneMinus())
        const edge=border.x.min(border.y)
        If(edge.lessThan(.002).or(sample.z.greaterThan(-.1)),()=>{Break()})
        const gap=at(coord).z.sub(sample.z)
        If(gap.greaterThan(.025).and(gap.lessThan(t.mul(20/steps).add(.24))),()=>{
          const fade=smoothstep(.002,.11,edge).mul(smoothstep(.65,1,t).oneMinus())
          result.assign(mix(result,color.sample(coord).level(0).rgb.min(4),amount.mul(fade)))
          Break()
        })
      })
    })
    // Only store the signed lighting correction and its hit depth.
    // Reconstruct the original material, texture and fog at full resolution.
    return vec4(result.sub(color.rgb),d.min(4096))
  })
  const indirect=rtt(lighting())
  const origin=at(uv())
  const d=origin.length()
  const mismatch=indirect.a.sub(d).abs().div(d.max(1))
  const confidence=smoothstep(.012,.09,mismatch).oneMinus()
  const ray=world.mul(vec4(origin,0)).xyz
  return {color:air.mist(color.rgb.add(indirect.rgb.mul(confidence)).max(0),ray,sun),indirect}
}
