import {meshWriter} from '../architecture/mesh.js'
import {waterGateWardKit} from './waterGateWardKits.js'
import {bridgeBackstreetKit} from './bridgeBackstreetKits.js'
import {riverTrade} from './rainbowSouthArt.js'

// Keep stair geometry, contacts, apertures and fittings on the original
// frame contract. The river-specific work is cached with each prototype.
export function rainbowSouthKit(art,l){
  const kit=l.freight?waterGateWardKit(art,l):bridgeBackstreetKit(art,l)
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  riverTrade(m,n,far,(...p)=>kit.contacts.push(p),l)
  for(const [tier,writer] of [['body',m],['detail',n],['shell',far]]){
    const extra=writer.finish(l.name)
    if(extra.children.length)kit[tier].add(...extra.children)
  }
  return kit
}
