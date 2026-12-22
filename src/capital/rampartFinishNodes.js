import {attribute,materialColor,normalGeometry,positionGeometry,positionWorld,
  mix,smoothstep,step,texture,varying,vec2,vec3,vec4} from 'three/tsl'
import {levels,rampartFrame,rampartPigment} from './rampartFinish.js'

let pigment
function coordinates(ring){
  const {center,east,south}=rampartFrame(ring)
  const delta=positionWorld.xz.sub(vec2(...center))
  return vec2(delta.dot(vec2(...east)),delta.dot(vec2(...south)))
}

// In gpu/city.js call immediately after masonry(source,m,...). Both the
// WebGL2 and native WebGPU paths convert this same opaque wall material.
export function rampartFinish(source,m){
  if(source.name!=='城垣·残垛与条石'||source.userData.courtFinish||!m.vertexColors)return
  pigment??=rampartPigment()
  const inner=coordinates(1)
  // In inner-wall units the inner face is at 1, the outer beyond 2.
  const outside=step(1.5,inner.x.abs().max(inner.y.abs()))
  const q=mix(inner,coordinates(0),outside)
  const across=step(q.x.abs(),q.y.abs())
  const along=mix(q.y.mul(q.x.sign()),q.x.mul(q.y.sign().negate()),across)
  const edge=mix(q.x.sign().negate().add(2),q.y.sign().add(1),across)
  const p=positionGeometry
  const side=outside.oneMinus().mul(8).add(edge.mul(2),step(0,p.z))
  // Local Y removes the terrain shear. Sample only at mesh vertices so
  // camera movement and mip selection cannot move the shoulders or drips.
  const row=side.mul(levels).add(p.y.clamp(0,levels-1),.5)
  const uv=vec2(row.div(pigment.image.width),along.mul(.5).add(.5))
  const wash=texture(pigment,uv).level(0)
  const hue=wash.g.sub(.5)
  const stone=wash.r.add(.5).add(vec3(1,.03,-1.18).mul(hue))
  // Dark bed under each merlon and under the coping. Leave the upward
  // chips and the horizontal patrol walk in their original stone colour.
  const bed=smoothstep(8.98,9.16,p.y).mul(smoothstep(9.26,9.76,p.y).oneMinus())
  // A standalone assembly without the palace material remap still shares
  // the 4 m royal shell. Only the 8.5 m curtains extend beyond this inset.
  const upright=normalGeometry.y.max(0).oneMinus().mul(step(3,p.z.abs()))
  const depth=bed.mul(.19).add(normalGeometry.y.negate().max(0).mul(.12))
  const tint=stone.mul(depth.oneMinus()).sub(1).mul(upright).add(1)
  // Fold the pigment into the same RGB varying as the original Earth
  // attribute. Disable the automatic second multiplication on this node.
  const color=varying(attribute('color','vec3').mul(tint))
  m.colorNode=vec4(m.colorNode??materialColor).mul(vec4(color,1))
  m.vertexColors=false
}
