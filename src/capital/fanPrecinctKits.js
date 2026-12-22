import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen,apron} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {fanStair} from './fanPrecinctPlan.js'
import {fanRoom} from './fanPrecinctRooms.js'

const red=0x84352a,elm=0x8c5836,dark=0x4d3023,pine=0x365348,lime=0xd1c09d
const stone=0x988977,paper=0xe6cfa0,ochre=0xc79751,signs=[-1,1],base=.16

// Railings, header beams and stair guards are shared by both render
// distances. A clear gap in the slab matches the full stair run.
function gallery(m,n,far,block,l){
  const {v,run,half,deck}=fanStair,a=l.w/2,b=l.d/2
  function slab(x,z,w,d){
    m.box(x,deck-.115,z,w,.23,d,elm)
    block(x,z,w,d,deck,deck-.23)
  }
  function guard(x,z,w,d){
    for(const h of [.16,.94])m.box(x,deck+h,z,w+.12,.13,d+.12,red)
    block(x,z,w+.12,d+.12,deck+1,deck)
    const count=Math.ceil((w+d)/.47)
    for(let i=0;i<=count;i++){
      const t=i/count-.5
      n.box(x+w*t,deck+.54,z+d*t,.075,.86,.075,elm)
    }
  }
  for(const t of signs){
    const side=v+t*half
    slab(0,(t*b+side)/2,2*run,b-t*side)
    slab(t*(a+run)/2,0,a-run,l.d)
    guard(0,side,2*run,0)
    // Two run-length panels below the rails prevent side entry.
    m.box(0,(base+deck)/2,side,2*run,deck-base,.1,dark)
    block(0,side,2*run,.1,deck,base)
    guard(0,t*b,l.w,0)
    guard(t*a,0,0,l.d)
    for(const out of [m,far]){
      out.box(0,deck-.16,t*b,l.w+.32,.29,.38,pine)
      out.box(t*a,deck-.16,0,.32,.29,l.d,pine)
    }
    far.box(0,deck+.46,t*b,l.w,.97,.17,red)
    far.box(t*a,deck+.46,0,.17,.97,l.d,red)
  }
  guard(-run,v,0,half*2)
  for(let i=0;i<16;i++){
    const step=run/8,x=-run+step*(i+.5),h=base+(i+1)*(deck-base)/16
    m.box(x,(base+h)/2,v,step,h-base,half*2,elm)
    n.box(x-step/2+.031,h-.024,v,.062,.048,half*2,dark)
    block(x,v,step,2*half,h,base)
  }
  // The clerestory springs from two transverse trusses and the opening
  // in the lower roof. All four faces share the same corner posts.
  const [u,q]=l.roof.collar,y=l.eave+l.rise,top=l.crown.eave
  for(const s of signs){
    m.box(s*u,l.eave-.27,0,.32,.37,l.d+.18,red)
    for(const t of signs){
      m.box(s*u,(top+l.eave)/2,t*q,.24,top-l.eave+.26,.24,red)
      m.beam([s*u,l.eave-.19,t*b],[s*u,y-.13,t*q],.19,.2,elm)
    }
  }
  for(let i=0;i<4;i++){
    const w=i%2?q:u,d=i%2?u:q,k=i%2?2:4
    for(const out of [m,n,far])out.face(i)
    for(const out of [m,far]){
      out.box(0,(top+y)/2,d,2*w,top-y,.11,paper,'paper')
      out.box(0,y,d,2*w,.21,.23,pine)
      out.box(0,top-.24,d,2*w+.36,.39,.4,red)
    }
    for(let j=0;j<k;j++){
      const x=(2*j/k-1)*w
      if(j)m.box(x,(top+y)/2,d,.13,top-y,.17,dark)
      screen(n,x+w/k,(y+top-.31)/2,d+.064,2*w/k-.16,top-y-.54,5,1)
      corbel(n,x,top-.19,d,true,false)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

function frame(m,n,far,block,l,t,formal){
  const {w,d,pitch,bays,eave:h,over,roof,crown}=l,b=d/2
  const row=t===1?l.front:l.rear,head=crown?fanStair.deck-.34:h-.52
  for(const out of [m,n,far])out.face(t===1?0:2)
  for(const out of [m,far]){
    out.box(0,h-.31,b,w+.39,.36,.37,formal?pine:dark)
    out.box(0,h-.088,b,w+.48,.13,.3,formal?red:elm)
  }
  block(0,t*b,w,.37,h,h-.52)
  rafterEnds(n,w,b,h,over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u,r=formal?.17:.125
    far.box(x,h/2,b,2*r,h,2*r,formal?red:dark)
    m.lathe(x,base,b,[[r+.058,0],[r+.062,.1],[r+.028,.23],[r,.28]],stone,'stone',8)
    m.lathe(x,base+.26,b,[[r,0],[r*.86,h-base-.4]],formal?red:dark,'wood',10)
    block(u,t*b,r*2+.06,r*2+.06,h,base)
    if(formal||i===0||i===bays)corbel(n,x,h-.17,b-.16,formal,false)
    if(i===bays)continue
    const style=row[i],v=u+pitch/2,k=t*v,span=pitch-2*r+.03
    if(style==='D'){
      if(t>0&&(formal||l.use==='guest')){
        for(const s of signs)silkLamp(n,k+s*pitch/2,head+.12,b+.37,formal?.94:.73)
      }
      continue
    }
    const rail=style==='R',counter=style==='C',blind=style==='B'
    const sill=blind?head:rail?.99:counter?1.04:1.23
    if(rail){
      m.box(k,.35,b,span,.14,.19,elm)
      for(let j=-2;j<=2;j++)n.box(k+j*span/6,.65,b,.076,.67,.076,red)
    }else{
      m.box(k,(base+sill)/2,b,span,sill-base,.18,counter?elm:lime,counter?'wood':'lime')
      if(counter)apron(n,k,.63,b+.097,span-.12,false)
      if(style==='W'){
        m.box(k,(sill+head)/2,b,span,head-sill,.09,paper,'paper')
        screen(n,k,(sill+head)/2,b+.053,span,head-sill,6,formal?2:1)
      }
    }
    m.box(k,sill,b,span,.115,counter?.61:.24,dark)
    block(v,t*b,span,counter?.61:.24,rail||counter?sill+.06:head,base)
    far.box(k,sill/2,b,pitch,sill,.16,rail||counter?elm:lime,rail||counter?'wood':'lime')
    if(style==='W')far.box(k,(head+sill)/2,b,pitch,head-sill,.11,paper,'paper')
  }
  for(const out of [m,n,far])out.face(0)
}

// Fold the paired door leaves against the passage, clear of the masonry
// plinths. A lower, open lintel distinguishes the five-bay refectory gate.
function portal(m,n,block,l){
  const a=l.pitch/2,b=l.d/2,west=l.use==='gate',h=west?3.42:3.12
  for(const t of signs){
    const x=t*(a+.04)
    m.box(x,h/2,-b+.88,.135,h,1.43,red)
    block(x,-b+.88,.16,1.43,h)
    for(let j=0;j<4;j++){
      n.box(x,h*(j+.5)/4,-b+.88,.195,.091,1.48,dark)
      for(let i=0;i<4;i++)n.box(x-t*.11,h*(j+.5)/4,-b+.39+i*.328,.084,.074,.074,ochre)
    }
    for(const out of [m,n])out.face(t>0?0:2)
    m.box(0,h+.13,b,l.pitch+.25,.26,.42,red)
    m.box(0,(h+l.eave-.23)/2,b,l.pitch,l.eave-h-.75,.17,pine)
    n.box(0,h+.3,b+.092,l.pitch,.058,.057,ochre)
    block(0,t*b,l.pitch,.42,l.eave,h)
    for(const s of signs){
      n.beam([s*a,h-.12,b+.18],[s*(a-.38),h+.19,b+.18],.086,.089,elm)
      n.box(s*(a-.24),h+.45,b+.104,.11,.24,.067,ochre)
    }
  }
  m.face(0);n.face(0)
}

export function fanKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  const {w,d,eave:h,bays,pitch,roof,crown,ends,use,name}=l
  const gate=use==='gate'||use==='north',formal=!!crown||gate||use==='drum'||use==='dining'
  function cover(r,style){
    const {hw,hd,eave,rise,collar}=r
    const inset=collar?.map(v=>2*v),tint=formal?0x526b68:0x737771
    tiledRoof(m,2*hw,2*hd,rise,style,eave,0,inset,false,0,0,false,0,{...r,tint},l.over)
    tiledRoof(far,2*hw,2*hd,rise,'house',eave,0,inset,false,0,0,false,0,
      {hip:r.hip||.08,wing:r.wing,tint})
    block(0,0,hw*2,hd*2,eave+rise,eave-.38,r)
  }
  cover(roof,use==='gate'||use==='drum'?'jade':formal||bays===1?'slate':'house')
  if(crown)cover(crown,'jade')
  for(const out of [m,far])out.box(0,0,0,w+.5,.32,d+.5,stone,'stone')
  block(0,0,w+.5,d+.5,base)
  for(const t of signs){
    frame(m,n,far,block,l,t,formal)
    if(ends)continue
    const x=t*w/2,top=crown?fanStair.deck:h
    for(const out of [m,far]){
      out.box(x,(base+top)/2,0,.19,top-base,d,lime,'lime')
      out.box(x,.43,0,.24,.54,d,stone,'stone')
    }
    block(x,0,.24,d,top,base)
  }
  for(let i=0;i<=bays;i++)m.box(i*pitch-w/2,h-.26,0,.2,.31,d+.51,dark)
  if(crown)gallery(m,n,far,block,l)
  if(gate)portal(m,n,block,l)
  fanRoom(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·屋影'),contacts}
}
