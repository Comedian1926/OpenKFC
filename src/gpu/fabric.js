import {attribute,modelWorldMatrix,modelWorldMatrixInverse,positionLocal,texture,vec2,vec3,vec4,sin} from 'three/tsl'
import {canopyWind,fabricBounds} from './submissions.js'

// Sample the same periodic Verlet strip in the eye, water and shadow passes.
// Vertex bindings are local to a banner, wind phase is anchored in the street.
// A negative length denotes a rigid pendulum, never a piece of loose fabric.
export function fabricPosition(map,clock,climate){
  const bind=attribute('windBind','vec4'),f=bind.x.clamp(0,1.65)
  const point=modelWorldMatrix.mul(vec4(positionLocal,1)).xyz
  const flow=vec2(-1,-.42).normalize()
  const uv=vec2(point.xz.dot(flow).mul(.067).add(point.y.mul(.012)),f.min(1).mul(12).add(.5).div(13))
  const field=texture(map,uv).level(0)
  const wave=sin(point.xz.dot(vec2(5.1,-4.3)).add(clock.mul(5.3)).sub(f.mul(4.8)))
  const strength=climate.x.mul(.72).add(climate.y.mul(.21)).sub(climate.z.mul(.28)).add(1)
  const flutter=wave.mul(f).mul(f)
  const drift=flow.mul(field.x).add(vec2(flow.y.negate(),flow.x).mul(flutter.mul(.037).mul(strength)))
  const reach=bind.y.clamp(0,2.45).mul(.78).mul(f.sub(1).max(0).mul(.42).add(1))
  const delta=vec3(drift.x,field.y.add(flutter.mul(.009)),drift.y).mul(reach)
  const local=modelWorldMatrixInverse.mul(vec4(delta,0)).xyz
  const node=canopyWind(positionLocal.add(f.greaterThan(0).select(local,vec3(0))))
  // Bilinear filtering cannot exceed the current strip extrema. The wave
  // and lift use the same squared weight, with 2 mm for half-float packing.
  fabricBounds.set(node,()=>{
    const {x,y,z}=climate.value
    const strength=Math.abs(1+.72*x+.21*y-.28*z)
    return 2.45*.78*(1+.42*.65)*((map.userData.stripReach??0)+1.65**2*Math.max(.009,.037*strength)+.002)
  })
  return node
}
