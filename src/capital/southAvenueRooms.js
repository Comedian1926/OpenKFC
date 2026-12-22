import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,screen,rafterEnds} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {hanging,porcelain,table,teaService} from '../architecture/shops.js'
import {basket} from '../architecture/fruitReturn.js'
import {earthenPot,stove} from '../architecture/fireside.js'
import {bambooPillow} from './household.js'
import {books,wares} from './wares.js'
import {scroll} from './zhouPaper.js'

const sides=[-1,1],oak=0x492d24,elm=0x91573a,red=0x8c3426,jade=0x395f58
const gold=0xc89c5a,lime=0xd5be98,stone=0x928678,base=.13,deck=3.73
const profiles={
  terrace:{hip:.86,wing:.92,sweep:.36,tint:0x526b6c,crown:true},
  turn:{hip:0,wing:0,gable:'round',local:true,lined:true,tint:0x777369},
  silk:{hip:.24,wing:.44,sweep:.14,tint:0x6b7774},
  tea:{hip:1,wing:.72,sweep:.25,tint:0x577070},
  fruit:{hip:.13,wing:.17,tint:0x897a69},
  jars:{hip:.46,wing:.36,tint:0x78766d}
}

// A recessed upper range leaves a full-width open terrace. The innkeeper
// and tea benches face one another under it. The stair climbs transversely
// behind the counter, entirely inside the cut-out in the sleeping floor.
function lodging({m,n,block,both,wall,window,a,b,h}){
  const start=-5.4,end=.36,edge=-1.25
  function panel(l,r,z,t){
    const x=(l+r)/2,v=(z+t)/2
    both(x,deck-.12,v,r-l,.24,t-z,elm)
    block(x,v,r-l,t-z,deck,deck-.24)
  }
  panel(-a,a,edge,b)
  panel(-a,start,-b,edge)
  panel(end,a,-b,edge)
  for(let i=0;i<18;i++){
    const x=start+.32*(i+.5),y=base+.2*(i+1)
    m.box(x,(y+base)/2,-2.47,.32,y-base,2.34,elm)
    n.box(x,y-.035,-2.47,.35,.07,2.36,oak)
    block(x,-2.47,.32,2.34,y)
  }
  m.beam([start,base+.91,edge],[end,deck+.91,edge],.1,.12,elm)
  for(let i=0;i<9;i++){
    const x=start+.16+.64*i
    m.box(x,base+.63+.4*i,edge,.1,.96,.11,oak)
  }
  block((start+end)/2,edge,end-start,.15,deck+.98,base)
  function rail(x,z,w,d){
    for(const y of [.17,.84,.98])both(x,deck+y,z,w,.1,d,red)
    const count=Math.ceil(Math.max(w,d)/.41)
    for(let i=0;i<=count;i++){
      const t=i/count-.5,size=i%3?.057:.108
      n.box(x+(w>d?w*t:0),deck+.48,z+(w>d?0:d*t),size,.97,size,elm)
    }
    block(x,z,w,d,deck+1.04,deck)
  }
  rail(0,b,2*a,.14)
  rail((start+end)/2,edge,end-start,.14)
  wall(0,-b,2*a,.18,h)
  for(const s of sides){
    rail(s*a,2.45,.14,2.5)
    wall(s*a,-1.25,.18,4.9,h)
    wall(s*a,2.45,.18,2.5,deck-.22)
    const x=s*6
    window(x,1.2,3,deck,h-.33)
    // Two short bed screens stop shy of the doors onto the terrace.
    wall(s*4.16,.18,.15,2.04,h-.33,deck)
    m.box(x,deck+.25,.09,2.38,.5,1.59,elm)
    m.box(x,deck+.55,.09,2.34,.1,1.56,s<0?jade:red,'loom')
    bambooPillow(n,x+.84*s,deck+.6,.07)
    block(x,.09,2.38,1.59,deck+.71,deck)
    both(0,deck-.32,s*b,15.39,.36,.3,red)
    silkLamp(m,4.5*s,deck-.35,b+.3,.87)
    silkLamp(n,4.5*s,h-.41,1.56,1.26)
  }
  const y=table(m,3.5,base,1.5,4.1,1.14,true)
  block(3.5,1.5,4.1,1.14,y+.42)
  books(n,2.2,1.5,5,y)
  teaService(n,4.81,y,1.5)
  table(m,-3.7,base,1.34,2.34,1.07,true)
  teaService(n,-3.7,y,1.34)
  block(-3.7,1.34,2.34,1.07,y+.29)
  for(const s of sides){
    m.box(-3.7,.38,1.34+s*.94,2.13,.5,.37,elm)
    block(-3.7,1.34+s*.94,2.13,.37,.63)
  }
}

