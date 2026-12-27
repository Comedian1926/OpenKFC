import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen,corbel,rafterEnds,railPattern} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {hanging} from '../architecture/shops.js'
import {stair} from './bridgeBackstreetVisits.js'
import {furnish} from './bridgeBackstreetRooms.js'

const elm=0x956040,oak=0x513022,red=0x893b2b,pine=0x335454,stone=0x938779
const lime=0xd9c6a5,paper=0xebd4a5,both=[-1,1]

// The upper slab surrounds the actual well. The low end needs a guard on
// the floor above, the high end a landing open to the full gallery.
function gallery(m,n,far,block,l,i,priceDeck,gap){
  const {w,d,deck}=l,a=w/2,b=d/2,y=deck[i],base=deck[i-1]
  const {x,span,run}=stair(l,i),r=run/2
  function floor(x0,x1,z0,z1){
    const u=(x0+x1)/2,v=(z0+z1)/2
    m.box(u,y-.105,v,x1-x0,.21,z1-z0,elm)
    block(u,v,x1-x0,z1-z0,y,y-.21)
  }
  function rail(u,v,w,d){
    for(const h of [.14,.95])m.box(u,y+h,v,w+.14,.13,d+.14,red)
    const count=Math.ceil((w+d)/.54)
    for(let j=0;j<=count;j++)n.box(u+w*(j/count-.5),y+.54,v+d*(j/count-.5),.075,.8,.075,elm)
    block(u,v,w+.14,d+.14,y+1.02,y)
  }
  floor(-a,a,-b,-r)
  floor(-a,a,r,b)
  floor(-a,x-span/2,-r,r)
  floor(x+span/2,a,-r,r)
  for(const t of both){
    const u=x+t*span/2
    rail(u,0,0,run)
    m.beam([u,base+.91,r],[u,y+.91,-r],.12,.12,oak)
    for(let k=0;k<9;k++)n.box(u,base+.55+.4*k,r-.31-k*.62,.088,.94,.09,elm)
    block(u,0,.14,run,y,base)
    // Retain the continuous handrail if the exterior gallery did not load.
    const bay=t===1&&(gap?.[0]===i?gap:
      priceDeck&&l.site==='fresh'&&l.use==='count'&&i===1?[1,-4.274,-3.046]:null)
    if(bay){
      for(const [lo,hi] of [[-a,bay[1]],[bay[2],a]]){
        rail((lo+hi)/2,b,hi-lo,0)
        far.box((lo+hi)/2,y+.5,b,hi-lo,1,.17,elm)
      }
    }else rail(0,t*b,w,0)
    rail(t*a,0,0,d)
    for(const out of [m,far]){
      out.box(0,y-.21,t*b,w+.5,.41,.42,pine)
      out.box(t*a,y-.21,0,.43,.41,d,oak)
      out.box(0,y-.28,t*(b+.29),w+.56,.12,.21,red)
    }
    if(!bay)far.box(0,y+.5,t*b,w,1,.17,elm)
    far.box(t*a,y+.5,0,.17,1,d,elm)
    if(l.levels===3)for(let k=-2;k<=2;k++){
      if(bay&&k*l.pitch>bay[1]&&k*l.pitch<bay[2])continue
      railPattern(n,k*l.pitch,y,t*(b+.07),l.pitch,true)
    }
  }
  rail(x,r,span,0)
  for(let k=0;k<18;k++){
    const v=r-(k+.5)*run/18,h=.2*(k+1)
    m.box(x,base+h/2,v,span,h,run/18,elm)
    n.box(x,base+h-.035,v+.13,span,.07,.07,oak)
    block(x,v,span,run/18,base+h,base)
  }
}

