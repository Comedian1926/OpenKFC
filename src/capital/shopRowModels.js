import {meshWriter} from '../architecture/mesh.js'
import {shopRowPlans,shopRowAt} from './shopRows.js'

const oak=0x925735,dark=0x482d24,red=0x873e2b,stone=0x897c6e

// A pair of freestanding draught screens narrows the approach under the
// old awning. A third leaf turns the left aisle behind the sales ledge.
function windbreak(m,{x,front,back}){
  const y=front<0?.24:0,z=(front+back)/2,d=front-back
  m.face(1,x,z)
  for(const s of [-1,1]){
    const u=s*d/2
    m.box(u,y+.12,0,.18,.24,.19,stone,'stone')
    m.box(u,1.16+y/2,0,.104,1.86-y,.12,red)
    m.box(u,2.052,0,.147,.09,.155,oak)
  }
  m.box(0,(.88+y)/2,0,d,.66-y,.072,dark)
  m.box(0,(.88+y)/2,0,d-.18,.48-y,.088,oak)
  for(const h of [y+.14,.81,1.88,2.06])m.box(0,h,0,d+.16,.085,.13,dark)
  m.box(0,1.344,0,d-.08,1.004,.029,0xe1bd8a,'paper')
  // A lozenge between the two open transom rails, readable from both sides.
  for(const s of [-1,1]){
    const a=s*(d/2-.082)
    for(const h of [.86,1.83])m.beam([0,h,0],[a,1.345,0],.044,.072,oak)
    m.box(a*.66,1.345,0,.032,.992,.063,red)
  }
  m.box(0,1.345,0,d,.046,.079,dark)
}

// The sill and returns enclose a deep transfer counter. Open the split
// shutter upwards on two stays, leaving the original goods visible behind.
function hatch(m,[a,b]){
  const x=(a+b)/2,w=Math.abs(a-b)
  m.box(x,.129,.551,w+.14,.258,.749,stone,'stone')
  m.box(x,.608,.535,w,.703,.705,dark)
  for(let i=-2;i<=2;i++){
    const u=x+i*(w-.16)/5
    m.box(u,.608,.902,(w-.18)/5-.027,.537,.055,oak)
    m.box(u,.782,.937,.128,.032,.022,0xc19750)
  }
  m.box(x,1.009,.598,w+.155,.11,.796,red)
  for(const u of [a,b]){
    m.box(u,1.36,.855,.156,2.34,.155,red)
    m.box(u,1.62,.532,.058,1.13,.617,0xd5b88d,'paper')
    for(const h of [1.13,1.72,2.18,2.49])m.box(u,h,.538,.115,.082,.713,oak)
    m.beam([u,1.83,.877],[u,2.215,1.108],.066,.067,dark)
  }
  m.box(x,2.535,.85,w+.16,.19,.184,dark)
  for(const s of [-1,1]){
    const u=x+s*w/4
    m.beam([u,2.45,.85],[u,2.22,1.11],w/2-.014,.071,oak)
  }
  m.box(x,2.223,1.105,w+.14,.086,.078,dark)
}

export function shopRowKits(materials,batch,candidates){
  const kits=new Map()
  for(const plan of Object.values(shopRowPlans)){
    const m=meshWriter(materials)
    for(const f of plan.fittings){
      if(f.kind==='screen')windbreak(m,f)
      else hatch(m,f.ends)
    }
    const parts=batch(m.finish('铺廊·'+plan.name),1,true)
    for(const [mesh] of parts)candidates.push(mesh)
    kits.set(plan,parts)
  }
  return lot=>kits.get(shopRowAt(lot))
}
