import {facing} from './bearing.js'
import {datum} from './relief.js'
import {workshopLots} from '../workshops/addresses.js'
import {workshopLightData} from './workshopLightData.js'

// Register the upper envelope only with fixedLight. In particular, neither
// the low gate caps nor the drying terrace should become travel blockers.
export function workshopLight(field){
  const roofs=[],capture=field.collect?.(roofs)
  for(const lot of workshopLots){
    const [patches,openings]=workshopLightData[lot.id]
    const [c,s]=facing(lot),base=datum(lot.x,lot.z)
    const point=(u,v)=>[lot.x+c*u+s*v,lot.z-s*u+c*v]
    let overhang=0
    for(const [u,v,width,depth,eave,rise,cap,longitudinal] of patches){
      const [x,z]=point(u,v)
      const w=(s?depth:width)/2,d=(s?width:depth)/2
      const side=Boolean(s)!==Boolean(longitudinal)
      const roof={side,hw:side?d:w,hd:side?w:d,eave,rise,cap,hip:0,wing:0}
      roofs.push({x,z,w,d,roof,shift:base-datum(x,z)})
      overhang=Math.max(overhang,v+depth/2)
    }
    for(const [turn,u,v,width,left,right,reach] of openings){
      const [a,b]=facing(lot,turn)
      field.opening(...point(u,v),a,b,width,left,right,reach)
      // Keep the short band under the street eave separate from the
      // threshold so that windows still cast their full lobe indoors.
      if(turn===0)field.opening(...point(u,overhang),a,b,width,left,right,overhang)
    }
  }
  capture?.()
}