function facade(m,n,far,block,l,t){
  const {w,d,h,front,rear,deck,pitch,roof,over}=l,row=t>0?front:rear,b=d/2
  const upper=deck.length>1,head=upper?deck[1]-.43:h-.51,color=upper?red:oak
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.28,b,w+.34,.46,.34,color)
    out.box(0,h-.3,b+.19,w+.43,.14,.13,upper?pine:elm)
  }
  block(0,t*b,w+.34,.42,h,h-.51)
  rafterEnds(n,w,b,h,over,roof.wing,upper)
  for(let j=0;j<=row.length;j++){
    const u=j*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[.21,0],[.21,.09],[.15,.22],[.15,.27]],stone,'stone',8)
    m.lathe(x,.43,b,[[.145,0],[.122,h-.51]],color,'wood',8)
    far.box(x,h/2,b,.28,h,.28,color)
    block(u,t*b,.42,.42,h)
    if(upper||!j||j===row.length)corbel(n,x,h-.19,b-.25,upper,false)
    if(j===row.length)break
    const v=u+pitch/2,k=t*v,kind=row[j],span=pitch-.23
    // Inn chambers close three sides. In the tea galleries the front and
    // ends stay open above the balustrade, even in the distant silhouette.
    if(t<0||l.rooms[1]?.[0]==='bed'||l.use==='night'){
      for(let i=1;i<deck.length;i++){
        const lo=deck[i]+1,hi=(deck[i+1]??h)-.46
        if(t>0&&kind==='D')continue
        m.box(k,(lo+hi)/2,b,span,hi-lo,.11,paper,'paper')
        screen(n,k,(lo+hi)/2,b+.06,span,hi-lo,7,1)
        far.box(k,(lo+hi)/2,b,pitch,hi-lo,.12,lime)
        block(v,t*b,span,.14,hi,lo)
      }
    }
    if(kind==='D'){
      if(t>0){
        silkLamp(n,k-pitch/2,head+.06,b+.44,.7)
        if(upper)silkLamp(n,k+pitch/2,head+.06,b+.44,.7)
      }
      continue
    }
    if(kind==='O')continue
    const counter=kind==='C',cap=counter?1.03:kind==='L'?1.21:head
    m.box(k,(cap+.16)/2,b,span,cap-.16,.19,counter?elm:lime,counter?'wood':'lime')
    m.box(k,cap,b,span,.12,counter?.65:.25,oak)
    if(kind==='L'){
      m.box(k,(head+cap)/2,b,span,head-cap,.12,paper,'paper')
      screen(n,k,(head+cap)/2,b+.065,span,head-cap,8,1)
    }
    if(counter&&t>0)hanging(n,k,head-.05,b+.35,span-.21,.69,upper?1:row.length===5?0:2)
    const top=counter?cap+.06:head
    far.box(k,top/2,b,pitch,top,.19,counter?elm:lime)
    block(v,t*b,span,counter?.65:.25,top,.16)
  }
  for(const out of [m,n,far])out.face(0)
}

export function bridgeBackstreetKit(art,l,priceDeck=false,gap){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  const {w,d,h,name,deck,roof:r,over}=l
  for(const out of [m,far]){
    const close=out===m
    tiledRoof(out,2*r.hw,2*r.hd,r.rise,close&&deck[1]?'slate':'house',h,0,null,false,0,0,false,0,
      close?r:{hip:r.hip||.06,wing:r.wing,tint:r.tint},over)
    out.box(0,-.13,0,w+.5,.58,d+.5,stone,'stone')
  }
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.28,r)
  block(0,0,w+.5,d+.5,.16)
  for(const t of both){
    facade(m,n,far,block,l,t)
    const x=t*w/2,open=!deck[1]&&l.front.includes('O'),cap=open?1.06:deck[1]??h
    for(const out of [m,far]){
      out.box(x,.36,0,.32,.4,d,stone,'stone')
      out.box(x,(cap+.56)/2,0,.19,cap-.56,d,lime,'lime')
      out.box(x,cap,0,.27,.1,d,elm)
    }
    block(x,0,.32,d,cap+.05)
    if(deck[1]&&['guest','night','rest','store'].includes(l.use)){
      const low=deck[1]+1,high=h-.46
      m.box(x,(low+high)/2,0,.14,high-low,d,paper,'paper')
      n.face(t>0?1:3)
      screen(n,0,(low+high)/2,w/2+.076,d,high-low,16,1)
      n.face(0)
      block(x,0,.16,d,high,low)
    }
    if(t===1||l.through){
      const z=t*(d/2+.51)
      m.box(0,.005,z,l.pitch-.36,.15,.52,stone,'stone')
      block(0,z,l.pitch-.36,.52,.08)
    }
  }
  for(let j=0;j<=l.front.length;j++)m.box(j*l.pitch-w/2,h-.25,0,.25,.36,d,oak)
  for(let i=1;i<deck.length;i++)gallery(m,n,far,block,l,i,priceDeck,gap)
  furnish(m,n,block,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
