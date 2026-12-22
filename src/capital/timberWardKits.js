import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {timberStair} from './timberWardPlan.js'
import {timberGoods} from './timberWardGoods.js'

const pine=0x36574e,oak=0x553523,elm=0x935b37,red=0x853728
const stone=0x9e9482,paper=0xe4cd9a,lime=0xc8b89b,both=[-1,1]

function stair(m,n,block,l,i){
  const {half,span,hand,z,x}=timberStair(l,i),y=l.deck[i],top=l.deck[i+1],a=l.w/2,b=l.d/2
  function slab(u,v,w,d){
    m.box(u,top-.1,v,w,.2,d,elm)
    block(u,v,w,d,top,top-.2)
  }
  function guard(u,v,w,d){
    for(const h of [.13,.96])m.box(u,top+h,v,w+.1,.11,d+.1,oak)
    const count=Math.ceil((w+d)/.45)
    for(let j=0;j<=count;j++)n.box(u+w*(j/count-.5),top+.56,v+d*(j/count-.5),.07,.81,.07,elm)
    block(u,v,w+.1,d+.1,top+1.02,top)
  }
  for(const t of both){
    const edge=z+t*span/2
    slab(0,(edge+t*b)/2,l.w,b-t*edge)
    slab(t*(a+half)/2,z,a-half,span)
    m.box(0,top-.19,t*b,l.w+.38,.35,.39,pine)
    m.box(t*a,top-.19,0,.35,.35,l.d,oak)
    guard(0,t*b,l.w,0)
    guard(t*a,0,0,l.d)
    guard(0,edge,2*half,0)
    m.beam([hand*half,y+.19,edge],[-hand*half,top,edge],.14,.19,oak)
    block(0,edge,2*half,.1,top,y)
    for(let j=0;j<4;j++){
      const u=hand*(half-.6-j*1.2)
      n.box(u,y+.2+j*.4,edge,.09,.4+j*.8,.09,oak)
    }
  }
  guard(Math.sign(x)*half,z,0,span)
  for(let j=0;j<16;j++){
    const u=hand*(half-.3*(j+.5)),h=.2*(j+1)
    m.box(u,y+h/2,z,.3,h,span,elm)
    n.box(u+hand*.121,y+h-.022,z,.058,.045,span,oak)
    block(u,z,.3,span,y+h,y)
  }
}

function facade(m,n,far,block,l,t){
  const {w,d,pitch,roof,over,levels}=l,b=d/2,h=roof.eave,row=t>0?l.front:l.rear
  const rich=levels>1||h>4.8,col=rich?red:oak,head=l.deck[1]?l.deck[1]-.35:h-.48
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.26,b,w+.34,.45,.38,col)
    out.box(0,h-.36,b+.12,w+.39,.19,.22,rich?pine:elm)
  }
  block(0,t*b,w+.34,.4,h,h-.5)
  rafterEnds(n,w,b,h,over,roof.wing,rich)
  for(let i=0;i<=row.length;i++){
    const u=i*pitch-w/2,x=u*t
    m.lathe(x,.16,b,[[.196,0],[.2,.12],[.144,.24],[.144,.27]],stone,'stone',8)
    m.lathe(x,.43,b,[[.142,0],[.128,h-.52]],col,'wood',8)
    far.box(x,h/2,b,.27,h,.27,col)
    block(u,t*b,.39,.39,h)
    if(rich||i===0||i===row.length)corbel(n,x,h-.21,b-.35,rich,false)
    if(i===row.length)continue
    const kind=row[i],v=u+pitch/2,k=t*v,width=pitch-.24
    // The front of the upper loggia stays open to the street. Rear
    // lattice faces the back stair, above its handrail.
    if(t<0&&kind==='W')for(let j=1;j<levels;j++){
      const y=l.deck[j]+1.03,height=(l.deck[j+1]??h)-y-.43
      m.box(k,y+height/2,b,width,height,.12,paper,'paper')
      screen(n,k,y+height/2,b+.063,width,height,7,1)
      block(v,t*b,width,.13,y+height,y)
    }
    if(kind==='D'){
      if(t>0&&i===(row.length-1)/2){
        silkLamp(n,k-pitch/2,head+.1,b+.38,.75)
        if(levels>1)silkLamp(n,k+pitch/2,head+.1,b+.38,.75)
      }
      continue
    }
    const rail=kind==='R',sill=kind==='S',cap=rail?1.03:sill?1.08:kind==='W'?1.14:head
    if(rail){
      m.box(k,.34,b,width,.13,.16,elm)
      for(let j=-2;j<=2;j++)n.box(k+j*width/5,.69,b,.08,.71,.08,col)
    }else{
      m.box(k,(cap+.16)/2,b,width,cap-.16,.17,sill?elm:lime,sill?'wood':'lime')
      if(kind==='W'){
        m.box(k,(head+cap)/2,b,width,head-cap,.09,paper,'paper')
        screen(n,k,(head+cap)/2,b+.05,width,head-cap,7,rich?2:1)
      }
    }
    m.box(k,cap,b,width,.11,sill?.65:.22,oak)
    const high=rail||sill?cap+.06:head
    block(v,t*b,width,sill?.65:.22,high,.16)
    far.box(k,high/2,b,pitch,high,.19,rail||sill?elm:lime,rail||sill?'wood':'lime')
  }
  for(const out of [m,n,far])out.face(0)
}

export function timberWardKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...part)=>contacts.push(part)
  const {roof:r,w,d,levels,name,deck,ends}=l,a=w/2,b=d/2,h=r.eave
  tiledRoof(m,2*r.hw,2*r.hd,r.rise,levels>1?'slate':'house',h,0,null,false,0,0,false,0,r,l.over)
  tiledRoof(far,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,
    {hip:r.hip||.06,wing:r.wing,tint:r.tint})
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.27,r)
  for(const out of [m,far])out.box(0,-.08,0,w+.5,.48,d+.5,stone,'stone')
  block(0,0,w+.5,d+.5,.16)
  const start=frameEnd(m),farStart=frameEnd(far)
  for(const t of both){
    facade(m,n,far,block,l,t)
    if(!ends){
      const cap=deck[1]??h
      for(const out of [m,far]){
        out.box(t*a,.4,0,.3,.5,d,stone,'stone')
        out.box(t*a,(cap+.65)/2,0,.18,cap-.65,d,lime,'lime')
      }
      block(t*a,0,.3,d,cap)
    }
    for(let i=1;i<levels;i++){
      far.box(0,deck[i]+.32,t*b,w,1.32,.19,elm)
      far.box(t*a,deck[i]+.32,0,.21,1.32,d,elm)
      if(l.use==='home'||l.use==='bunks'||l.use==='lacquer'){
        const y=deck[i]+1.01,height=h-y-.44
        m.box(t*a,y+height/2,0,.11,height,d,paper,'paper')
        n.face(t>0?1:3)
        screen(n,0,y+height/2,a+.06,d,height,14,1)
        n.face(0)
        block(t*a,0,.12,d,y+height,y)
      }
    }
  }
  for(let i=0;i<=l.front.length;i++)m.box(i*l.pitch-a,h-.29,0,.2,.34,d+.39,oak)
  for(let i=0;i<levels-1;i++)stair(m,n,block,l,i)
  const limits=frameEnd(m,start),shell=frameEnd(far,farStart)
  timberGoods(m,n,block,l)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·木作'),shell:far.finish(name+'·远景'),contacts},h,limits,shell)
}
