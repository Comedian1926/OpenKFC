import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scrollStair} from './scrollEstatePlan.js'
import {scrollRooms,dryingFrame} from './scrollEstateRooms.js'

const ink=0x342f2b,oak=0x542f22,elm=0x90583a,lacquer=0x873c2a,pine=0x365951
const lime=0xd7c7ab,silk=0xead7ae,stone=0xa59983,brass=0xb99557,both=[-1,1]

function studio(art){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const finish=name=>({body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts})
  return {m,n,far,block,finish}
}

function balcony({m,n,far,block},l){
  const [base,y]=l.deck,{x,half,width,steps}=scrollStair,a=l.w/2,b=l.d/2
  function slab(x,z,w,d){
    m.box(x,y-.103,z,w,.206,d,elm)
    block(x,z,w,d,y,y-.206)
  }
  function rail(x,z,w,d){
    const count=Math.ceil((w+d)/.46)
    for(const h of [.17,1])m.box(x,y+h,z,w+.13,.124,d+.13,lacquer)
    for(let i=0;i<=count;i++){
      const u=x+w*(i/count-.5),v=z+d*(i/count-.5),r=i%4?.068:.11
      n.box(u,y+.57,v,r,.84,r,oak)
      if(i%4===0)n.box(u,y+1.1,v,.14,.12,.14,brass)
    }
    block(x,z,w+.14,d+.14,y+1.16,y)
  }
  // A continuous open well, boarded cheeks below and a guard around the
  // upper opening. Keep both transverse landings free of rails and cases.
  for(const t of both){
    const edge=x+t*width/2
    slab(0,t*(b+half)/2,l.w,b-half)
    slab((edge+t*a)/2,0,a-t*edge,2*half)
    m.box(edge,(base+y)/2,0,.106,y-base,2*half,oak)
    block(edge,0,.106,2*half,y,base)
    rail(edge,0,0,2*half)
    rail(t*a,0,0,l.d)
    rail(0,t*b,l.w,0)
    for(const out of [m,far]){
      out.box(0,y-.18,t*b,l.w+.38,.39,.43,pine)
      out.box(t*a,y-.18,0,.41,.39,l.d,pine)
    }
    far.box(t*a,y+.52,0,.17,1.04,l.d,lacquer)
    far.box(0,y+.52,t*b,l.w,1.04,.17,lacquer)
  }
  rail(x,half,width,0)
  const run=half*2/steps,rise=(y-base)/steps
  for(let i=0;i<steps;i++){
    const z=half-run*(i+.5),h=base+(i+1)*rise
    m.box(x,(h+base)/2,z,width,h-base,run,elm)
    n.box(x,h-.027,z+run/2-.021,width,.054,.052,oak)
    block(x,z,width,run,h,base)
  }
  far.box(0,y-.08,0,l.w,.16,l.d,elm)
}

