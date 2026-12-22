import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'
import {wheel} from '../architecture/landmarks.js'
import {scrollWallKit} from './scrollEstateKits.js'
import {registryStation} from './registryWardPlan.js'

const oak=0x523326,elm=0x91613b,pine=0x35564e,red=0x933d2d,stone=0x988d7a
const reed=0xb99864,paper=0xead9b4,lime=0xd7c7ab,both=[-1,1]

function workBay(m,n,block,l){
  const {x,kind}=registryStation(l,0)
  if(kind==='bag'){
    for(const t of both){
      m.box(x,1.37,t*1.18,.13,2.42,.13,oak)
      m.box(x,.23,t*1.18,1.05,.14,.28,elm)
    }
    m.box(x,2.45,0,.21,.17,2.68,elm)
    for(let i=-1;i<=1;i++){
      const z=i*.73
      n.beam([x,2.44,z],[x,1.85,z],.035,.035,reed)
      m.box(x,1.49,z,.34,.75,.55,i?pine:red,'loom')
      n.box(x,1.76,z,.36,.065,.59,reed,'reed')
      n.box(x,1.53,z,.38,.22,.13,paper,'paper')
    }
    block(x,0,1.06,2.66,2.54,.16)
    return
  }
  const y=table(m,x,.16,0,1.34,2.28,kind==='tea')
  if(kind==='tea'){
    teaService(n,x,y,0)
    for(const s of both){
      const u=x+s*.95
      m.box(u,.62,0,.39,.12,1.57,elm)
      for(const t of both)m.box(u,.36,t*.64,.24,.44,.13,oak)
      block(u,0,.39,1.57,.68,.16)
    }
  }else if(kind==='seal'){
    for(let i=-2;i<=2;i++){
      const z=i*.41
      m.box(x-.27,y+.084,z,.55,.17,.33,red)
      n.box(x-.27,y+.175,z,.25,.019,.16,paper,'paper')
      n.lathe(x+.27,y,z,[[.115,0],[.115,.12],[.062,.14],[.07,.21],[0,.21]],reed,'stone',8)
    }
  }else{
    for(const t of both){
      m.box(x,1.04,t*.94,1.25,.18,.12,oak)
      for(let j=-4;j<=4;j++)n.box(x+j*.12,1.2,t*.94,.047,.33,.047,elm)
    }
    for(let j=-4;j<=4;j++)m.beam([x+j*.12,1.21,-.94],[x-j*.12,1.16,.94],.04,.04,j%2?red:reed,'loom')
  }
  block(x,0,1.34,2.28,kind==='thread'?1.37:1.19,.16)
}

// L-shaped passage. The return has a real portal, including separate
// footings, folded shutters and a lintel. No rear door or hidden side wall.
export function cornerKit(art,l){
  const {w,d,h,roof:r,hand,pitch,name}=l,a=w/2,b=d/2
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  function solid(x,z,width,depth,base,cap,col,layer='wood'){
    for(const out of [m,far])out.box(x,(base+cap)/2,z,width,cap-base,depth,col,layer)
    block(x,z,width,depth,cap,Math.max(0,base))
  }
  for(const out of [m,far])tiledRoof(out,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,r,l.over)
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.24,r)
  solid(0,0,w+.48,d+.48,-.35,.16,stone,'stone')
  solid(0,-b,w,.18,.16,h-.18,lime,'lime')
  solid(-a*hand,0,.18,d,.16,h-.18,lime,'lime')
  const head=h-.42
  for(const t of both){
    solid(0,t*b,w+.38,.34,head,h,oak)
    solid(t*a,0,.23,d,head,h,oak)
    for(const u of [-a,-pitch/2,pitch/2,a]){
      m.lathe(u,.16,t*b,[[.2,0],[.2,.14],[.14,.24],[.12,h-.34]],oak,'wood',8)
      far.box(u,h/2,t*b,.27,h,.27,oak)
      block(u,t*b,.4,.4,h)
      if(t===1)corbel(n,u,h-.23,b-.35,true,false)
    }
    const x=a*hand,z=t*1.38
    solid(x,z,.26,.26,.16,head,pine)
    solid(x,(z+t*b)/2,.18,b-1.38,.16,head,lime,'lime')
    solid(x-.39*hand,z,.72,.09,.16,2.96,elm)
    for(const y of [.52,2.62])n.box(x-.39*hand,y,z,.71,.071,.13,oak)
    const kind=l.front[t+1],u=t*pitch
    if(kind==='O')continue
    const cap=kind==='W'?head:1.12
    if(kind==='R'){
      solid(u,b,pitch-.24,.19,.96,cap,elm)
      for(let j=-2;j<=2;j++)m.box(u+j*.39,.56,b,.08,.8,.08,oak)
      block(u,b,pitch-.24,.19,.96,.16)
    }else{
      solid(u,b,pitch-.24,.19,.16,1.07,kind==='W'?lime:elm,kind==='W'?'lime':'wood')
      solid(u,b,pitch-.21,kind==='W'?.24:.68,1.07,1.17,oak)
      if(kind==='W'){
        solid(u,b,pitch-.24,.09,1.17,cap,paper,'paper')
        screen(n,u,(cap+1.17)/2,b+.05,pitch-.24,cap-1.17,8,2)
      }
    }
  }
  solid(a*hand,0,.26,2.76,2.96,3.13,pine)
  n.face(hand>0?1:3)
  screen(n,0,(head+3.13)/2,a,2.51,head-3.13,9,1)
  n.face(0)
  solid(0,b,pitch,.2,2.99,3.15,pine)
  screen(n,0,(head+3.15)/2,b,pitch-.24,head-3.15,10,1)
  rafterEnds(n,w,b,h,l.over,r.wing,true)
  silkLamp(n,-hand*pitch/2,3.12,b+.36,.66)
  for(const s of both)m.box(s*pitch/2,h-.22,0,.24,.34,d,oak)
  workBay(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}

// The two returns share a tiled coping. A parked handcart has its own
// axle, lifting handles, tied load and collision clear of the central lane.
export function loadingWall(art,cart){
  const kit=scrollWallKit(art,4.3,cart?2.27:2.06,!cart)
  for(const g of [kit.body,kit.detail,kit.shell])g.name=cart?'装车天井·货车':'装车天井·花窗'
  if(!cart)return kit
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const out of [m,far]){
    out.box(.54,.69,1.41,1.78,.15,1.2,elm)
    out.box(.54,1.07,1.41,1.52,.61,1.09,reed,'reed')
    out.box(.54,.57,1.41,.15,.16,1.91,oak)
  }
  for(const t of both){
    const z=1.41+t*.78
    wheel(m,[.54,.57,z],.52,.11,false,10)
    m.beam([.36,.58,1.41+t*.42],[-1.94,.32,1.41+t*.45],.106,.11,oak)
    m.box(-1.21,.19,1.41+t*.44,.11,.4,.11,elm)
    n.box(.54+t*.49,1.07,1.41,.08,.64,1.12,oak)
    for(const s of both)n.box(.54+t*.71,1,1.41+s*.58,.08,.64,.08,elm)
    n.box(.54,1.23,1.41+t*.58,1.6,.1,.09,elm)
  }
  kit.contacts.push([.54,1.41,1.78,1.93,1.4],[-1.16,1.41,1.68,1.06,.61])
  for(const [tier,out] of [['body',m],['detail',n],['shell',far]])
    kit[tier].add(...out.finish('装车天井').children)
  return kit
}
