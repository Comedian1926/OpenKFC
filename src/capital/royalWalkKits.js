import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {branch,table,teaService} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {royalWalkFloor as floor,royalWalkDeck as deck,royalWalkStair,royalWalkPostZ} from './royalWalkPlan.js'

const signs=[-1,1],red=0x913425,ink=0x43291e,elm=0x895133,pine=0x27524e,gold=0xc49952
const lime=0xddcbae,paper=0xedd7a7,stone=0x998a75,blue=0x425a6f

// Add a second line of pierced woodwork to the avenue face of the old
// shade frames. Each bracket grows from a real post, clear of the
// existing lamps and the through route underneath.
export function royalWalkBracket(art,court){
  const m=meshWriter(art),n=meshWriter(art),pitch=court?3.94:3.65
  const y=(court?4.46:4.12)-.62,z=royalWalkPostZ
  for(const k of signs){
    const x=k*pitch/2
    m.beam([x,y-.71,z],[x-k*.87,y-.025,z],.144,.14,court?red:elm)
    m.box(x-k*.28,y-.19,z,.54,.16,.22,pine)
    m.box(x-k*.21,y-.37,z,.34,.13,.27,court?gold:ink)
    n.box(x-k*.21,y-.37,z+.145,.14,.078,.026,gold)
    n.beam([x,y-.87,z],[x-k*1.14,y-.02,z],.076,.076,ink)
    n.box(x-k*.75,y-.12,z,.074,.26,.1,red)
    if(court)for(const s of signs){
      const u=x-k*.43,v=y+.29
      n.beam([u,v+s*.15,z+.192],[u+k*.19,v,z+.192],.057,.046,gold)
      n.beam([u,v+s*.15,z+.192],[u-k*.19,v,z+.192],.057,.046,gold)
    }
  }
  m.box(0,y-.026,z,pitch,.084,.183,court?gold:red)
  return {body:m.finish('官廊·绰幕'),detail:n.finish('官廊·菱花')}
}

// Black lacquer on the avenue face. The pierced panels and their
// proportions are a game interpretation of the recorded black barriers.
// Both rails terminate inside the existing posts, above the stone feet.
export function royalWalkRail(art,pitch){
  const m=meshWriter(art),z=royalWalkPostZ,span=pitch-.14
  const black=0x201e1f,edge=0x494440,brace=0x282526
  m.box(0,.32,z,span,.114,.148,black)
  m.box(0,.96,z,span,.144,.176,0x1c1b1d)
  m.box(0,1.05,z,span-.02,.036,.146,edge)
  const cell=(pitch-.38)/3
  for(const k of signs)m.box(k*cell/2,.64,z,.105,.616,.134,black)
  for(let j=-1;j<=1;j++)for(const k of signs){
    const v=z+k*.034
    m.beam([(j-k*.425)*cell,.32,v],[(j+k*.425)*cell,.96,v],.07,.091,brace)
  }
  return {body:m.finish('御街步廊·黑漆杈子')}
}

export function royalWalkBed(art){
  const m=meshWriter(art),n=meshWriter(art)
  m.box(0,.12,0,3,.38,1.1,stone,'stone')
  m.box(0,.316,0,2.86,.026,.94,0x574532,'lime')
  for(const s of signs){
    m.box(0,.32,s*.5,3,.12,.115,0xb5a98e,'stone')
    m.box(s*1.45,.32,0,.116,.12,.89,0xb5a98e,'stone')
  }
  for(const [x,h,r] of [[-.91,.43,.29],[-.47,1.09,.32],[-.1,.64,.23],[1.17,.29,.24]]){
    m.lathe(x,.31,0,[[r*.69,0],[r,.42*h],[r*.63,.89*h],[0,h]],0x706e63,'stone',6)
  }
  branch(n,.65,.31,0,1.38,391,.17)
  return {body:m.finish('班院·山石'),detail:n.finish('班院·花枝')}
}