// The street and yard doors are one whole bay apart. A continuous display
// wall turns the reader past a mounting desk, then the rear bookcases.
function bookshop({m,n,block,window,wall,a,b,h}){
  for(const s of sides){
    wall(s*a,0,.18,2*b,h)
    for(const u of [-3.75,1.25,3.75])window(s*u,s*b,2.5,base,h-.32)
    wall(s*2.5,-s*1.84,.13,2.54,3.52)
    const x=s*3.75,y=table(m,x,base,s*.53,1.79,2.8)
    block(x,s*.53,1.79,2.8,y+.55)
    for(let j=-1;j<=1;j++)books(n,x,s*.53+j*.71,4+s*j*2,y)
  }
  for(const s of sides){
    const x=s*1.25,z=s*1.97
    m.box(x,1.59,z+s*.41,2.22,2.92,.1,oak)
    for(const t of sides)m.box(x+t*1.11,1.59,z,.11,2.92,.88,oak)
    block(x,z,2.36,1.01,3.05)
    for(let j=0;j<3;j++){
      m.box(x,.37+.53*j,z,2.36,.082,1.01,elm)
      books(n,x+(j-1)*.69,z-s*.13,3,.411+.53*j)
    }
    n.face(s>0?2:0)
    scroll(n,-1.25,-2.29,2.32,1.17,1.31,s+1)
    n.face(0)
  }
}

// Two tailoring bays share a measuring rail. The covered cross-aisle
// runs the length of the front, with both ends open to the side lanes.
function silks({m,n,block,wall,both,a,b,h}){
  wall(0,-b,2*a,.18,h)
  wall(0,-1.73,.19,1.94,h-.28)
  both(0,h-.61,.33,2*a,.22,.26,red)
  for(const s of sides){
    wall(s*a,-1.25,.16,2.9,h)
    const x=s*3.15,y=table(m,x,base,-.65,4.72,1.15,true)
    block(x,-.65,4.72,1.15,y+.47)
    for(let j=0;j<4;j++){
      const u=x+1.17*(j-1.5)
      hanging(n,u,h-.54,-2.37,1.06,2.29+.23*(j%3),j)
      for(let k=0;k<=j;k++)n.box(u,y+.054+k*.108,-.65,.94,.108,.83,[gold,jade,red,0x566489][(k+j)%4],'loom')
    }
    m.box(x,h-.51,-2.36,6.3,.15,.21,elm)
    hanging(m,x*1.5,h-.45,b+.24,2.73,1.35,s>0?0:1,.065,true)
    for(const u of [s*3.15,s*a])m.beam([u,h-1.22,b],[u,h-.41,b+.67],.13,.15,oak)
  }
}

function cornerTea({m,n,block,wall,a,b,h}){
  wall(0,-b,2*a,.18,h)
  wall(-a,0,.18,2*b,h)
  wall(a,-1.96,.18,1.38,h)
  stove(m,-2.28,-1.71)
  for(const s of sides)earthenPot(n,-2.28+s*.59,1,-1.71,.37)
  block(-2.28,-1.71,2.46,1.04,1.52)
  const y=table(m,2.49,base,-1.32,2.24,1.01,true)
  teaService(n,2.49,y,-1.32)
  block(2.49,-1.32,2.24,1.01,y+.3)
  m.box(2.49,.38,-.46,2.01,.5,.34,elm)
  block(2.49,-.46,2.01,.34,.63)
  // The right-hand opening between bench and corner post serves the lane.
  m.box(-2.45,.54,1.25,1.98,.82,1.85,elm)
  block(-2.45,1.25,1.98,1.85,1.34)
  for(const s of sides)teaService(n,-2.45,.95,1.25+s*.42)
  hanging(n,-2.63,h-.41,b+.22,2.21,.92,3,.06,true)
}

// The picking table returns around a sorting well. Empty hampers load
// from the open end under a slatted drying loft against the rear wall.
function fruit({m,n,block,wall,b,h}){
  wall(0,-b,6.6,.18,h)
  for(const [x,z,w,d,y] of [[-1.65,1.37,2.81,.88,.79],[-.68,-.39,.87,2.64,.94]]){
    m.box(x,(y+base)/2,z,w,y-base,d,elm)
    block(x,z,w,d,y+.33)
    for(let k=-1;k<=1;k++)
      basket(n,x+(w>d?k*.85:0),z+(w>d?0:k*.83),.362,.16,k+1,y)
  }
  for(const s of sides){
    m.box(s*3.18,1.41,-.78,.14,2.56,.16,oak)
    block(s*3.18,-.78,.14,.16,2.69)
    m.box(0,2.53,-1.4+s*.63,6.54,.14,.15,oak)
    m.beam([s*3.18,1.97,-.78],[s*2.67,2.49,-.78],.12,.13,elm)
  }
  for(let j=-12;j<=12;j++)m.box(j*.258,2.63,-1.4,.21,.064,1.38,elm)
  block(0,-1.4,6.54,1.41,2.67,2.46)
  for(let i=-3;i<=3;i++){
    const x=i*.84
    n.lathe(x,2.662,-1.36,[[.22,0],[.35,.38],[.32,.38],[.2,.04],[0,.04]],gold,'reed',10)
    n.lathe(x,3.01,-1.36,[[.35,0],[.35,.038]],oak,'wood',10)
  }
  hanging(m,-1.65,h-.37,b+.19,2.94,.64,2,.051,true)
}

