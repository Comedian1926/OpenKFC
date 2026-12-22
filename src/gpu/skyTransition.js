import {mix,smoothstep,vec3} from 'three/tsl'

// Work in scene linear colour before horizon coverage, the night mix and
// the display grade. The solar elevation follows the actual light vector.
export function skyTransition({dir,sunDir,night,climate,cloud,sky,beam,forward,trans,light,lit}){
  const day=night.oneMinus()
  const lowSun=smoothstep(.12,.58,sunDir.y).oneMinus().mul(day)
  const direct=climate.w.mul(-.91).add(1) // horizon.relight
  const clear=direct.mul(climate.w.oneMinus())
  const warmth=lowSun.mul(clear)
  const lowAir=smoothstep(.08,.58,dir.y).oneMinus()

  // Narrow the warm low sky towards the source. Preserve variation in
  // both panoramas, leaving the zenith and the cool side in skylight.
  const wash=mix(vec3(.81,.97,1.12),vec3(1.16,1.015,.91),forward)
  const background=sky.mul(mix(vec3(1),wash,warmth.mul(lowAir)))

  // Squared chord distance stays well conditioned near the centre. The
  // half-angle is ~0.27 degrees. Filter the limb at the current pixel size.
  const delta=dir.sub(sunDir),r2=delta.dot(delta)
  const width=r2.fwidth().mul(.55).max(.000003)
  const disc=smoothstep(width.negate(),width,r2.sub(.000022)).oneMinus()
  const core=disc.mul(2.6).mul(warmth).mul(clear).mul(trans)
  const broad=beam.mul(mix(1,direct,day)).mul(mix(1,trans.mul(.23).add(.16),lowSun))
  const solar=cloud.mul(broad).add(mix(cloud,vec3(1),.38).mul(core))

  // light = sum(alpha * T * (.68 + .46*h)). Recover the lower
  // portion's first moment without another march or a division by opacity.
  // A thin, sunward bank transmits warm light, a deep one self-shadows.
  const bottom=trans.oneMinus().mul(1.14).sub(light)
  const edge=bottom.mul(trans).mul(warmth).mul(forward.mul(1.42).add(.16))
  return {sky:background.add(solar),lit:lit.add(cloud.mul(edge))}
}
