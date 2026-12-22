import {ditches,bankDistance} from './irrigationPlan.js'
import {holes,nearWater,distance} from './survey.js'
import {nearestPond} from './poolBeds.js'
import {poolDepth,hollows} from './hollows.js'

// The river hiss used to follow a single east-west strip at z=0. Measure
// the actual margins of the four channels and the lake, on the audio
// clock (10 Hz). The smaller, quieter ponds have a shorter audible range.
const banks=holes.flatMap(poly=>poly.map((a,i)=>[...a,...poly[(i+1)%poly.length]]))
export function waterMix(x,z,y=0){
  let range=96
  if(nearWater(x,z))range=0
  else for(const line of banks){
    const [a,b,c,d]=line
    if(x<Math.min(a,c)-range||x>Math.max(a,c)+range||z<Math.min(b,d)-range||z>Math.max(b,d)+range)continue
    range=Math.min(range,distance(x,z,line))
  }
  const gain=(amp,d,r)=>amp/(1+(d*d+y*y)/(r*r))
  const pond=nearestPond(x,z,34)
  let marsh=pond?Math.max(0,Math.hypot(x-pond.x,z-pond.z)-6.5):Infinity
  if(z>3100)for(const o of hollows){
    if(Math.abs(x-o.x)>o.r+32||Math.abs(z-o.z)>o.r+32)continue
    marsh=Math.min(marsh,Math.max(0,Math.hypot(x-o.x,z-o.z)-.53*o.r))
  }
  for(const f of ditches)if(Math.abs(f.x-x)<86&&Math.abs(f.z-z)<86)
    marsh=Math.min(marsh,Math.max(0,bankDistance(f,x,z)))
  const depth=Number.isFinite(marsh)?poolDepth(x,z):-1
  const wading=depth>.025&&y<.09
  return {level:Math.max(gain(.071,range,8),gain(.032,depth>0?0:marsh,6)),wading}
}
