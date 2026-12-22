import {Fn,mix,smoothstep,step,vec3} from 'three/tsl'
import {transitWake} from './raceWake.js'

// terrain.waterways encodes the Bian with unit tangents, other rivers
// with .71 and the pool with zero. Test the interpolated field (including
// the tight bends), before the near-bank slowdown is applied.
export const bianSpeedSquared=.60

export function bianSurface(enabled,{p,stream,margin,longWave,chop,fine,clock,tracks}){
  if(!enabled)return {
    chop,fine,transit:transitWake(p,clock,tracks),
    bend:slope=>slope,fresnel:f=>f,glint:s=>s
  }
  const bian=step(bianSpeedSquared,stream.dot(stream))
  const width=p.fwidth()
  const pixel=width.x.max(width.y)
  // The short spectrum carries wavelengths down to 9 cm. Let the mips
  // filter individual modes and retire the whole layer at grazing angles.
  const small=smoothstep(.035,.22,pixel)
  const broad=smoothstep(.11,.58,pixel)
  const detail=small.mul(bian).oneMinus()
  const short=fine.mul(detail)
  // The middle octave was sampled in ZX. Return its slopes to XZ.
  const cross=mix(chop,chop.yx,bian).mul(broad.mul(bian).mul(-.72).add(1))

  // Shift only the crest phase (3.86 rad/s, 12 rad/m). Even at the
  // extremes this moves the ridge by <16 cm. Keep the wake in the
  // actual hull frame, with the original throttle, bow and stern masks.
  const stir=longWave.z.mul(.68).add(chop.x.mul(.28))
  const transit=Fn(()=>{
    // Resolve texture reads before transitWake's per-ship branches.
    const phase=clock.add(stir.mul(bian)).toVar()
    const wake=transitWake(p,phase,tracks)
    const crest=small.mul(bian).mul(-.88).add(1)
    const flecks=smoothstep(-.29,.30,chop.y.add(short.x.mul(.76)).sub(longWave.z.mul(.36)))
    const froth=flecks.mul(.84).add(.23).mul(broad.mul(-.76).add(1))
    return wake.mul(vec3(crest,crest,mix(1,froth,bian)))
  })()

  // Distances already include the graded banks and exposed shoals.
  // Open a broken window onto the existing transmitted bed at the toe.
  // Keep the inner edge wet, with no additive stripe or night emission.
  const shore=margin.x.min(margin.y).max(0)
  const edge=shore.mul(stir.mul(.78).add(1))
  const toe=smoothstep(0,pixel.min(.65).add(1.18),edge).oneMinus().mul(bian)
  return {
    chop:cross,fine:short,transit,
    fresnel:f=>f.mul(toe.mul(-.48).add(1)),
    glint:s=>s.mul(toe.mul(-.68).add(1)),
    bend(slope,t,reach){
      // The cached mirror reconstructs H=(surface-t*eye)/(1-t).
      // The extra path is reach*t/(1-t). Compare against 1.4 m
      // without a divide, also when clear depth sends t to one.
      const attached=smoothstep(0,1.4,t.mul(reach.add(1.4))).oneMinus()
      return slope.mul(attached.mul(bian).mul(-.88).add(1))
    }
  }
}
