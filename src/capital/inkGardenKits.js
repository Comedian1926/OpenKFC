import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {inkStair} from './inkGardenPlan.js'
import {furnish,planting} from './inkGardenGoods.js'

const oak=0x513327,elm=0x946141,lacquer=0x783529,pine=0x33534e,gold=0xc19754
const lime=0xdbcdb4,stone=0x9d9280,silk=0xeadbb7,both=[-1,1]
function kit(art){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const finish=name=>({body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts})
  return {m,n,far,block,finish}
}

function balustrade({m,n,far,block},x,y,z,w,d){
  for(const out of [m,far])out.box(x,y+.99,z,w+.15,.122,d+.15,lacquer)
  m.box(x,y+.19,z,w+.09,.12,d+.09,oak)
  const count=Math.ceil((w+d)/.49)
  for(let i=0;i<=count;i++){
    const a=x+w*(i/count-.5),b=z+d*(i/count-.5),r=i%3?.06:.108
    m.box(a,y+.57,b,r,.81,r,oak)
    if(!(i%3))n.box(a,y+1.075,b,.136,.075,.136,gold)
    if(i===count)continue
    n.beam([a,y+(i%2?.88:.32),b],[a+w/count,y+(i%2?.32:.88),b+d/count],.046,.05,elm)
  }
  block(x,z,w+.15,d+.15,y+1.11,y)
}

function upperFloor(work,l){
  const {m,n,far,block}=work,{x,half,width,steps}=inkStair
  const {w,d,deck:[base,y]}=l,a=w/2,b=d/2
  function slab(x,z,w,d){
    m.box(x,y-.104,z,w,.208,d,elm)
    block(x,z,w,d,y,y-.208)
  }
  far.box(0,y-.108,0,w,.216,d,elm)
  for(const t of both)for(const out of [m,far]){
    out.box(0,y-.16,t*b,w+.37,.34,.34,pine)
    out.box(t*a,y-.16,0,.34,.34,d,pine)
    out.box(0,y-.043,t*b,w+.4,.067,.39,elm)
  }
  if(!l.tower){
    slab(0,0,w,d)
    // Each wing owns the two short joints to the adjoining taller roofs.
    // Leave the central line under the timbers open to the lanes below.
    if(l.wing)for(const t of both){
      slab(t*(a+.2),0,.4,d)
      far.box(t*(a+.2),y-.112,0,.4,.224,d,elm)
      for(const s of both){
        balustrade(work,t*(a+.2),y,s*b,.4,0)
        m.beam([t*(a-.03),y-.9,s*b],[t*(a+.4),y-.19,s*b],.135,.14,oak)
      }
    }
    return
  }
  // Two full-width landings join the deck either side of an open stairwell.
  // The boarded cheeks rise only to the deck so the top landing stays clear.
  for(const t of both){
    const edge=x+t*width/2
    slab(0,t*(b+half)/2,w,b-half)
    slab((edge+t*a)/2,0,a-t*edge,half*2)
    m.box(edge,(base+y)/2,0,.1,y-base,half*2,oak)
    block(edge,0,.1,half*2,y,base)
    balustrade(work,edge,y,0,0,2*half)
  }
  balustrade(work,x,y,half,width,0)
  const run=2*half/steps
  for(let i=1;i<=steps;i++){
    const h=base+(y-base)*i/steps,z=half-run*(i-.5)
    m.box(x,(base+h)/2,z,width,h-base,run,elm)
    n.box(x,h-.024,z+run/2-.017,width,.048,.055,oak)
    block(x,z,width,run,h,base)
  }
}

