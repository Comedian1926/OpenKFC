import {millFrame} from './millrace.js'
import {attribute,positionWorld,cameraPosition,cameraViewMatrix,vec3,vec4,sin,cos,mix,smoothstep} from 'three/tsl'

// The defensive ditch follows a different level on each side of the
// city. Reflect the sky on ripples without allocating a planar pass per span.
export function ditchSurface(material,clock,wet,sun,clip=false,wheel=null){
  const depth=attribute('depthOfBed','float')
  if(clip)material.maskNode=depth.greaterThan(.001)
  const p=positionWorld.xz,eye=cameraPosition.sub(positionWorld)
  const fine=smoothstep(51,148,eye.length()).oneMinus()
  const bend=sin(p.x.mul(.72).add(p.y.mul(.31)).add(clock.mul(.37)))
  const drift=cos(p.y.mul(.87).sub(p.x.mul(.29)).sub(clock.mul(.43)))
  const u=sin(p.x.mul(2.13).add(p.y.mul(4.91)).add(clock.mul(1.34)).add(drift.mul(2.3))).mul(fine).add(bend.mul(.42))
  const v=cos(p.x.mul(6.35).sub(p.y.mul(1.42)).sub(clock.mul(2.11)).add(bend.mul(2.81))).mul(fine).add(drift.mul(.37))
  const wave=sin(p.y.mul(11.2).add(p.x.mul(7.63)).sub(clock.mul(3.34))).mul(fine)
  const mill=wheel?millFrame(positionWorld,eye,clock,wheel):null
  const up=mill?vec3(mill.wash.x,1,mill.wash.y):vec3(0,1,0)
  const n=vec3(u.add(wave.mul(.61)),0,v.add(wave.mul(.54))).mul(wet.mul(.044).add(.029)).add(up).normalize()
  const rim=eye.normalize().dot(n).clamp().oneMinus().pow(3)
  const deep=smoothstep(.019,.194,depth)
  const base=mix(vec3(.128,.096,.053),vec3(.026,.054,.046),deep)
  material.normalNode=cameraViewMatrix.mul(vec4(n,0)).xyz.normalize()
  material.colorNode=base.mul(u.add(v).mul(.066).add(1))
  material.roughnessNode=mix(.37,fine.mul(-.084).add(.212),deep)
  const day=smoothstep(-.09,.42,sun.y)
  material.emissiveNode=vec3(.122,.186,.216).mul(rim,deep,day)
  if(mill){
    const shadow=mill.shadow(n,wet,rim,smoothstep(.001,.048,depth))
    const tint=shadow.mul(.81).oneMinus()
    const foam=vec3(.134,.158,.138).mul(mill.wash.z,deep,day)
    material.colorNode=material.colorNode.mul(tint)
    material.emissiveNode=material.emissiveNode.mul(tint).add(vec3(.023,.013,.006).mul(shadow,day)).add(foam)
  }
}
