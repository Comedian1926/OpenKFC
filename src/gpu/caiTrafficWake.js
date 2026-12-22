import {Fn,If,vec3} from 'three/tsl'
import {caiWakeScale,grainWakeScale,grainBounds} from '../capital/caiWash.js'
import {transitWake} from './raceWake.js'

// The Cai branches and Wuzhang canal are outside all Bian and race wake envelopes.
// Peak gain stays below one, so the existing transitSlope bound applies.
export function caiTrafficWake(p,clock,tracks,grainTracks){
  return Fn(()=>{
    const result=vec3(0).toVar()
    If(p.x.abs().lessThan(125).and(p.y.greaterThan(380)).and(p.y.lessThan(1205)),()=>{
      result.assign(transitWake(p.mul(caiWakeScale),clock,tracks))
    })
    if(grainTracks){
      const {minX,maxX,minZ,maxZ}=grainBounds
      If(p.x.greaterThan(minX).and(p.x.lessThan(maxX))
        .and(p.y.greaterThan(minZ)).and(p.y.lessThan(maxZ)),()=>{
        result.assign(transitWake(p.mul(grainWakeScale),clock,grainTracks))
      })
    }
    return result
  })()
}
