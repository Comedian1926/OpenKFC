import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {northStair} from './northPalacePlan.js'
import {furnish,plant} from './northPalaceGoods.js'

const timber=0x603625,cedar=0x936141,red=0x833528,green=0x365956,brass=0xbc934d
const lime=0xd8caaf,stone=0x968c7d,paper=0xe4d1a6,both=[-1,1]
function workshop(art){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  function block(...args){contacts.push(args)}
  function finish(name){
    return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
  }
  return {m,n,far,block,finish}
}

function rail({m,n,far,block},x,y,z,w,d){
  for(const out of [m,far])out.box(x,y+1,z,w+.14,.113,d+.14,red)
  m.box(x,y+.21,z,w+.095,.12,d+.095,timber)
  const count=Math.ceil((w+d)/.52)
  for(let j=0;j<=count;j++){
    const a=x+w*(j/count-.5),b=z+d*(j/count-.5),r=j%3?.061:.103
    m.box(a,y+.59,b,r,.81,r,timber)
    if(!(j%3))n.box(a,y+1.084,b,.128,.077,.128,brass)
    if(j<count)n.beam([a,y+(j%2?.89:.31),b],[a+w/count,y+(j%2?.31:.89),b+d/count],.052,.046,cedar)
  }
  block(x,z,w+.14,d+.14,y+1.12,y)
}

// Both flights share the same well. The middle gallery loops back from
// the head of the lower stair to the foot of the upper one.
function gallery(work,l,level){
  const {m,n,far,block}=work,{w,d,deck}=l,{x,width,half,steps}=northStair
  const a=w/2,b=d/2,base=deck[level-1],y=deck[level],run=2*half/steps
  function slab(u,v,w,d){
    m.box(u,y-.1,v,w,.2,d,cedar)
    block(u,v,w,d,y,y-.2)
  }
  far.box(0,y-.1,0,w,.2,d,cedar)
  for(const t of both){
    const edge=x+t*width/2
    slab((edge+t*a)/2,0,a-t*edge,2*half)
    slab(0,t*(b+half)/2,w,b-half)
    for(const out of [m,far]){
      out.box(0,y-.17,t*b,w+.64,.32,.54,green)
      out.box(t*a,y-.17,0,.54,.32,d+.44,green)
      out.box(0,y-.04,t*b,w+.72,.078,.68,red)
      out.box(t*a,y-.04,0,.68,.078,d+.5,red)
    }
    rail(work,0,y,t*b,w,0)
    rail(work,t*a,y,0,0,d)
    if(level===1){
      m.box(edge,(base+y)/2,0,.098,y-base,2*half,timber)
      rail(work,edge,y,0,0,2*half)
    }else{
      m.beam([edge,base-.12,half],[edge,y-.12,-half],.125,.29,timber)
      m.beam([edge,base+.96,half],[edge,y+.96,-half],.101,.115,red)
      for(let j=0;j<=steps;j+=2)m.box(edge,base+.46+(y-base)*j/steps,half-j*run,.078,1.14,.078,timber)
      rail(work,edge,y,0,0,2*half)
    }
    block(edge,0,.11,2*half,y,base)
  }
  if(level===deck.length-1)rail(work,x,y,half,width,0)
  for(let j=1;j<=steps;j++){
    const h=base+(y-base)*j/steps,z=half-run*(j-.5),thick=level===1?h-base:.21
    m.box(x,h-thick/2,z,width,thick,run,cedar)
    n.box(x,h-.023,z+run/2-.016,width,.046,.04,timber)
    block(x,z,width,run,h,h-thick)
  }
}

