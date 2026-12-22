import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds,railPattern} from '../architecture/joinery.js'
import {wineRooms} from './wineAvenueRooms.js'
import {nightFront} from './wineAvenueArt.js'

const red=0x923926,oak=0x543022,elm=0x97603d,pine=0x2f5451,stone=0x928777
const lime=0xdbc7a5,paper=0xffdfa8,both=[-1,1]

// Two flights on the same stringer line leave a cross aisle on every floor.
// Upper treads are suspended. A full-depth second stack would fill the
// headroom above the first flight as the player reached its upper half.
function loft(m,n,far,block,l,i){
  const {w,d,deck,stair}=l,a=w/2,b=d/2,y=deck[i],base=deck[i-1]
  const z=1.13-b,half=.75,r=2.79
  function floor(left,right,back,front){
    const x=(left+right)/2,v=(back+front)/2
    m.box(x,y-.106,v,right-left,.212,front-back,elm)
    block(x,v,right-left,front-back,y,y-.212)
  }
  floor(-a,a,-b,z-half)
  floor(-a,a,z+half,b)
  floor(-a,-r,z-half,z+half)
  floor(r,a,z-half,z+half)
  function rail(x,v,w,d){
    for(const h of [.14,.94])m.box(x,y+h,v,w+.12,.105,d+.12,red)
    const count=Math.ceil((w+d)/.45)
    for(let j=0;j<=count;j++){
      const f=j/count-.5,post=j%4===0||j===count
      n.box(x+f*w,y+.52,v+f*d,post?.102:.062,post?1.06:.8,post?.102:.062,post?oak:elm)
    }
    block(x,v,w+.13,d+.13,y+1.03,y)
  }
  for(const t of both){
    rail(t*a,0,0,d)
    rail(0,t*b,w,0)
    const v=z+half*t
    rail(0,v,2*r,0)
    m.beam([-stair*r,base+.94,v],[stair*r,y+.94,v],.12,.12,oak)
    for(let j=0;j<9;j++)n.box(stair*(-r+.31+.62*j),base+.57+.4*j,v,.084,.94,.087,elm)
    block(0,v,2*r,.12,y,base)
    for(const out of [m,far]){
      out.box(0,y-.22,t*b,w+.43,.41,.37,pine)
      out.box(t*a,y-.22,0,.34,.41,d,oak)
      out.box(0,y-.35,t*(b+.25),w+.5,.1,.17,red)
    }
    far.box(0,y+.5,t*b,w,1,.16,elm)
    far.box(t*a,y+.5,0,.16,1,d,elm)
  }
  if(i===l.levels-1)rail(-stair*r,z,0,2*half)
  for(let j=0;j<18;j++){
    const x=stair*(-r+.31*(j+.5)),h=base+.2*(j+1)
    m.box(x,h-.091,z,.31,.182,2*half,elm)
    n.box(x-stair*.129,h-.038,z,.056,.076,2*half,oak)
    block(x,z,.31,2*half,h,h-.19)
  }
  for(const t of both)m.beam([-stair*r,base,z+t*.58],[stair*r,y-.13,z+t*.58],.16,.18,oak)
  for(let j=0;j<l.front.length;j++){
    const left=l.posts[j],right=l.posts[j+1]
    railPattern(n,(left+right)/2,y,b+.08,right-left,l.levels===3)
  }
}