function elevation(work,l,t){
  const {m,n,far,block}=work,{w,d,bays,pitch,roof,deck,formal}=l
  const b=d/2,h=roof.eave,post=formal?lacquer:oak,r=formal?.143:.118
  const row=t>0?l.front:l.rear,upper=t>0?l.top:l.back,head=deck[1]?deck[1]-.33:h-.49
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.31,b,w+.35,.36,.35,formal?pine:oak)
    out.box(0,h-.11,b,w+.38,.098,.39,elm)
  }
  block(0,t*b,w+.35,.35,h,h-.49)
  rafterEnds(n,w,b,h,l.over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[r+.05,0],[r+.05,.091],[r+.024,.147],[r,.204]],stone,'stone',10)
    m.lathe(x,.36,b,[[r,0],[r*.89,h-.5]],post,'wood',10)
    far.box(x,h/2,b,2*r,h,2*r,post)
    block(u,t*b,2*r+.1,2*r+.1,h)
    corbel(n,x,h-.18,b+l.over-(formal?1.08:.87),formal,false)
    for(const y of [.39,head-.14])n.box(x,y,b,2*r+.014,.069,2*r+.014,gold)
    if(i===bays)continue
    const kind=row[i],v=u+pitch/2,k=t*v,span=pitch-2*r+.02
    if(kind==='D'){
      if(!l.wing&&l.key!=='bend'&&!l.ends){
        m.box(k,.039,b+.37,span,.09,.32,stone,'stone')
        block(v,t*(b+.37),span,.32,.084)
        m.box(k,.19,b,span,.064,.18,oak)
        block(v,t*b,span,.18,.222)
        for(const s of both){
          const edge=k+s*(span/2-.06)
          m.box(edge,(head+.16)/2,b,.124,head-.16,.22,elm)
          n.box(edge,.33,b,.137,.25,.253,gold)
          if(formal&&t===1)silkLamp(n,k+s*pitch/2,head+.08,b+.38,.74)
        }
        m.box(k,head-.075,b,span,.15,.25,oak)
        block(v,t*b,span,.25,head,head-.15)
      }
    }else if(kind!=='R'){
      const counter=kind==='C',window=kind==='W',sill=counter?1.01:window?1.12:head
      m.box(k,(sill+.16)/2,b,span,sill-.16,.174,counter?elm:lime,counter?'wood':'lime')
      if(window){
        m.box(k,(sill+head)/2,b,span,head-sill,.08,silk,'paper')
        screen(n,k,(sill+head)/2,b+.043,span,head-sill,7,formal?2:1)
        n.face(t>0?2:0)
        screen(n,-k,(sill+head)/2,-b+.043,span,head-sill,6,1)
        n.face(t>0?0:2)
      }
      if(counter)apron(n,k,.61,b+.09,span-.2,true)
      m.box(k,sill,b,span,.113,counter?.62:.22,oak)
      const top=counter?sill+.057:head
      block(v,t*b,span,counter?.62:.22,top,.16)
      far.box(k,top/2,b,span,top,.17,counter?elm:lime,counter?'wood':'lime')
    }
  }
  for(const out of [m,n,far])out.face(0)
  for(let i=0;i<bays;i++){
    const x=(i+.5)*pitch-w/2
    if(row[i]==='R')balustrade(work,x,deck[0],t*b,pitch-.18,0)
    if(upper?.[i]==='R')balustrade(work,x,deck[1],t*b,pitch-.18,0)
  }
}