function elevation(work,l,t){
  const {m,n,far,block}=work,{w,d,bays,pitch,front,rear,roof,formal,over}=l
  const row=t>0?front:rear,b=d/2,h=roof.eave,head=l.deck[1]?l.deck[1]-.33:h-.48
  const color=formal?red:timber,r=formal?.145:.117,side=t>0?0:2
  for(const out of [m,n,far])out.face(side)
  for(const out of [m,far]){
    out.box(0,h-.3,b,w+.39,.36,.35,formal?green:timber)
    out.box(0,h-.11,b,w+.45,.094,.39,cedar)
  }
  block(0,t*b,w+.39,.35,h,h-.48)
  rafterEnds(n,w,b,h,over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[r+.054,0],[r+.054,.094],[r,.19]],stone,'stone',10)
    m.lathe(x,.35,b,[[r,0],[r*.92,h-.48]],color,'wood',10)
    far.box(x,h/2,b,2*r,h,2*r,color)
    block(u,t*b,2*r+.11,2*r+.11,h)
    corbel(n,x,h-.16,b+over-(formal?1.08:.85),formal,l.tower&&x< -w/2+.01)
    for(const y of [.385,head-.12])n.box(x,y,b,r*2+.01,.068,r*2+.01,brass)
    if(i===bays)continue
    const kind=row[i],v=u+pitch/2,k=t*v,span=pitch-2*r
    if(kind==='D'){
      m.box(k,.185,b,span,.05,.18,timber)
      block(v,t*b,span,.18,.21)
      m.box(k,head-.064,b,span,.128,.24,red)
      block(v,t*b,span,.24,head,head-.128)
      for(const s of both){
        m.box(k+s*(span/2-.048),(head+.16)/2,b,.096,head-.16,.21,color)
        if(formal&&t>0)silkLamp(n,k+s*pitch/2,head-.04,b+.37,.78)
      }
    }else if(kind!=='R'){
      const sill=kind==='W'?1.12:head
      m.box(k,(sill+.16)/2,b,span+.035,sill-.16,.178,lime,'lime')
      if(kind==='W'){
        const y=(head+sill)/2
        m.box(k,y,b,span+.04,head-sill,.072,paper,'paper')
        screen(n,k,y,b+.041,span,head-sill,6,formal?2:1)
        n.face((side+2)%4)
        screen(n,-k,y,-b+.041,span,head-sill,5,1)
        n.face(side)
        m.box(k,sill,b,span,.125,.23,timber)
      }
      far.box(k,head/2,b,span,head,.17,lime,'lime')
      block(v,t*b,span,.23,head)
    }
  }
  for(const out of [m,n,far])out.face(0)
  for(let i=0;i<bays;i++)if(row[i]==='R')rail(work,(i+.5)*pitch-w/2,.16,t*b,pitch-.23,0)
}

export function northPalaceKit(art,l){
  const work=workshop(art),{m,far,block}=work,{roof,w,d,deck}=l
  const {hw,hd,eave,rise}=roof
  for(const out of [m,far]){
    // The walkable crown starts at 97.6% of the pitch. Keep the bedding
    // below the narrow crest, especially on the shallow nursery roofs.
    const writer={...out,box(x,y,z,w,h,d,color,layer){
      if(layer!=='stone'||y<eave+rise)return out.box(x,y,z,w,h,d,color,layer)
      if(h>.1)out.box(x,eave+rise+.01,z,w,.12,.17,color,layer)
      out.box(x,y,z,w,h,Math.min(d,hd*.046),color,layer)
    }}
    tiledRoof(writer,2*hw,2*hd,rise,out===m?'slate':'house',eave,0,null,false,0,0,false,0,roof,l.over)
    out.box(0,-.11,0,w+.4,.46,d+.4,stone,'stone')
  }
  block(0,0,2*hw,2*hd,eave+rise,eave-.31,roof)
  m.box(0,.14,0,w+.28,.04,d+.28,cedar)
  block(0,0,w+.4,d+.4,.16)
  for(let j=1;j<deck.length;j++)gallery(work,l,j)
  for(const t of both){
    elevation(work,l,t)
    const x=t*w/2,h=deck[1]??eave
    m.box(x,eave-.31,0,.28,.35,d+.32,timber)
    if(l.ends)continue
    for(const out of [m,far]){
      out.box(x,.36,0,.32,.49,d-.22,stone,'stone')
      out.box(x,(h+.5)/2,0,.188,h-.68,d-.21,lime,'lime')
      out.box(x,.65,0,.237,.11,d-.17,red)
    }
    block(x,0,.32,d,h)
    if(l.tower)for(const s of both){
      for(const out of [m,far])out.box(x,(h+eave)/2,s*d/6,.23,eave-h,.23,red)
      block(x,s*d/6,.23,.23,eave,h)
    }
  }
  for(let i=1;i<l.bays;i++)m.box(i*l.pitch-w/2,eave-.32,0,.18,.32,d+.37,timber)
  furnish(work,l)
  return work.finish(l.name)
}

export function northBedKit(art,bed){
  const work=workshop(art)
  plant(work,bed)
  return work.finish('北苑·苗床')
}