function elevation(m,n,far,block,l,t){
  const {w,d,deck,h,roof,over,posts}=l,b=d/2,row=t>0?l.front:l.rear
  const high=deck.length>1,head=high?deck[1]-.46:h-.53
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.29,b,w+.33,.48,.34,high?pine:oak)
    out.box(0,h-.39,b+.19,w+.4,.112,.12,high?red:elm)
  }
  block(0,t*b,w+.36,.42,h,h-.53)
  rafterEnds(n,w,b,h,over,roof.wing,high)
  for(let j=0;j<=row.length;j++){
    const x=posts[j],u=t*x
    m.lathe(u,.16,b,[[.22,0],[.22,.106],[.167,.18],[.154,.25]],stone,'stone',8)
    m.lathe(u,.41,b,[[.143,0],[.12,h-.48]],high?red:oak,'wood',8)
    far.box(u,h/2,b,.26,h,.26,high?red:oak)
    block(x,t*b,.42,.42,h)
    if(high||!j||j===row.length)corbel(n,u,h-.18,b-.34,high,false)
    if(j===row.length)break
    const pitch=posts[j+1]-x,v=x+pitch/2,k=t*v,kind=row[j],span=pitch-.22
    for(let i=1;i<deck.length;i++){
      if(t>0&&(kind==='D'||!['actor','inn','red'].includes(l.use)))continue
      const lo=deck[i]+1,hi=(deck[i+1]??h)-.49
      m.box(k,(lo+hi)/2,b,span,hi-lo,.1,paper,'paper')
      screen(n,k,(lo+hi)/2,b+.055,span,hi-lo,7,1)
      far.box(k,(lo+hi)/2,b,pitch,hi-lo,.11,lime)
      block(v,t*b,span,.13,hi,lo)
    }
    if(kind==='D'||kind==='O')continue
    const counter=kind==='C',cap=counter?1.07:kind==='L'?1.2:head
    m.box(k,(cap+.16)/2,b,span,cap-.16,.19,counter?elm:lime,counter?'wood':'lime')
    m.box(k,cap,b,span,.11,counter?.57:.26,oak)
    if(kind==='L'){
      m.box(k,(head+cap)/2,b,span,head-cap,.11,paper,'paper')
      screen(n,k,(head+cap)/2,b+.06,span,head-cap,7,1)
    }
    const top=counter?cap+.055:head
    far.box(k,top/2,b,pitch,top,.19,counter?elm:lime)
    block(v,t*b,span,counter?.57:.26,top,.16)
  }
  for(const out of [m,n,far])out.face(0)
}

export function wineAvenueKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const {name,w,d,deck,h,roof:r,over}=l,a=w/2,b=d/2,head=deck[1]??h
  for(const out of [m,far]){
    const close=out===m
    tiledRoof(out,2*r.hw,2*r.hd,r.rise,close&&l.stair?'slate':'house',h,0,null,false,0,0,false,0,
      close?r:{hip:r.hip||.06,wing:r.wing,tint:r.tint,sweep:r.sweep},over)
    out.box(0,-.14,0,w+.52,.6,d+.52,stone,'stone')
  }
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.26,r)
  block(0,0,w+.52,d+.52,.16)
  for(const t of both){
    elevation(m,n,far,block,l,t)
    // The end opening is independent of the number of facade bays.
    for(const k of both){
      const len=b-1.08,v=k*(b+1.08)/2
      for(const out of [m,far])out.box(t*a,head/2,v,.2,head,len,lime,'lime')
      m.box(t*a,head/2,1.08*k,.28,head,.16,red)
      block(t*a,v,.28,len+.16,head)
    }
    m.box(t*a,head-.32,0,.31,.43,d,oak)
    block(t*a,0,.31,d,head,head-.54)
    m.box(t*(a+.46),.01,0,.4,.14,1.96,stone,'stone')
    block(t*(a+.46),0,.4,1.96,.08)
    if(t>0||!l.stair){
      m.box(0,.01,t*(b+.46),l.pitch-.42,.14,.4,stone,'stone')
      block(0,t*(b+.46),l.pitch-.42,.4,.08)
    }
  }
  for(const x of l.posts)m.box(x,h-.28,0,.23,.33,d+.48,oak)
  for(let i=1;i<deck.length;i++)loft(m,n,far,block,l,i)
  wineRooms(m,n,block,l)
  nightFront(m,n,far,l)
  return {body:m.finish(name),detail:n.finish(name+'·陈设'),shell:far.finish(name+'·远景'),contacts}
}