function loft(m,n,far,block,{w,d}){
  const {z:centre,width,count,tread}=royalWalkStair
  const a=w/2,b=d/2,run=count*tread/2,rise=(deck-floor)/count
  const back=centre-width/2,front=centre+width/2
  function slab(l,r,p,q){
    const x=(l+r)/2,z=(p+q)/2
    m.box(x,deck-.12,z,r-l,.24,q-p,elm)
    block(x,z,r-l,q-p,deck,deck-.24)
  }
  slab(-a,a,-b,back)
  slab(-a,a,front,b)
  slab(-a,-run,back,front)
  slab(run,a,back,front)
  function rail(x,z,u,v){
    for(const h of [.16,.91])m.box(x,deck+h,z,u+.12,.11,v+.12,red)
    const count=Math.ceil((u+v)/.42)
    for(let i=0;i<=count;i++){
      const t=i/count-.5,post=i%4===0||i===count
      const out=post?m:n,r=post?.121:.065
      out.box(x+t*u,deck+.49,z+t*v,r,post?1.09:.81,r,post?ink:elm)
      if(post)n.box(x+t*u,deck+1.04,z+t*v,.164,.08,.164,gold)
    }
    block(x,z,u+.12,v+.12,deck+1.08,deck)
  }
  for(const s of signs){
    rail(0,s*b,w,0)
    rail(s*a,0,0,d)
    const z=centre+s*width/2
    rail(0,z,2*run,0)
    m.beam([-run,floor+.93,z],[run,deck+.93,z],.125,.116,red)
    for(let j=0;j<count;j+=2)m.box(-run+(j+.5)*tread,floor+.55+j*rise,z,.096,.99,.096,ink)
    block(0,z,2*run,.135,deck,floor)
    m.box(0,deck-.19,s*b,w+.33,.42,.34,pine)
    far.box(0,deck+.38,s*b,w,.98,.19,red)
    n.face(s>0?0:2)
    n.panel('beamPaint',0,deck-.18,b+.174,w,.26,paper,[0,0,5,1])
    n.face(0)
  }
  rail(-run,centre,0,width)
  far.box(0,deck-.12,0,w,.24,d,elm)
  for(let j=0;j<count;j++){
    const x=-run+tread*(j+.5),y=floor+rise*(j+1)
    m.box(x,(floor+y)/2,centre,tread,y-floor,width,elm)
    n.box(x-.14,y-.031,centre,.06,.062,width,ink)
    block(x,centre,tread,width,y,floor)
  }
}

// Trestles hold the two skins clear of the gallery floor. A central
// turned body carries the hoops and two rings of brass tacks.
function drum(m,n,block,x,z){
  for(const s of signs){
    const u=x+s*.54
    m.box(u,deck+.13,z,.26,.26,1.67,ink)
    for(const k of signs)m.beam([u,deck+.21,z+k*.67],[u,deck+.99,z-k*.54],.136,.15,red)
    n.beam([u,deck+.26,z+.86],[u+.23,deck+1.33,z+.75],.054,.053,gold)
  }
  const at=(i,r,d)=>[x+r*Math.cos(i*Math.PI/10),deck+1.52+r*Math.sin(i*Math.PI/10),z+d]
  for(let i=0;i<20;i++)for(const s of signs){
    const a=s<0?i+1:i,b=s<0?i:i+1
    for(const [r,v,t,k,col] of [[.86,0,.76,.48,red],[.76,.48,.76,.62,ink],[.76,.62,.68,.62,gold]]){
      m.quad('wood',col,at(a,r,v*s),at(b,r,v*s),at(b,t,k*s),at(a,t,k*s))
    }
    const centre=at(0,0,s*.62)
    const skin=i=>[.5+.49*Math.cos(i*Math.PI/10),.5+.49*Math.sin(i*Math.PI/10)]
    m.quad('loom',paper,at(a,.68,s*.62),at(b,.68,s*.62),centre,centre,[...skin(a),...skin(b),.5,.5,.5,.5])
    n.box(...at(i,.72,.634*s),.041,.041,.03,gold)
  }
  block(x,z,1.75,1.74,deck+2.39,deck)
}

