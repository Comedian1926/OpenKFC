import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {academyStair} from './academyWardPlan.js'
import {academyRoom} from './academyWardRooms.js'

const oak=0x513325,elm=0x945835,red=0x80392b,green=0x375a53,gold=0xc39654
const lime=0xe0d3b9,stone=0xa09683,both=[-1,1]

function rail({m,n,far,block},x,y,z,w,d){
  for(const out of [m,far])out.box(x,y+.98,z,w+.13,.12,d+.13,green)
  m.box(x,y+.19,z,w+.095,.104,d+.095,oak)
  const count=Math.ceil((w+d)/.54)
  for(let i=0;i<=count;i++){
    const u=x+w*(i/count-.5),v=z+d*(i/count-.5)
    m.box(u,y+.56,v,.082,.85,.082,red)
    if(i===count)continue
    n.beam([u,y+(i%2?.85:.29),v],[u+w/count,y+(i%2?.29:.85),v+d/count],.048,.045,elm)
  }
  block(x,z,w+.13,d+.13,y+1.04,y)
}

function gallery(work,l){
  const {m,n,far,block}=work,{w,d,deck:[base,y]}=l,a=w/2,b=d/2
  function board(u,v,width,depth){
    m.box(u,y-.1,v,width,.2,depth,elm)
    block(u,v,width,depth,y,y-.2)
  }
  far.box(0,y-.1,0,w,.2,d,elm)
  for(const t of both)for(const out of [m,far]){
    out.box(0,y-.16,t*b,w+.36,.34,.34,green)
    out.box(t*a,y-.16,0,.34,.34,d,green)
    out.box(0,y-.052,t*b,w+.39,.06,.39,gold)
  }
  if(l.bridge){
    // The bridge floor reaches both tower fascias. Each apron narrows
    // to the centre bay, keeping the rail inside the flanking posts.
    board(0,0,w,d)
    for(const t of both){
      const len=5.2-a,u=t*(a+len/2)
      board(u,0,len,2.18)
      far.box(u,y-.1,0,len,.2,2.18,elm)
      for(const s of both){
        rail(work,u,y,s*1.09,len,0)
        rail(work,t*a,y,s*(b+1.09)/2,0,b-1.09)
        m.beam([t*a,y-.84,s*b],[t*5.12,y-.2,s*1.06],.14,.14,oak)
      }
    }
    return
  }
  const {x,width,half,steps}=academyStair,run=2*half/steps
  for(const t of both){
    const edge=x+t*width/2
    board((edge+t*a)/2,0,a-t*edge,half*2)
    board(0,t*(b+half)/2,w,b-half)
    m.box(edge,(base+y)/2,0,.09,y-base,half*2,oak)
    block(edge,0,.09,half*2,y,base)
    rail(work,edge,y,0,0,2*half)
    rail(work,t*a,y,0,0,d)
  }
  rail(work,x,y,half,width,0)
  for(let i=1;i<=steps;i++){
    const h=base+(y-base)*i/steps,z=half-(i-.5)*run
    m.box(x,(h+base)/2,z,width,h-base,run,elm)
    n.box(x,h-.024,z+run/2-.025,width,.048,.05,oak)
    block(x,z,width,run,h,base)
  }
}

