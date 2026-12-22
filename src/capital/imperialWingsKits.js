import {tiledRoof} from '../architecture/roof.js'
import {fin} from './royalSkylineKits.js'

const red=0xab3e2b,ox=0x742e22,shadow=0x472620,pine=0x2b5553,jade=0x548075
const gold=0xd0a664,stone=0xb8ae9f,sides=[-1,1]

// An open truss, not a floor. The diagonals step down from the ends of
// a long lintel to the actual bearings, including the skipped gallery bay.
function frame(m,n,lot,block,low){
  const {posts,depth:b,tie:h,bridge,side}=lot,r=posts.at(-1)
  const radius=bridge?.39:.29,base=radius+.19
  for(const s of sides){
    const z=s*b
    let last
    for(const [i,u] of posts.entries()){
      const x=side*u
      if(i===lot.skip||bridge&&s>0&&Math.abs(x)<r)continue
      m.lathe(x,0,z,[[base,0],[base,.26],[base-.094,.29],[base-.094,.43],
        [base-.02,.51],[radius+.024,.65],[0,.65]],stone,'stone',8)
      m.lathe(x,.61,z,[[radius,0],[radius,.25],[radius*.81,h-.62]],red,'wood',low?10:14)
      for(const y of [.8,h-.85]){
        n.lathe(x,y,z,[[radius+.018,0],[radius+.018,.09],[radius*.8,.146]],gold,'wood',10)
      }
      m.box(x,h-.57,z,2*radius+.18,.37,2*radius+.18,ox)
      block(x,z,base,base,0,.65)
      block(x,z,radius,radius,.65,h)
      if(last!==undefined){
        const length=Math.abs(x-last)
        if(length>5){
          const reach=length*.31,drop=reach*.78
          for(const [u,t] of [[last,side],[x,-side]]){
            m.beam([u,h-drop,z],[u+t*reach,h-.23,z],.45,.47,ox)
            m.box(u+t*reach,h-.29,z,1.74,.28,.55,pine)
            n.box(u+t*reach,h-.45,z,1.19,.073,.6,gold)
            // Step the contact up the knee instead of closing the passage.
            for(let k=0;k<6;k++){
              const a=(k+.5)/6
              block(u+t*reach*a,z,reach/12,.235,h-drop+(drop-.23)*k/6-.29,h)
            }
          }
        }
      }
      last=x
    }
    m.box(0,h,z,2*r+.95,.68,.61,ox)
    m.box(0,h+.35,z,2*r+1.22,.16,.69,pine)
    block(0,z,r+.61,.345,h-.34,h+.43)
  }
  for(const x of posts){
    m.box(x,h+.5,0,.36,.38,2*b+1.28,red)
    block(x,0,.18,b+.64,h+.31,h+.69)
  }
  for(const x of [-r,r]){
    for(const y of bridge?[5.8,10.7]:[h-.89]){
      m.box(x,y,0,.39,.46,2*b+.96,ox)
      block(x,0,.195,b+.48,y-.23,y+.23)
      for(const s of sides)n.box(x,y,s*(b+.45),.46,.26,.14,gold)
    }
  }
}

