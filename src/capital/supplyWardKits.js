import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {ridgeLift} from '../architecture/rooflines.js'
import {mergeRigid} from './mergeRigid.js'
import {westResidenceKit} from './westResidencesKits.js'
import {supplyRooms} from './supplyWardRooms.js'

const oak=0x553626,elm=0x96613c,red=0x954632,green=0x4d6960,both=[-1,1]

// Seat the ridge on short posts carried by the full depth ties. Truncate
// the purlins before the hips. Follow the lifted ridge over the galleries.
function timber(m,n,l){
  const {w,h,roof,posts,rise,d}=l,b=d/2,rx=roof.hw-roof.hd*roof.hip
  const top=x=>h+rise+ridgeLift(roof,x,rx,1)-.22
  const ties=posts.filter(x=>Math.abs(x)<rx-.08)
  if(ties.length===1){
    // Small two-bay sheds have only one interior frame. Provide two
    // additional ties on the lintels to carry both ends of the ridge.
    for(const s of both){
      ties.push(s*rx*.69)
      m.box(s*rx*.69,h-.17,0,.18,.25,d+.21,oak)
    }
  }
  const xs=[-rx+.06,...ties.sort((a,b)=>a-b),rx-.06]
  for(const [i,x] of xs.entries())if(i){
    const a=xs[i-1]
    m.beam([a,top(a),0],[x,top(x),0],.22,.23,oak)
  }
  for(const s of both){
    m.box(0,h+rise*.38-.22,s*roof.hd*.5,w-roof.hd*roof.hip,.16,.15,elm)
    m.box(0,h+.01,s*(b+.08),w+.32,.2,.19,oak)
  }
  for(const x of ties){
    const height=top(x)-h
    m.box(x,h+height/2-.05,0,.17,height+.08,.19,elm)
    for(const s of both){
      const a=[x,h+rise*.38-.26,s*roof.hd*.5]
      m.beam([x,h-.08,s*b],a,.145,.13,oak)
      m.beam(a,[x,top(x)-.03,0],.145,.13,oak)
      n.beam([x,h-.07,s*b*.48],[x,h+height*.58,0],.1,.12,elm)
    }
  }
}

// Street markers are functional silhouettes. Hinged grain shutters, a
// tie-down rail under the gallery, and hanging sample strips at cloth bays.
function frontage(m,n,block,l){
  const {use,w,h,posts,d,deck}=l,b=d/2
  if(use==='watch'||use==='bolt'){
    const y=deck[1]
    for(const s of both){
      m.beam([0,y+.24,s*b],[0,y+.04,s*(b+.64)],w+.48,.13,0x616963,'tiles',true)
      m.box(0,y-.055,s*(b+.59),w+.48,.09,.14,oak)
      for(const x of posts){
        m.beam([x,y-.41,s*b],[x,y-.08,s*(b+.57)],.108,.11,elm)
        n.box(x,y-.12,s*(b+.43),.39,.096,.29,red)
      }
      block(0,s*(b+.32),w+.48,.67,y+.31,y-.14)
    }
  }
  if(use==='bulk'||use==='cell'){
    for(const s of both){
      const x=s*(w/2-(use==='bulk'?1:1.04))
      for(const side of both)m.box(x+side*.84,h/2,b+.17,.106,h-.17,.13,oak)
      for(let i=0;i<6;i++)m.box(x,.57+i*.23,b+.17,1.69,.201,.12,elm)
      n.beam([x-.77,.51,b+.27],[x+.77,1.76,b+.27],.089,.09,oak)
      block(x,b+.17,1.8,.28,1.91,.14)
    }
  }
  if(['bolt','cut','coat','sew'].includes(use)){
    const x=(posts[0]+posts[1])/2,y=(deck[1]??h)-.46
    for(const t of both)m.box(x+t*.74,y,b+.28,.085,.086,.53,oak)
    m.box(x,y,b+.48,1.68,.1,.09,elm)
    for(let j=-1;j<=1;j++){
      const length=.86+j*.21
      m.box(x+j*.46,y-length/2,b+.48,.41,length,.036,[green,red,0xbd9656][j+1],'loom')
      n.box(x+j*.46,y-length+.08,b+.48,.41,.039,.046,0xeacda4,'loom')
    }
    block(x,b+.48,1.41,.09,y,y-1.1)
  }
  if(use==='inn'||use==='meal'){
    const x=posts[1],y=(deck[1]??h)-.31
    n.box(x,y,b+.22,.09,.09,.46,oak)
    silkLamp(n,x,y,b+.38,.62)
  }
}

function attach(group,extra){
  for(const mesh of extra.children.slice()){
    const base=group.children.find(o=>o.material===mesh.material&&!o.geometry.attributes.windBind)
    const animated=mesh.geometry.attributes.windBind||mesh.geometry.attributes.drop
    const merged=base&&!animated&&!base.geometry.attributes.drop&&mergeRigid([base,mesh])
    if(merged)base.geometry=merged
    else group.add(mesh)
  }
}

export function supplyWardKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),contacts=[],block=(...args)=>contacts.push(args)
  const rooms=supplyRooms(m,n,block,l)
  // Share the bay joinery, masonry base, stairwell and outer roof profile
  // with the west bank. Supply the fittings specific to this trade here.
  const kit=westResidenceKit(art,{...l,rooms})
  timber(m,n,l)
  frontage(m,n,block,l)
  const detail=n.finish(l.name+'·穿枋与什物')
  attach(kit.body,m.finish(l.name+'·梁架'))
  attach(kit.detail,detail)
  kit.detail.userData.lamps=detail.userData.lamps
  kit.contacts.push(...contacts)
  return kit
}
