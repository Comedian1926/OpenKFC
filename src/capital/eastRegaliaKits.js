import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {regaliaPoint,regaliaStair} from './eastRegaliaPlan.js'
import {regaliaRooms} from './eastRegaliaRooms.js'

const red=0x963625,dark=0x532e23,elm=0x885937,jade=0x335755,gold=0xc29950
const lime=0xd7c9aa,stone=0xb8aa97,paper=0xf1dbae,both=[-1,1]

function plinth({m,n,far,block},l){
  const {w,d,landing,steps,foot,pitch,deck:[h]}=l
  const width=w+2*landing,depth=d+2*landing,span=pitch+(l.rich?1.4:.1)
  for(const out of [m,far]){
    out.box(0,h/2-.05,0,width,h+.04,depth,stone,'stone')
    out.box(0,h-.021,0,width+.04,.042,depth+.04,0xc3b9a7,'stone')
  }
  block(0,0,width,depth,h)
  m.box(0,h-.017,0,w,.05,d,elm)
  if(steps===1)return
  for(const y of [.08,h-.093])m.box(0,y,0,width+.09,.11,depth+.09,0x928575,'stone')
  for(let i=1;i<steps;i++){
    const v=foot-.4*i+.2,y=.18*i
    m.box(0,y/2,v,span,y,.4,stone,'stone')
    n.box(0,y-.028,v+.2,span+.02,.056,.037,0xcfc1ac,'stone')
    block(0,v,span,.4,y)
  }
  if(!l.rich)return
  for(const s of both){
    const u=s*(span/2+.12)
    m.beam([u,.17,foot],[u,h+.12,depth/2],.24,.29,stone,'stone')
    for(let i=0;i<steps-1;i++)block(u,foot-.4*i-.2,.24,.4,.18*(i+1)+.29)
    const length=(width-span)/2-.18
    const count=Math.ceil(length/1.92)
    for(let i=0;i<=count;i++){
      const x=s*(span/2+.09+i*length/count)
      m.box(x,h+.43,depth/2-.13,.17,.92,.17,stone,'stone')
      n.lathe(x,h+.89,depth/2-.13,[[.14,0],[.14,.08],[.092,.12],[0,.22]],stone,'stone',8)
    }
    const centre=s*(span/2+.09+length/2)
    for(const y of [.19,.75])m.box(centre,h+y,depth/2-.13,length,.115,.13,stone,'stone')
    block(centre,depth/2-.13,length+.17,.17,h+1,h)
  }
}

// The opening is cut out of both the floor mesh and the travel surface.
// Land on the right, with a level return across the sunny side of the loft.
function loft({m,n,far,block},{w,d,deck:[base,y]}){
  const {width,z,run,steps}=regaliaStair,r=run/2
  function slab(u,v,a,b){
    m.box(u,y-.12,v,a,.24,b,elm)
    block(u,v,a,b,y,y-.24)
  }
  far.box(0,y-.12,0,w,.24,d,elm)
  for(const s of both){
    const edge=z+s*width/2
    slab(0,(edge+s*d/2)/2,w,d/2-s*edge)
    slab(s*(w+run)/4,z,(w-run)/2,width)
    m.box(0,y+.88,edge,run+.14,.12,.14,red)
    m.beam([-r,base+.98,edge],[r,y+.98,edge],.12,.12,red)
    m.beam([-r,base+.11,edge],[r,y+.11,edge],.14,.21,dark)
    for(let i=0;i<=steps;i+=2){
      const x=-r+run*i/steps
      m.box(x,y+.44,edge,.095,.88,.095,elm)
      m.box(x,base+.5+(y-base)*i/steps,edge,.083,.94,.083,elm)
    }
    block(0,edge,run,.14,y+.94,base)
  }
  m.box(-r,y+.88,z,.14,.12,width,red)
  block(-r,z,.14,width,y+.94,y)
  for(let i=1;i<=steps;i++){
    const tread=run/steps,x=(i-.5)*tread-r,h=base+i*(y-base)/steps
    m.box(x,(base+h)/2,z,tread,h-base,width,elm)
    n.box(x-tread/2+.018,h-.026,z,.04,.052,width,dark)
    block(x,z,tread,width,h,base)
  }
}