// Transverse blocks, rising cantilevers, corner beams and purlins follow
// the same lifted drip line as the tiled pitch, on all four elevations.
function cornice(m,n,lot,roof,width,depth,base,low){
  const {x,z}=lot,{hw,hd,eave:e,wing}=roof
  for(let face=0;face<4;face++){
    const end=face%2,r=end?depth:width,b=end?width:depth
    const lip=end?hw:hd,total=end?hd:hw,bays=end?2:lot.posts.length-1
    const span=2*r/bays
    const lift=u=>wing*(Math.abs(u)/total)**4.5
    const edge=u=>[u,e-.327+lift(u),lip-.33]
    m.face(face,x,z)
    n.face(face,x,z)
    m.box(0,e-.96,b,2*r+(end?0:.44),.53,end?.37:.41,ox)
    m.box(0,e-1.25,b,2*r+.27,.11,.47,pine)
    m.box(0,base+.18,b,2*r+.3,.33,.36,red)
    for(let j=0;j<=bays;j++){
      const u=span*j-r
      if(!end||j>0&&j<bays){
        m.box(u,(base+e-.59)/2,b,.38,e-base-.59,.38,red)
        m.box(u,e-1.18,b,.61,.34,.59,shadow)
      }
      m.beam([u,e-1.15,b],edge(u),.29,.31,red,'wood',true)
      m.box(u,e-.536+lift(u),lip-.44,1.42,.23,.37,pine)
      m.box(u,e-.735+lift(u),lip-.64,.92,.21,.43,jade)
      n.box(u,e-.823+lift(u),lip-.47,.28,.163,.28,gold)
      for(const s of sides){
        n.beam([u+s*.25,e-.96,b+.18],[u+s*.51,e-.41+lift(u),lip-.38],.131,.162,ox)
        n.box(u+s*.51,e-.39+lift(u),lip-.38,.21,.196,.29,gold)
      }
      if(!end&&Math.abs(u)>r-.01){
        const tip=[Math.sign(u)*(total-.074),e+wing-.31,lip-.074]
        m.beam([u,e-.86,b],tip,.31,.34,ox,'wood',true)
      }
      if(!j)continue
      m.beam(edge(u-span),edge(u),.22,.21,ox,'wood',true)
      const mid=u-span/2
      n.panel('beamPaint',mid,e-.96,b+.208,span-.6,.385,0xffdb97,[0,0,2,1])
      // Open lozenges between the two tie beams. No opaque storey
      // behind this band, so the sky stays visible between the eaves.
      const y=base+.29,top=e-1.24
      for(const sign of sides){
        const knee=[mid+sign*(span/2-.17),(y+top)/2,b]
        m.beam([mid,y,b],knee,.149,.18,jade)
        m.beam(knee,[mid,top,b],.149,.18,jade)
      }
      const count=low?3:6
      for(let k=0;k<count;k++){
        const v=u-span*(k+.5)/count
        n.beam([v,e-.1,b],[v,e-.29+lift(v),lip-.057],.112,.143,red,'wood',true)
      }
    }
  }
}

export function wingCanopy(m,n,solid,lot,low){
  const {x,z,tie,posts,depth,skirt,roof,id}=lot
  function block(u,v,w,d,min,h,roof){
    solid.push({x:x+u,z:z+v,w,d,min,h,roof,owner:id})
  }
  m.face(0,x,z)
  n.face(0,x,z)
  frame(m,n,lot,block,low)
  let base=tie+.52,w=posts.at(-1),d=depth
  for(const pitch of skirt?[skirt,roof]:[roof]){
    const {hw,hd,eave,rise,collar}=pitch
    cornice(m,n,lot,pitch,w,d,base,low)
    // No navigable cavity in the truss zone. The collar stays open
    // in the pitch contact and the upper tier uses its own smaller box.
    block(0,0,w+.21,d+.21,base,eave)
    tiledRoof(m,2*hw,2*hd,rise,'jade',eave,x,collar?.map(r=>2*r),false,z,0,false,0,pitch)
    block(0,0,hw,hd,eave-1.23,eave+rise,pitch)
    if(collar){
      const bottom=eave-.75
      base=eave+rise
      ;[w,d]=collar
      m.box(0,(bottom+base)/2,0,w*2,base-bottom,d*2,ox)
      block(0,0,w,d,bottom,base)
    }else{
      // Ridge struts bear on the ties inside the hip, clear of both tips.
      const run=hw-hd*pitch.hip
      for(const t of [-.8,0,.8]){
        m.box(t*run,eave-.63,0,.28,.38,2*d+.36,ox)
        m.box(t*run,eave+rise/2-.33,0,.26,rise+.43,.26,red)
      }
    }
  }
  if(lot.fin)fin(m,solid,{x,z,...roof,size:lot.fin})
}