function porcelainAisle({m,n,block}){
  // A pair of double-sided trestles can be browsed from either lane.
  for(const s of sides){
    const x=s*2.8
    for(const j of [-1,1])m.box(x+j*.99,1.24,0,.14,2.22,.71,oak)
    block(x,0,2.28,.92,2.55)
    for(let j=0;j<3;j++){
      const y=.51+.74*j
      m.box(x,y,0,2.28,.1,.92,elm)
      for(let k=-1;k<=1;k++)porcelain(n,x+k*.64,y+.05,0,.145,.31+.09*((j+k+1)%3),
        [0xd2cbaa,0x678e87,0x454d47][(k+j+1)%3])
    }
  }
}

const fittings={terrace:lodging,turn:bookshop,silk:silks,tea:cornerTea,fruit,jars:porcelainAisle}
export function southAvenueKit(art,{use,w,d,bays,eave:h,rise,front,trade}){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const both=(...args)=>{m.box(...args);far.box(...args)}
  const a=w/2,b=d/2,inn=use==='terrace',timber=inn?red:oak
  const over=.72,shift=inn?-1.25:0,lip=b+2*shift
  const roof={...profiles[use],hw:a+over,hd:b+over+shift,eave:h,rise}
  for(const out of [m,far]){
    const form=out===far?{...roof,crown:false,gable:null}:roof
    tiledRoof(out,2*roof.hw,2*roof.hd,rise,out===m&&(inn||use==='tea')?'slate':'house',
      h,0,null,false,shift,0,false,0,form,over)
    out.face(0)
  }
  block(0,shift,2*roof.hw,2*roof.hd,h+rise,h-.42,roof)
  both(0,-.045,0,w+.36,.35,d+.36,stone,'stone')
  block(0,0,w+.36,d+.36,base)
  function wall(x,z,width,depth,top,y=base){
    both(x,(y+top)/2,z,width,top-y,depth,lime,'lime')
    m.box(x,y+.23,z,width+.038,.46,depth+.038,stone,'stone')
    block(x,z,width+.04,depth+.04,top,y)
  }
  function window(x,z,width,y,top){
    const mid=(y+top)/2+.18
    both(x,(y+top)/2,z,width,top-y,.16,timber)
    block(x,z,width,.28,top,y)
    for(const s of sides){
      m.box(x,mid,z+s*.097,width-.25,1.56,.05,0xdabb87,'paper')
      screen(n,x,mid,z+s*.137,width-.29,1.54,7,1)
    }
  }
  function post(x,z,top){
    both(x,top/2,z,.24,top,.24,timber)
    block(x,z,.24,.24,top)
    block(x,z,.4,.4,.41)
    m.box(x,.27,z,.4,.28,.4,stone,'stone')
    columnBase(n,x,base,z,inn)
    m.box(x,top-.48,z,.48,.26,.54,jade)
    m.box(x,top-.29,z,.78,.14,.72,elm)
  }
  for(let j=0;j<=bays;j++){
    const x=w*(j/bays-.5)
    if(use==='silk'&&j===2)continue
    post(x,-b,h)
    post(x,b,inn?deck:h)
    if(inn){
      both(x,(h+deck)/2,lip,.24,h-deck,.24,red)
      block(x,lip,.24,.24,h,deck)
    }
    m.box(x,h-.19,shift,.21,.26,d+2*shift+1.06,elm)
    corbel(n,x,h-.17,lip,false,false)
  }
  for(const v of [-b,lip]){
    both(0,h-.29,v,w+.36,.38,.32,timber)
    block(0,v,w+.36,.32,h,h-.48)
  }
  rafterEnds(n,w,lip,h,over,roof.wing,false)
  fittings[use]({m,n,block,both,wall,window,a,b,h})
  const y=(inn?deck:h)-.48
  for(const s of sides){
    const x=front+.89*s
    m.box(x,y+.16,b+.18,.085,.3,.49,oak)
    m.box(x,y,b+.36,.07,.38,.11,gold)
  }
  m.box(front,y,b+.34,2.19,.67,.12,oak)
  m.panel('plaque',front,y,b+.404,2.02,.54,0xffffff,art.label(trade,wares[trade][1]))
  block(front,b+.31,2.19,.24,y+.335,y-.335)
  if(!inn)for(const s of sides)silkLamp(m,s*(a-.25),h-.33,b+.39,use==='fruit'?.73:.91)
  return {body:m.finish(use),detail:n.finish(use+'/detail'),shell:far.finish(use+'/shell'),contacts}
}
