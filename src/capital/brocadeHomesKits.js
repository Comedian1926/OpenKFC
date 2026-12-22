import {meshWriter} from '../architecture/mesh.js'
import {registryWardKit} from './registryWardKits.js'
import {waterGateWardKit} from './waterGateWardKits.js'
import {cornerKit} from './stoneCourtsKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {exterior} from './brocadeHomesArt.js'
import {rooms} from './brocadeHomesRooms.js'

export function brocadeHomesKit(art,l){
  const kit=l.paired?waterGateWardKit(art,{...l,rooms:[l.paired]}):
    l.corner?cornerKit(art,l):registryWardKit(art,l)
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const additions={m,n,far,block:(...o)=>kit.contacts.push(o)}
  exterior(additions,l)
  rooms(additions,l)
  for(const [tier,out] of [['body',m],['detail',n],['shell',far]]){
    const extra=out.finish(l.name)
    if(extra.children.length)kit[tier].add(...extra.children)
  }
  return kit
}

// The module is one bay wide and scaled along the wall only. Raking
// struts carry the inner purlin without posts in the service passage.
export function wallKit(art,covered){
  const kit=lanternWardWallKit(art)
  if(!covered)return kit
  const m=meshWriter(art),far=meshWriter(art)
  for(const out of [m,far]){
    out.box(0,1.48,0,.046,3.19,.23,0x583723)
    out.box(0,2.76,-.87,.046,.15,1.94,0x805334)
    out.box(0,2.78,-1.72,1,.15,.15,0x573729)
    out.beam([0,3.35,.19],[0,2.94,-1.88],1,.15,0x566466,'tiles',true)
  }
  m.beam([0,2.18,0],[0,2.72,-.8],.034,.13,0x805334,'wood',true)
  for(let j=-4;j<=4;j++)m.beam([j/9,3.44,.19],[j/9,3.03,-1.88],.021,.06,0x747e79,'tiles',true)
  for(const [tier,out] of [['body',m],['shell',far]])kit[tier].add(...out.finish('朱宅·折廊').children)
  return kit
}