function elevation(work,l,t){
  const {m,n,far,block}=work,{w,d,bays,pitch,roof,formal,deck}=l
  const b=d/2,h=roof.eave,r=formal?.14:.117,head=deck[1]?deck[1]-.33:h-.49
  const row=t>0?l.front:l.rear,upper=t>0?l.top:l.back
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.31,b,w+.35,.36,.35,formal?green:oak)
    out.box(0,h-.11,b,w+.38,.09,.39,elm)
  }
  block(0,t*b,w+.35,.35,h,h-.49)
  rafterEnds(n,w,b,h,l.over,roof.wing,formal)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[r+.05,0],[r+.05,.085],[r+.024,.15],[r,.21]],stone,'stone',9)
    m.lathe(x,.37,b,[[r,0],[r*.89,h-.53]],formal?red:oak,'wood',9)
    far.box(x,h/2,b,2*r,h,2*r,formal?red:oak)
    block(u,t*b,2*r+.1,2*r+.1,h)
    corbel(n,x,h-.18,b+l.over-(formal?1.07:.86),formal,false)
    if(i===bays)continue
    const v=u+pitch/2,k=t*v,span=pitch-2*r+.015
    function panel(kind,y,lintel){
      const counter=kind==='C',window=kind==='W'
      const sill=counter?y+.88:window?y+.98:lintel
      m.box(k,(sill+y)/2,b,span,sill-y,.18,counter?elm:lime,counter?'wood':'lime')
      if(window){
        const height=lintel-sill
        m.box(k,sill+height/2,b,span,height,.073,0xe4d4af,'paper')
        screen(n,k,sill+height/2,b+.041,span,height,6,formal?2:1)
        for(let j=-2;j<=2;j++)n.box(k+j*span/6,sill+height/2,b-.06,.052,height,.06,oak)
      }
      if(counter)apron(n,k,y+.42,b+.097,span-.14,true)
      m.box(k,sill,b,span,.11,counter?.71:.22,oak)
      const hi=counter?sill+.055:lintel
      block(v,t*b,span,counter?.71:.22,hi,y)
      far.box(k,(hi+y)/2,b,span,hi-y,.17,counter?elm:lime,counter?'wood':'lime')
    }
    if(upper?.[i]==='W')panel('W',deck[1],h-.49)
    if(row[i]==='D'){
      if(l.ends)continue
      m.box(k,.04,b+.36,span,.09,.34,stone,'stone')
      block(v,t*(b+.36),span,.34,.085)
      m.box(k,head-.073,b,span,.146,.23,oak)
      block(v,t*b,span,.23,head,head-.146)
      for(const s of both){
        const edge=k+s*(span/2-.058)
        m.box(edge,(head+.16)/2,b,.116,head-.16,.225,elm)
        n.box(edge,.31,b,.134,.21,.248,gold)
        if(t>0&&formal)silkLamp(n,k+s*pitch/2,head+.08,b+.38,.74)
      }
    }else if(row[i]!=='R')panel(row[i],.16,head)
  }
  for(const out of [m,n,far])out.face(0)
  for(let i=0;i<bays;i++){
    const x=(i+.5)*pitch-w/2
    if(row[i]==='R')rail(work,x,.16,t*b,pitch-.23,0)
    if(upper?.[i]==='R')rail(work,x,deck[1],t*b,pitch-.23,0)
  }
}

export function academyHall(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args),work={m,n,far,block}
  const {w,d,deck,roof,name}=l,{hw,hd,eave,rise}=roof
  for(const out of [m,far]){
    // Match the narrow walkable crown at the centre of travel.top.
    const writer={...out,box(x,y,z,w,h,d,color,layer){
      if(layer==='stone'&&y>eave+rise)d=Math.min(d,.046*hd)
      out.box(x,y,z,w,h,d,color,layer)
    }}
    tiledRoof(writer,2*hw,2*hd,rise,out===m&&l.formal?'slate':'house',eave,0,null,false,0,0,false,0,
      out===m?roof:{...roof,local:false},l.over)
    out.box(0,-.11,0,w+.38,.46,d+.38,stone,'stone')
  }
  block(0,0,2*hw,2*hd,eave+rise,eave-.31,roof)
  m.box(0,.14,0,w+.32,.04,d+.32,elm)
  block(0,0,w+.38,d+.38,.16)
  if(deck[1])gallery(work,l)
  for(const t of both){
    elevation(work,l,t)
    const x=t*w/2,h=deck[1]??eave
    m.box(x,eave-.31,0,.27,.36,d+.27,oak)
    if(l.ends)continue
    for(const out of [m,far]){
      out.box(x,.39,0,.31,.46,d-.17,stone,'stone')
      out.box(x,(h+.46)/2,0,.19,h-.77,d-.15,lime,'lime')
      out.box(x,.63,0,.24,.13,d-.14,oak)
      if(l.tower)out.box(x,(eave+h)/2,0,.21,eave-h,.21,red)
    }
    block(x,0,.31,d,h)
    if(l.tower)block(x,0,.21,.21,eave,h)
  }
  for(let i=1;i<l.bays;i++)m.box(i*l.pitch-w/2,eave-.29,0,.19,.31,d+.37,oak)
  academyRoom(work,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
