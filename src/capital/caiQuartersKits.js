import {meshWriter} from '../architecture/mesh.js'
import {waterGateWardKit} from './waterGateWardKits.js'
import {bridgeBackstreetKit} from './bridgeBackstreetKits.js'
import {inkGardenKit} from './inkGardenKits.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {mergeRigid} from './mergeRigid.js'
import {rooms,blinds} from './caiQuartersRooms.js'

// A pair of cantilevered landings meet over the handcart lane. Both
// frames have the same floor datum. Stop every rail at the shared seam.
function balcony(m,n,far,block,l){
  const y=l.deck[1],b=l.d/2,d=6.5-b,z=l.link*(b+d/2)
  for(const out of [m,far]){
    out.box(0,y-.1,z,2.68,.2,d,0x91613f)
    for(const s of [-1,1]){
      out.box(s*1.22,y-.29,z,.19,.25,d,0x513327)
      out.box(s*1.22,y+.97,z,.15,.14,d,0x863a29)
    }
  }
  block(0,z,2.68,d,y,y-.42)
  for(const s of [-1,1]){
    const x=s*1.22
    m.beam([x,y-1.04,b*l.link],[x,y-.39,(b+1.36)*l.link],.14,.16,0x67432f)
    m.box(x,y+.15,z,.1,.11,d,0x513327)
    for(let j=0;j<5;j++){
      const v=l.link*(b+(j+.5)*d/5)
      n.box(x,y+.52,v,.086,.94,.086,0x8a5235)
    }
    block(x,z,.19,d,y+1.04,y)
  }
}

export function caiQuartersKit(art,l){
  const body=meshWriter(art),detail=meshWriter(art),shell=meshWriter(art),contacts=[]
  const frame=l.link?inkGardenKit:l.freight?waterGateWardKit:bridgeBackstreetKit
  const block=(...p)=>contacts.push(p)
  const plan={...l,rooms:rooms(body,detail,block,l)}
  const kit=frame(art,plan)
  if(l.link){
    waterGateGoods(body,detail,block,plan)
    balcony(body,detail,shell,block,l)
  }else blinds(body,detail,shell,l)
  kit.contacts.push(...contacts)
  // Each repeated address shares the finished kit. Add produce to the
  // existing material pass where possible, including on the fallback.
  for(const [tier,writer] of [['body',body],['detail',detail],['shell',shell]]){
    const group=kit[tier],extras=writer.finish(l.name)
    for(const part of [...extras.children]){
      const base=group.children.find(m=>m.material===part.material&&!m.geometry.attributes.windBind)
      const combined=base&&mergeRigid([base,part])
      if(combined)base.geometry=combined
      else group.add(part)
    }
  }
  return kit
}
