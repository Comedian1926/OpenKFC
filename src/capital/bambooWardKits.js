import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {mergeRigid} from './mergeRigid.js'
import {supplyWardKit} from './supplyWardKits.js'
import {bambooRooms} from './bambooWardRooms.js'

const oak=0x543123,elm=0x926040,flax=0xd1a05e,green=0x647447,both=[-1,1]

function street(m,n,block,l){
  const {use,w,h,posts,d,deck}=l,b=d/2
  if(use==='wain'){
    // Covered transfer apron. Shafts stay behind the auxiliary post line,
    // leaving a clear crossing under the canopy in front of the load.
    const z=b+1.64
    m.beam([0,3.94,b],[0,3.36,z+.31],w+.72,.16,0x6e7168,'tiles',true)
    m.box(0,3.22,z,w+.52,.23,.23,oak)
    block(0,b+.98,w+.72,1.96,4.03,3.09)
    for(const x of posts){
      m.box(x,1.58,z,.21,3.16,.21,elm)
      m.box(x,.11,z,.38,.36,.38,0x9c9076,'stone')
      m.beam([x,2.64,z],[x,3.64,b+.3],.14,.14,oak)
      n.beam([x,3.81,b],[x,3.26,z+.3],.15,.1,elm)
      block(x,z,.32,.32,3.23)
    }
  }
  if(l.stair){
    const y=deck[1]
    m.beam([0,y+.25,b],[0,y+.06,b+.64],w+.47,.12,0x596967,'tiles',true)
    m.box(0,y-.042,b+.58,w+.49,.11,.13,oak)
    for(const x of posts)m.beam([x,y-.4,b],[x,y-.09,b+.53],.12,.11,elm)
    block(0,b+.32,w+.5,.68,y+.31,y-.13)
  }
  if(['split','weave','shade','basket','poles'].includes(use)){
    const bay=l.front[0]==='D'?1:0
    const x=(posts[bay]+posts[bay+1])/2,width=posts[bay+1]-posts[bay]-.32
    const y=(deck[1]??h)-.47
    m.box(x,y,b+.33,width+.14,.1,.45,oak)
    for(let i=0;i<8;i++)m.box(x,y-.1-i*.088,b+.49,width,.08,.045,i%3?flax:green)
    for(const s of both)n.box(x+s*width*.32,y-.37,b+.49,.039,.76,.061,oak)
    m.box(x,y-.77,b+.49,width+.12,.11,.12,green)
    block(x,b+.47,width+.12,.15,y+.05,y-.83)
  }
  if(['guest','steam','light'].includes(use)){
    const y=(deck[1]??h)-.35
    silkLamp(n,posts[l.front.indexOf('D')],y,b+.36,.67)
  }
}
function attach(group,extra){
  for(const mesh of extra.children.slice()){
    const base=group.children.find(o=>o.material===mesh.material&&!o.geometry.attributes.windBind&&!o.geometry.attributes.drop)
    const g=mesh.geometry
    const merged=base&&!g.attributes.windBind&&!g.attributes.drop&&mergeRigid([base,mesh])
    if(merged)base.geometry=merged
    else group.add(mesh)
  }
}

export function bambooWardKit(art,l){
  const body=meshWriter(art),detail=meshWriter(art),contacts=[],block=(...args)=>contacts.push(args)
  const rooms=bambooRooms(body,detail,block,l)
  // Reuse the existing ridge frame, bay joinery, paired flights and
  // household goods. Local fittings replace only their own side bays.
  const kit=supplyWardKit(art,{...l,rooms})
  street(body,detail,block,l)
  const extra=detail.finish(l.name+'·篾丝与绳结')
  if(l.use==='wain'){
    // Keep the projecting canopy in the original merged shell pass.
    const far=meshWriter(art),b=l.d/2
    far.beam([0,3.94,b],[0,3.36,b+1.95],l.w+.72,.16,0x6e7168,'stone',true)
    for(const x of l.posts)far.box(x,1.58,b+1.64,.21,3.16,.21,elm,'stone')
    far.box(0,3.22,b+1.64,l.w+.52,.23,.23,oak,'stone')
    attach(kit.shell,far.finish(l.name+'·廊架'))
  }
  attach(kit.body,body.finish(l.name+'·廊架与作具'))
  attach(kit.detail,extra)
  kit.detail.userData.lamps=extra.userData.lamps
  kit.contacts.push(...contacts)
  return kit
}
