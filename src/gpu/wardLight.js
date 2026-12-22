import {Fn,If,uniformArray,uniform,vec2,vec3,texture,positionWorld as p,normalWorld,smoothstep,varying} from 'three/tsl'
import {pitch} from '../capital/relief.js'

// Reuse the same triangular grade samples as the GLSL street shader.
// Evaluate the grid in the vertex stage. Baked lamp heights are local.
export function wardLight(field,delta,marks,near,power){
  const grid=uniformArray(field.grade,'float')
  const cell=p.xz.div(pitch).sub(uniform(field.center).div(pitch).floor()).add(5).clamp(0,10.999)
  const f=cell.fract(),i=cell.x.floor().add(cell.y.floor().mul(12)).toInt()
  const tap=k=>grid.element(i.add(k))
  const a=tap(1),b=tap(12),w=f.x.add(f.y).sub(1)
  const grade=varying(w.lessThanEqual(0).select(
    a.mul(f.x).add(b.mul(f.y)).sub(tap(0).mul(w)),
    a.mul(f.y.oneMinus()).add(b.mul(f.x.oneMinus())).add(tap(13).mul(w))))
  const y=p.y.sub(grade)
  const sheltered=smoothstep(-.83,-.18,y.sub(marks.b.mul(25.5))).oneMinus()
    .mul(smoothstep(.035,.12,marks.b),near)
  const day=smoothstep(.18,.54,power).oneMinus()
  const threshold=marks.a.mul(smoothstep(2.45,3.52,y).oneMinus())
  const returnLight=vec3(.172,.143,.109).mul(smoothstep(.03,.91,normalWorld.y).oneMinus())
  const fill=returnLight.add(vec3(.37,.311,.239).mul(threshold)).mul(sheltered,day)
  const lamps=Fn(()=>{
    const result=vec3(0).toVar()
    If(power.greaterThan(.14).and(near.greaterThan(0)).and(y.lessThan(12)),()=>{
      const storey=y.mul(.25).floor().clamp(0,2)
      const coord=delta.div(128).add(.5)
      const emitter=texture(field.map,vec2(coord.x,coord.y.add(1).add(storey).mul(.25))).level(0)
      const planar=emitter.rg.mul(255).sub(128).div(25)
      const height=emitter.b.mul(255/64).add(storey.mul(4)).sub(y)
      const ray=vec3(planar.x,height,planar.y)
      const angle=normalWorld.dot(ray).div(ray.dot(ray).add(.11).sqrt()).clamp()
      const loft=storey.lessThan(.5).and(height.greaterThan(0)).select(1,smoothstep(1.45,1.99,height.abs()).oneMinus())
      result.assign(vec3(1,.452,.166).mul(emitter.a,loft,near,smoothstep(.14,.66,power),angle.mul(1.82).add(.46)))
    })
    return result
  })()
  return {sheltered,light:fill.add(lamps)}
}