function elevation({m,n,far,block},l,t){
  const {w,d,roof,over,bays,pitch,deck}=l,h=roof.eave,b=d/2
  const formal=deck.length===2||l.key==='hall'||l.key==='gate',r=formal?.15:.123
  const rail=l.ends.length===2,post=formal?lacquer:oak,head=deck[1]?deck[1]-.38:h-.51
  const row=t>0?l.front:l.rear
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.34,b,w+.38,.38,.36,formal?pine:oak)
    out.box(0,h-.114,b,w+.43,.116,.38,post)
  }
  block(0,t*b,w+.38,.36,h,h-.53)
  rafterEnds(n,w,b,h,over,roof.wing,formal)
  for(let j=0;j<=bays;j++){
    const u=j*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[r+.052,0],[r+.052,.094],[r+.026,.15],[r,.21]],stone,'stone',10)
    m.lathe(x,.36,b,[[r,0],[r*.9,h-.51]],post,'wood',10)
    far.box(x,h/2,b,2*r,h,2*r,post)
    block(u,t*b,2*r+.105,2*r+.105,h)
    for(const y of [.39,head-.15])n.box(x,y,b,2*r+.016,.066,2*r+.016,brass)
    corbel(n,x,h-.18,b+over-(formal?1.08:.87),formal,false)
    if(j===bays)continue
    const v=u+pitch/2,k=v*t,span=pitch-r*2+.03,kind=row[j]
    if(kind==='D'){
      if(t===1&&formal){
        silkLamp(n,k+t*pitch/2,head+.06,b+.38,.8)
        if(l.key!=='gate'||j===0)silkLamp(n,k-t*pitch/2,head+.06,b+.38,.8)
      }
      if(!rail&&l.key!=='elbow'){
        m.box(k,.039,b+.41,span,.09,.34,stone,'stone')
        block(v,t*(b+.41),span,.34,.084)
        // Rebates, brass shoes and a second lintel frame the clear bay.
        for(const s of both){
          const edge=k+s*(pitch/2-r-.033)
          m.box(edge,(head+.16)/2,b,.086,head-.16,.21,oak)
          n.box(edge,.28,b,.106,.24,.234,brass)
        }
        m.box(k,head-.09,b,span,.19,.24,oak)
        block(v,t*b,span,.24,head,head-.185)
      }
      continue
    }
    const open=kind==='R',counter=kind==='C',window=kind==='W'
    const sill=open?1.13:counter?1.01:window?1.16:head
    if(open){
      m.box(k,.36,b,span,.13,.14,oak)
      for(let i=-2;i<=2;i++)n.box(k+span*i/6,.752,b,.067,.744,.075,elm)
    }else{
      m.box(k,(sill+.16)/2,b,span,sill-.16,.18,counter?elm:lime,counter?'wood':'lime')
      if(counter)apron(n,k,.62,b+.093,span-.19,true)
      if(window){
        m.box(k,(sill+head)/2,b,span,head-sill,.082,silk,'paper')
        screen(n,k,(sill+head)/2,b+.044,span,head-sill,8,formal?2:1)
        n.face(t>0?2:0)
        screen(n,-k,(sill+head)/2,-b+.044,span,head-sill,6,1)
        n.face(t>0?0:2)
      }
    }
    m.box(k,sill,b,span,.116,counter?.66:.235,oak)
    const high=open||counter?sill+.058:head
    block(v,t*b,span,counter?.66:.235,high,.16)
    far.box(k,high/2,b,span,high,.16,open||counter?elm:lime,open||counter?'wood':'lime')
  }
  for(const out of [m,n,far])out.face(0)
}

