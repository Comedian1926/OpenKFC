import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {waterGateStair} from './waterGateWardPlan.js'
import {waterGateGoods} from './waterGateWardGoods.js'

const oak=0x593521,elm=0x97633e,pine=0x335853,red=0x963e29
const stone=0x928979,lime=0xd2c3a5,paper=0xe4d3ab,both=[-1,1]

// The long stair occupies the right aisle, with a full-width landing at
// either end. Keep the upper centreline free all the way to the front rail.
function gallery(m,n,far,block,l){
  const [base,y]=l.deck,{x,span,run}=waterGateStair(l),a=l.w/2,b=l.d/2
  function floor(u,v,w,d){
    m.box(u,y-.105,v,w,.21,d,elm)
    block(u,v,w,d,y,y-.21)
  }
  function rail(u,v,w,d){
    for(const h of [.14,.95])m.box(u,y+h,v,w+.12,.11,d+.12,oak)
    const count=Math.ceil((w+d)/.48)
    for(let j=0;j<=count;j++)n.box(u+w*(j/count-.5),y+.55,v+d*(j/count-.5),.075,.82,.075,elm)
    block(u,v,w+.12,d+.12,y+1.01,y)
  }
  for(const t of both){
    floor(0,t*(b+run/2)/2,l.w,b-run/2)
    const edge=x+t*span/2,w=a-t*edge
    floor(t*(a-w/2),0,w,run)
    rail(edge,0,0,run)
    rail(0,t*b,l.w,0)
    rail(t*a,0,0,l.d)
    for(const out of [m,far]){
      out.box(0,y-.2,t*b,l.w+.4,.38,.42,pine)
      out.box(t*a,y-.2,0,.39,.38,l.d,oak)
    }
    far.box(0,y+.43,t*b,l.w,1,.14,elm)
    far.box(t*a,y+.43,0,.14,1,l.d,elm)
    m.beam([edge,base+.12,run/2],[edge,y,-run/2],.13,.2,oak)
    block(edge,0,.12,run,y,base)
    for(let j=0;j<4;j++)n.box(edge,base+.2+j*.4,1.8-1.2*j,.1,.4+.8*j,.1,oak)
  }
  rail(x,run/2,span,0)
  for(let i=0;i<16;i++){
    const v=run/2-.3*(i+.5),h=.2*(i+1)
    m.box(x,base+h/2,v,span,h,.3,elm)
    n.box(x,base+h-.024,v+.12,span,.05,.06,oak)
    block(x,v,span,.3,base+h,base)
  }
}

function frontage(m,n,far,block,l,t){
  const {w,d,h,deck,pitch,over,roof}=l,b=d/2,row=t>0?l.front:l.rear
  const head=deck[1]?deck[1]-.39:h-.48,rich=l.levels>1||h>4.9,col=rich?red:oak
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.27,b,w+.35,.47,.36,col)
    out.box(0,h-.32,b+.18,w+.48,.17,.16,rich?pine:elm)
  }
  block(0,t*b,w+.35,.46,h,h-.51)
  rafterEnds(n,w,b,h,over,roof.wing,rich)
  for(let j=0;j<=row.length;j++){
    const u=j*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[.21,0],[.21,.12],[.15,.23],[.15,.27]],stone,'stone',8)
    m.lathe(x,.43,b,[[.148,0],[.127,h-.5]],col,'wood',8)
    far.box(x,h/2,b,.29,h,.29,col)
    block(u,t*b,.41,.41,h)
    if(rich||j===0||j===row.length)corbel(n,x,h-.2,b-.34,rich,false)
    if(j===row.length)continue
    const kind=row[j],v=u+pitch/2,k=t*v,width=pitch-.25
    if(t<0&&deck[1]&&kind!=='R'){
      const low=deck[1]+1,high=h-.49
      m.box(k,(low+high)/2,b,width,high-low,.12,paper,'paper')
      screen(n,k,(low+high)/2,b+.068,width,high-low,8,2)
      block(v,-b,width,.14,high,low)
    }
    if(kind==='D'){
      if(t===1){
        silkLamp(n,k-pitch/2,head+.07,b+.42,.7)
        if(rich)silkLamp(n,k+pitch/2,head+.07,b+.42,.7)
      }
      continue
    }
    if(kind==='O')continue
    const rail=kind==='R',sill=kind==='S',cap=rail?.96:sill?1.05:kind==='B'?head:1.18
    if(rail){
      m.box(k,.32,b,width,.13,.16,elm)
      for(let i=-2;i<=2;i++)n.box(k+i*width/5,.65,b,.078,.65,.08,col)
    }else{
      m.box(k,(cap+.16)/2,b,width,cap-.16,.18,sill?elm:lime,sill?'wood':'lime')
      if(kind==='W'){
        m.box(k,(head+cap)/2,b,width,head-cap,.09,paper,'paper')
        screen(n,k,(head+cap)/2,b+.05,width,head-cap,8,rich?2:1)
      }
    }
    m.box(k,cap,b,width,.11,sill?.69:.22,oak)
    const high=rail||sill?cap+.06:head
    block(v,t*b,width,sill?.69:.22,high,.16)
    far.box(k,high/2,b,pitch,high,.17,rail||sill?elm:lime,rail||sill?'wood':'lime')
  }
  for(const out of [m,n,far])out.face(0)
}

export function waterGateWardKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const {w,d,h,roof:r,deck,name}=l,block=(...o)=>contacts.push(o)
  tiledRoof(m,2*r.hw,2*r.hd,r.rise,deck[1]?'slate':'house',h,0,null,false,0,0,false,0,r,l.over)
  tiledRoof(far,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,
    {hip:r.hip||.04,wing:r.wing,tint:r.tint})
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.27,r)
  for(const out of [m,far])out.box(0,-.105,0,w+.5,.53,d+.5,stone,'stone')
  block(0,0,w+.5,d+.5,.16)
  for(const t of both){
    frontage(m,n,far,block,l,t)
    const x=t*w/2,open=l.front.includes('O')&&!deck[1],cap=open?1.07:deck[1]??h
    for(const out of [m,far]){
      out.box(x,.36,0,.31,.4,d,stone,'stone')
      out.box(x,(cap+.56)/2,0,.18,cap-.56,d,lime,'lime')
    }
    block(x,0,.31,d,cap)
    if(open)m.box(x,cap,0,.27,.1,d,elm)
    if(deck[1]&&['bunk','pillow','store','clerk'].includes(l.use)){
      const lo=deck[1]+1,hi=h-.46
      m.box(x,(lo+hi)/2,0,.13,hi-lo,d,paper,'paper')
      n.face(t>0?1:3)
      screen(n,0,(lo+hi)/2,w/2+.069,d,hi-lo,18,1)
      n.face(0)
      block(x,0,.14,d,hi,lo)
    }
  }
  for(let j=0;j<=l.front.length;j++)m.box(j*l.pitch-w/2,h-.26,0,.23,.38,d+.36,oak)
  if(deck[1])gallery(m,n,far,block,l)
  waterGateGoods(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