function fittings(m,n,block,{use,w,d,open}){
  const a=w/2,b=d/2
  for(const s of signs){
    if(open){
      // Keep all four entrances open through the porticoes. Only the
      // larger walks have space for benches at the outer bays.
      if(use==='porch')continue
      const x=s*(a-1.18),z=-b+.47
      m.box(x,.61,z,1.74,.13,.48,elm)
      for(const k of signs)m.box(x+k*.61,.36,z,.137,.42,.39,ink)
      block(x,z,1.74,.48,.675,floor)
      continue
    }
    const x=s*(a-2.14),z=b-1.32
    if(use==='robing'||use==='flags'){
      const y=use==='flags'?deck:floor
      for(const k of signs){
        m.box(x+k*1.14,y+.08,z,.29,.16,.74,ink)
        m.box(x+k*1.14,y+1.19,z,.124,2.35,.124,red)
      }
      m.box(x,y+2.26,z,2.83,.105,.14,elm)
      for(const k of signs){
        const u=x+k*.48
        m.box(u,y+1.44,z,.78,1.69,.087,k>0?blue:red,'loom')
        for(const h of [.68,2.16])n.box(u,y+h,z,.8,.072,.103,gold)
        if(use==='flags')for(let i=-2;i<=2;i++)n.box(u+.143*i,y+.48,z,.071,.25,.06,gold)
        else n.box(u,y+1.92,z,1,.34,.106,paper,'loom')
      }
      block(x,z,2.83,.74,y+2.4,y)
      if(use==='robing')continue
    }
    if(use==='drum'&&s<0)drum(m,n,block,x,z)
    for(const y of [floor,deck]){
      if(y===deck&&(use==='flags'||use==='drum'&&s<0))continue
      const top=table(m,x,y,z,2.56,.98)
      if(use==='tea')teaService(n,x,top,z)
      else{
        volumes(n,x-.65,top,z,3,blue)
        n.box(x+.4,top+.019,z,.92,.038,.69,paper,'paper')
        for(let j=0;j<6;j++)n.box(x+.12+j*.112,top+.042,z,.022,.009,.44,ink)
        n.box(x+.74,top+.046,z+.19,.115,.018,.115,red)
        m.box(x+1.03,top+.04,z,.24,.08,.37,ink,'stone')
      }
      block(x,z,2.56,.98,top+.27,y)
    }
    if(use==='books'){
      const u=s*(a-1.16)
      for(let i=0;i<=4;i++){
        m.box(u,deck+.06+i*.64,-2.3,1.66,.1,.74,elm)
        if(i<4)for(const k of signs)volumes(n,u+.38*k,deck+.11+i*.64,-2.27,3,i%2?red:blue)
      }
      for(const k of signs)m.box(u+.78*k,deck+1.33,-2.3,.094,2.64,.75,ink)
      block(u,-2.3,1.66,.75,deck+2.68,deck)
    }
  }
}

export function royalWalkKit(art,lot){
  const {name,w,d,bays,h,roof,levels,over,open}=lot
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const a=w/2,b=d/2,pitch=w/bays,high=levels===2,lintel=high?deck:h
  for(const out of [m,far]){
    const profile=out===m?roof:{...roof,gable:null,hip:roof.hip||.04}
    tiledRoof(out,roof.hw*2,roof.hd*2,roof.rise,out===far?'house':'slate',h,0,null,false,0,0,false,0,profile,over)
    out.face(0)
  }
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.61,roof)
  m.box(0,.04,0,w+.54,.24,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,floor)
  for(const k of signs){
    if(!open){
      // A transverse entry at each gable. The tower stair occupies the
      // rear bay only, preserving the whole ground-floor cross passage.
      for(const t of signs){
        const span=b-1.2,z=t*(1.2+span/2)
        for(const out of [m,far])out.box(k*a,lintel/2,z,.21,lintel,span,lime,'lime')
        block(k*a,z,.21,span,lintel,floor)
        m.box(k*a,1.55,t*1.275,.27,2.82,.145,red)
      }
      m.box(k*a,lintel-.43,0,.29,.34,d+.16,ink)
    }
    const z=b*k
    for(const out of [m,far])out.box(0,h-.31,z,w+.38,.49,.32,high?pine:ink)
    n.face(k>0?0:2)
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      m.lathe(x,floor,z,[[.216,0],[.216,.12],[.17,.21],[0,.21]],stone,'stone',8)
      m.lathe(x,floor+.19,z,[[.154,0],[.129,h-floor-.33]],red,'wood',9)
      block(x,z,.35,.35,h,floor)
      if(!i||i===bays||high&&Math.abs(x)<pitch)far.box(x,h/2,z,.31,h,.31,red)
      if(k>0)m.box(x,h-.28,0,.21,.3,d+1.12,ink)
      corbel(n,k*x,h-.14,b,high,false)
      if(!i||i===bays)m.beam([x,h-1.29,z],[x+(i?-1:1)*.97,h-.51,z],.163,.17,elm)
      if(open||i===bays||i===(bays-1)/2&&(!high||k>0))continue
      const u=x+pitch/2,top=lintel-.54
      far.box(u,lintel/2,z,pitch,lintel,.17,lime,'lime')
      m.box(u,.59,z,pitch,.86,.18,lime,'lime')
      m.box(u,(1+top)/2,z,pitch,top-1,.082,paper,'paper')
      for(const y of [1,top])m.box(u,y,z,pitch,.127,.23,elm)
      screen(n,k*u,(1+top)/2,b+.055,pitch-.24,top-1,6,1)
      block(u,z,pitch,.23,lintel,floor)
    }
    if(k>0||!high)for(const s of signs)silkLamp(n,s*pitch*.54,lintel-.42,b+.38,.78)
    if(high)for(const s of signs)silkLamp(n,s*pitch*1.5,h-.39,b+.44,.87)
    n.face(0)
  }
  if(high)loft(m,n,far,block,lot)
  fittings(m,n,block,lot)
  return {body:m.finish(name),detail:n.finish(name+'·细木'),shell:far.finish(name+'·远景'),contacts}
}