export function scrollEstateKit(art,l){
  const work=studio(art),{m,n,far,block,finish}=work
  const {w,d,key,roof,deck}=l
  function roofLayer(r,style){
    const {hw,hd,rise,eave,collar}=r,inset=collar?.map(x=>x*2)
    // The controller raises the crown on the innermost 2.4% of each
    // pitch. Seat a narrow cap there and bed it in a broader low course.
    // Only the horizontal ridge courses use boxes in these hip profiles.
    for(const out of [m,far]){
      const writer={...out,box(x,y,z,w,h,d,color,layer){
        if(layer!=='stone'||y<eave+rise)return out.box(x,y,z,w,h,d,color,layer)
        const crown=h<.1,depth=Math.min(d,hd*.046)
        if(!crown)out.box(x,eave+rise+.004,z,w,.132,.18,color,layer)
        out.box(x,y,z,w,h,depth,color,layer)
      }}
      tiledRoof(writer,2*hw,2*hd,rise,out===m?style:'house',eave,0,inset,false,0,0,false,0,r,l.over)
    }
    block(0,0,2*hw,2*hd,eave+rise,eave-.31,r)
  }
  roofLayer(roof,['gate','loft','elbow','hall'].includes(key)?'slate':'house')
  if(deck.length===2){
    roofLayer({hw:5.46,hd:5.46,eave:3.46,rise:.64,wing:.35,hip:.65,collar:[4.5,4.5],tint:0x506963},'porch')
    balcony(work,l)
  }
  for(const out of [m,far])out.box(0,-.11,0,w+.46,.46,d+.46,stone,'stone')
  m.box(0,.138,0,w+.29,.044,d+.29,elm)
  block(0,0,w+.46,d+.46,.16)
  for(const t of both){
    elevation(work,l,t)
    const x=t*w/2,y=deck[1]??roof.eave
    m.box(x,roof.eave-.36,0,.25,.35,d+.35,oak)
    if(l.ends.includes(t))continue
    for(const out of [m,far]){
      out.box(x,.39,0,.32,.48,d-.16,stone,'stone')
      out.box(x,(y+.26)/2,0,.19,y-1,d-.17,lime,'lime')
      out.box(x,.66,0,.22,.12,d-.16,oak)
    }
    block(x,0,.32,d,y)
    if(deck.length===1)m.box(x,y-.22,0,.24,.45,d+.15,oak)
  }
  for(let i=1;i<l.bays;i++)m.box(i*l.pitch-w/2,roof.eave-.32,0,.19,.32,d+.52,oak)
  // The two low ranges tuck under the taller turning pavilion. Bridge the
  // plinth joints without running either row of posts across its doors.
  if(key==='west'||key==='south'){
    const t=key==='west'?1:-1,len=key==='west'?.34:.54,x=t*(w/2+.23+len/2)
    m.box(x,.048,0,len,.177,2.05,elm)
    for(const s of both)n.box(x,.135,s*.98,len,.04,.08,oak)
    block(x,0,len,2.05,.14)
  }
  scrollRooms(m,n,block,l)
  return finish(l.name)
}

// Pitched coping closes over a drip on both faces. The two inward-facing
// screens have pierced lozenges with solid jambs, lintels and reveals.
export function scrollWallKit(art,w,h,pierced){
  const {m,n,far,block,finish}=studio(art)
  const y=h-.29
  for(const out of [m,far]){
    out.box(0,.085,0,w,.55,.415,stone,'stone')
    if(pierced){
      out.box(0,.53,0,w,.34,.26,lime,'lime')
      out.box(0,y-.097,0,w,.194,.26,lime,'lime')
      for(const t of both)out.box(t*(w+1.56)/4,(y+.5)/2,0,(w-1.56)/2,y-.9,.26,lime,'lime')
    }else out.box(0,(y+.36)/2,0,w,y-.36,.26,lime,'lime')
    out.box(0,y+.037,0,w,.09,.53,ink)
    for(const t of both)out.beam([0,h-.078,0],[0,y+.086,t*.277],w,.085,0x5b6365,'tiles',true)
    out.box(0,h-.034,0,w+.045,.103,.118,0x757973,'stone')
  }
  // Stone shoes and a capped pier cover the copings at returns.
  if(w>.62)for(const t of both){
    const x=t*(w/2-.095)
    m.box(x,.18,0,.41,.78,.47,stone,'stone')
    m.box(x,h/2+.14,0,.354,h-.61,.33,lime,'lime')
    m.box(x,h-.027,0,.476,.175,.59,0x606666,'stone')
    n.box(x,h+.092,0,.349,.084,.474,0x7c8181,'stone')
  }
  if(pierced){
    const z=(y+.506)/2,r=(y-.894)/2
    for(const s of both){
      m.box(0,z+s*r,0,1.64,.076,.32,oak)
      m.box(s*.774,z,0,.078,2*r,.32,oak)
      for(const t of both)n.beam([0,z+s*r,0],[.754*t,z,0],.08,.044,elm)
    }
    n.box(0,z,0,1.53,.034,.065,oak)
  }
  block(0,0,w,.42,h)
  return finish('听汀·粉墙')
}

export function scrollDryingKit(art){
  const kit=studio(art)
  dryingFrame(kit)
  return kit.finish('晒画架')
}