export function inkGardenKit(art,l){
  const work=kit(art),{m,n,far,block}=work,{roof,w,d,deck,formal}=l
  const {hw,hd,eave,rise}=roof
  for(const out of [m,far]){
    // Constrain the ridge crest to the same narrow crown as travel.top.
    const writer={...out,box(x,y,z,w,h,d,color,layer){
      if(layer!=='stone'||y<eave+rise)return out.box(x,y,z,w,h,d,color,layer)
      if(h>.1)out.box(x,eave+rise+.004,z,w,.132,.18,color,layer)
      out.box(x,y,z,w,h,Math.min(d,hd*.046),color,layer)
    }}
    tiledRoof(writer,2*hw,2*hd,rise,out===m&&formal?'slate':'house',eave,0,null,false,0,0,false,0,roof,l.over)
    out.box(0,-.11,0,w+.38,.46,d+.38,stone,'stone')
  }
  block(0,0,2*hw,2*hd,eave+rise,eave-.31,roof)
  const start=frameEnd(m),farStart=frameEnd(far)
  m.box(0,.138,0,w+.29,.044,d+.29,elm)
  block(0,0,w+.38,d+.38,.16)
  if(deck.length===2)upperFloor(work,l)
  for(const t of both){
    elevation(work,l,t)
    const x=t*w/2
    m.box(x,eave-.31,0,.27,.36,d+.28,oak)
    if(l.ends)continue
    if(l.key==='bend'){
      for(const y of deck)balustrade(work,x,y,0,0,d)
      continue
    }
    const h=deck[1]??eave
    for(const out of [m,far]){
      out.box(x,.38,0,.31,.48,d-.19,stone,'stone')
      out.box(x,(h+.48)/2,0,.19,h-.76,d-.18,lime,'lime')
      out.box(x,.64,0,.24,.12,d-.16,oak)
    }
    block(x,0,.31,d,h)
    if(l.tower){
      balustrade(work,x,h,0,0,d)
      m.box(x,(h+eave)/2,0,.2,eave-h,.2,lacquer)
      block(x,0,.2,.2,eave,h)
    }
  }
  for(let i=1;i<l.bays;i++)m.box(i*l.pitch-w/2,eave-.29,0,.18,.31,d+.38,oak)
  if(l.wing||l.key==='bend'){
    for(const t of both)silkLamp(n,t*(w/2-.12),eave-.38,d/2+.33,.69)
  }
  const limits=frameEnd(m,start),shell=frameEnd(far,farStart)
  furnish(work,l)
  return courtKit(work.finish(l.name),eave,limits,shell)
}

// Through-cut fan windows. A shallow arc and radiating ribs repeat the
// bamboo stretchers inside the workshop without a texture or alpha test.
export function inkWallKit(art,w,h,pierced){
  const {m,n,far,block,finish}=kit(art),y=h-.29
  for(const out of [m,far]){
    out.box(0,.08,0,w,.56,.39,stone,'stone')
    if(!pierced)out.box(0,(y+.36)/2,0,w,y-.36,.24,lime,'lime')
    else{
      out.box(0,.59,0,w,.46,.24,lime,'lime')
      out.box(0,y-.09,0,w,.18,.24,lime,'lime')
      for(const t of both)out.box(t*(w+1.8)/4,(y+.64)/2,0,(w-1.8)/2,y-1,.24,lime,'lime')
    }
    out.box(0,y+.028,0,w,.084,.44,oak)
    for(const t of both)out.beam([0,h-.064,0],[0,y+.067,t*.256],w,.09,0x646869,'tiles',true)
    out.box(0,h-.033,0,w+.044,.094,.132,0x757a77,'stone')
  }
  if(pierced){
    const arc=i=>[.11*i,y-.22-.47*(i/8)**2,0]
    for(let i=-8;i<=8;i++){
      if(i!==8)m.beam(arc(i),arc(i+1),.081,.068,oak)
      if(!(i%2))n.beam([0,.82,0],arc(i),.043,.041,elm)
    }
    for(const t of both){
      m.box(.901*t,(y+.64)/2,0,.082,y-.91,.267,oak)
      m.box(0,t===1?y-.18:.82,0,1.89,.076,.27,oak)
    }
  }
  if(w>1)for(const t of both){
    m.box(t*(w/2-.103),h/2-.12,0,.31,h-.1,.32,lime,'lime')
    m.box(t*(w/2-.103),h-.045,0,.39,.14,.56,0x666c6e,'stone')
  }
  block(0,0,w,.39,h)
  return finish('扇园·瓦肩粉墙')
}

export function inkBedKit(art,bed){
  const work=kit(art)
  planting(work,bed)
  return work.finish('扇园·花台')
}