function elevation(work,l,s){
  const {m,n,far,block,low}=work
  const {w,d,pitch,bays,deck:[base,upper],roof,over,rich,gallery,through}=l
  const face=s>0?0:2,b=d/2,e=roof.eave,r=rich?.195:.142
  const head=upper?upper-.44:e-.81
  for(const out of [m,n,far])out.face(face)
  for(const out of [m,far]){
    out.box(0,e-.44,b,w+.4,.57,.41,jade)
    out.box(0,e-.17,b,w+.48,.083,.47,red)
    if(upper)out.box(0,upper-.26,b,w+.36,.48,.46,jade)
  }
  if(!low)rafterEnds(n,w,b,e,over,roof.wing,rich)
  block(0,s*b,w+.41,.41,e,e-.78)
  for(let i=0;i<=bays;i++){
    const x=i*pitch-w/2
    m.lathe(x,base,b,[[r+.096,0],[r+.096,.14],[r+.036,.24],[r,.31]],stone,'stone',8)
    m.lathe(x,base+.29,b,[[r,0],[r*.89,e-base-.48]],red,'wood',low?7:10)
    far.box(x,(base+e)/2,b,r*2,e-base,r*2,red)
    block(s*x,s*b,2*r+.15,2*r+.15,e,base)
    m.box(x,e-.79,b,.49,.22,.49,dark)
    m.beam([x,e-.81,b],[x,e-.37+roof.wing*(Math.abs(x)/roof.hw)**4.5,b+over-.15],.19,.21,red)
    corbel(n,x,e-.17,b,rich,rich&&i===0)
    if(upper)m.beam([x,upper-1.02,b],[x,upper-.92,b+2.18],.19,.22,red)
    if(i===bays)continue
    const u=x+pitch/2,span=pitch-r*2
    n.panel('beamPaint',u,e-.44,b+.208,span,.386,0xffdda9,[0,0,2,1])
    if(upper)n.panel('beamPaint',u,upper-.26,b+.233,span,.32,paper,[0,0,2,1])
    function bay(y,top,window){
      const sill=window?y+1:top
      for(const out of [m,far]){
        out.box(u,(sill+y)/2,b,span+.04,sill-y,.186,lime,'lime')
        if(window)out.box(u,(sill+top)/2,b,span,top-sill,.078,paper,'paper')
      }
      if(window){
        m.box(u,sill,b,span,.132,.26,dark)
        for(const t of both){
          n.face(t>0?face:2-face)
          screen(n,t*u,(sill+top)/2,t*b+.055,span,top-sill,low?4:6,low||!rich||s<0||t<0?1:2)
        }
        n.face(face)
      }
      block(s*u,s*b,span+.04,.23,top,y)
    }
    if(upper)bay(upper,e-.71,true)
    const door=Math.abs(u)<.01&&(s>0||through)
    if(door){
      const lintel=Math.min(head,base+4.11)
      if(head>lintel){
        m.box(u,(head+lintel)/2,b,span,head-lintel,.18,red)
        n.panel('beamPaint',u,(head+lintel)/2,b+.094,span-.16,head-lintel-.09,paper,[0,0,2,1])
      }
      m.box(u,lintel-.08,b,span,.16,.26,dark)
      block(0,s*b,span,.26,head,lintel-.16)
      if(!gallery)for(const t of both){
        const a=t*(span/2-.052)
        m.box(a,(lintel+base)/2,b,.105,lintel-base,.25,dark)
        if(s>0)silkLamp(n,a,lintel-.087,b+.41,rich?1.08:.77)
      }
    }else if(!(s>0&&gallery)){
      bay(base,head+.1,!gallery&&(s>0||through||i%2===1))
    }
  }
  for(const out of [m,n,far])out.face()
}

export function regaliaHouse(batch,l){
  function place(writer){
    const face=(turn=0)=>writer.face((l.side+turn)%4,l.x,l.z)
    face()
    return {...writer,face}
  }
  function block(u,v,w,d,h,min=0,roof){
    const [x,z]=regaliaPoint(l,u,v),turn=!!(l.side%2)
    batch.contacts.push({owner:l.id,x,z,w:(turn?d:w)/2,d:(turn?w:d)/2,h,min,roof:roof&&{...roof,side:turn}})
  }
  const m=place(batch.m),n=place(batch.n),far=place(batch.far)
  const work={m,n,far,block,low:batch.low}
  const {w,d,roof,skirt,deck:[base,upper],bays,pitch}=l
  plinth(work,l)
  for(const r of [roof,skirt]){
    if(!r)continue
    const {hw,hd,eave,rise,collar}=r
    for(const out of [m,far])tiledRoof(out,hw*2,hd*2,rise,out===far?'house':l.rich?'jade':'slate',
      eave,0,collar?.map(v=>v*2),false,0,0,false,0,r,hw-w/2)
    block(0,0,hw*2,hd*2,eave+rise,eave-.43,r)
  }
  if(upper)loft(work,l)
  const e=roof.eave
  for(const s of both){
    elevation(work,l,s)
    const x=s*w/2
    m.box(x,e-.42,0,.38,.43,d+.3,jade)
    if(!l.gallery){
      for(const out of [m,far]){
        out.box(x,(e+base)/2,0,.19,e-base,d-.22,lime,'lime')
        out.box(x,base+.31,0,.28,.62,d-.22,stone,'stone')
        out.box(x,base+.69,0,.31,.14,d-.22,red)
      }
      block(x,0,.31,d,e,base)
    }
  }
  for(let i=1;i<bays;i++){
    const x=i*pitch-w/2
    m.box(x,e-.59,0,.27,.39,d+.44,dark)
    if(l.rich){
      const peak=e+roof.rise*Math.min(1,(roof.hw-Math.abs(x))/(roof.hip*roof.hd))
      const tie=Math.min(e+1.62,peak-.54)
      m.box(x,tie,0,.22,.26,d*.46,jade)
      for(const s of both){
        m.box(x,(tie+e-.59)/2,s*d*.19,.22,tie-e+.59,.22,red)
        m.beam([x,e-.56,s*(d/2-.18)],[x,tie,s*d*.19],.17,.19,elm)
      }
    }
    for(const s of both)n.beam([x,e-.67,s*(d/2-1.1)],[x,e-1.44,s*d/2],.15,.17,red)
  }
  regaliaRooms(work,l)
}
