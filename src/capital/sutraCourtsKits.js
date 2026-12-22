import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen,apron} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {courtFlight} from './sutraCourtsPlan.js'
import {furnish} from './sutraCourtsRooms.js'

const oak=0x543125,red=0x873629,elm=0x9a633d,celadon=0x396058
const gold=0xc5974d,lime=0xd7c5a6,stone=0x978e7f,paper=0xf1dfbd,both=[-1,1]

// Work in a stair frame so the well, stringers, landings and rails turn
// together. A second flight stacks thin treads above the first one.
function stair({m,n,far,block},l,i){
  const {at,offset,half,width}=courtFlight(l)
  const a=(l.transverse?l.d:l.w)/2,b=(l.transverse?l.w:l.d)/2
  const floor=l.deck[i],base=l.deck[i-1]
  for(const out of [m,n,far])out.face(l.transverse?1:0)
  function contact(x,z,w,d,h,lo){
    block(...at(x,z),l.transverse?d:w,l.transverse?w:d,h,lo)
  }
  function slab(x,z,w,d){
    m.box(x,floor-.105,z,w,.21,d,elm)
    contact(x,z,w,d,floor,floor-.21)
  }
  function rail(x,z,w,d){
    const count=Math.ceil((w+d)/.39)
    for(const y of [.14,.97])m.box(x,floor+y,z,w+.11,.105,d+.11,red)
    for(let k=0;k<=count;k++){
      const u=x+w*(k/count-.5),v=z+d*(k/count-.5)
      n.box(u,floor+.56,v,.074,.82,.074,oak)
      if(k%3===0)n.box(u,floor+1.045,v,.133,.07,.133,gold)
    }
    contact(x,z,w+.12,d+.12,floor+1.08,floor)
  }
  for(const t of both){
    const x=offset+t*width/2
    slab(0,t*(b+half)/2,a*2,b-half)
    slab((x+t*a)/2,0,a-t*x,half*2)
    rail(x,0,0,2*half)
    m.beam([x,base+.11,half],[x,floor,-half],.13,.19,oak)
    m.beam([x,base+.92,half],[x,floor+.91,-half],.068,.081,red)
    for(let k=0;k<=8;k++)n.box(x,base+.48+k*.4,half*(1-k/4),.06,.87,.06,elm)
    contact(x,0,.14,2*half,floor,base)
    for(const out of [m,far]){
      out.box(0,floor-.19,t*b,2*a+.35,.37,.36,oak)
      out.box(t*a,floor-.19,0,.37,.37,2*b,oak)
    }
  }
  if(i===l.levels-1)rail(offset,half,width,0)
  const steps=16,run=2*half/steps
  for(let k=1;k<=steps;k++){
    const z=half-(k-.5)*run,h=(floor-base)*k/steps,depth=i>1?.18:h
    m.box(offset,base+h-depth/2,z,width,depth,run,elm)
    n.box(offset,base+h-.021,z+run/2-.018,width,.042,.065,oak)
    contact(offset,z,width,run,base+h,base+h-depth)
  }
  far.box(0,floor-.1,0,2*a,.2,2*b,elm)
  for(const out of [m,n,far])out.face(0)
}

// Each bay is closed only up to its own transom. Open the long sides of
// the two deep porches above a seat rail so light reaches the passage.
function face({m,n,far,block},l,side){
  const end=side%2,length=end?l.d:l.w,b=(end?l.w:l.d)/2
  const count=end?Math.max(2,Math.round(length/3)):l.bays,pitch=length/count
  const {h,frame,deck}=l,t=side>=2?-1:1
  const formal=l.levels===3||frame==='gate',color=frame==='shed'||frame==='porch'?oak:red
  for(const out of [m,n,far])out.face(side)
  function contact(x,z,w,d,hi,lo=0){
    if(end)block(t*z,-t*x,d,w,hi,lo)
    else block(t*x,t*z,w,d,hi,lo)
  }
  for(const out of [m,far]){
    out.box(0,h-.3,b,length+.31,.42,.31,color)
    out.box(0,h-.25,b+.16,length+.34,.105,.089,celadon)
  }
  contact(0,b,length+.34,.36,h,h-.52)
  if(!end||l.roof.hip>.5)rafterEnds(n,length,b,h,l.over,l.roof.wing,formal)
  for(let j=0;j<=count;j++){
    const x=pitch*j-length/2
    if(!end||(j&&j<count)){
      m.lathe(x,.16,b,[[.193,0],[.193,.096],[.151,.178],[.151,.23]],stone,'stone',8)
      m.lathe(x,.39,b,[[.14,0],[.127,h-.5]],color,'wood',10)
      far.box(x,h/2,b,.26,h,.26,color)
      contact(x,b,.29,.29,h)
      contact(x,b,.39,.39,.39)
      corbel(n,x,h-.29,b-.36,formal,false)
      n.box(x,h-.61,b,.35,.145,.345,celadon)
      if(formal)for(const y of [.41,h-.71])n.lathe(x,y,b,[[.147,0],[.147,.063]],gold,'stone',10)
    }
    if(j===count)continue
    const u=x+pitch/2,w=pitch-.23
    for(const [i,y] of deck.entries()){
      const top=deck[i+1]?deck[i+1]-.33:h-.49
      const row=i?l.upper[i-1]:t>0?l.front:l.rear
      const open=frame==='porch'||frame==='gallery'||(i&&i===l.levels-1&&formal)
      const kind=end?(open?'R':frame==='shed'||j%2?'B':'W'):row[t>0?j:count-j-1]
      if(kind==='O')continue
      if(kind==='D'){
        const lintel=Math.min(3.22,top)
        if(top>lintel){
          m.box(u,(lintel+top)/2,b,w,top-lintel,.11,paper,'paper')
          screen(n,u,(lintel+top)/2,b+.067,w,top-lintel,9,1)
          contact(u,b,w,.15,top,lintel)
        }
        m.box(u,lintel,b,w,.136,.26,celadon)
        contact(u,b,w,.26,lintel+.07,lintel-.07)
        for(const s of both){
          const a=u+s*(pitch/2-.11)
          if(frame!=='porch'){
            m.box(a,(lintel+y)/2,b-.27,.105,lintel-y,.54,oak)
            for(const dy of [.35,lintel-.31])n.box(a,dy,b-.27,.146,.082,.51,gold)
            contact(a,b-.27,.15,.55,lintel,y)
          }
          if(side===0&&(s<0||l.levels>1||formal))silkLamp(n,a,lintel,b+.35,formal?.81:.61)
        }
        continue
      }
      const cap=kind==='B'?top:y+(kind==='C'?.83:.99)
      const high=kind==='W'?top:cap
      if(kind==='R'){
        m.box(u,y+.17,b,w,.105,.136,elm)
        for(let k=-2;k<=2;k++)m.box(u+w*k/5,y+.58,b,.078,.8,.08,color)
      }else{
        m.box(u,(y+cap)/2,b,w,cap-y,.17,kind==='C'?elm:lime,kind==='C'?'wood':'lime')
        if(kind==='C')apron(n,u,y+.47,b+.106,w,false)
        if(kind==='W'){
          m.box(u,(top+cap)/2,b,w,top-cap,.082,paper,'paper')
          screen(n,u,(top+cap)/2,b+.05,w,top-cap,8,formal?2:1)
        }
      }
      if(kind!=='B')m.box(u,cap,b,w,.112,kind==='C'?.61:.24,color)
      far.box(u,(high+y)/2,b,pitch,high-y,.16,kind==='R'||kind==='C'?elm:lime)
      contact(u,b,w,kind==='C'?.61:.24,high+.055,y)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

function timber({m,n,block},l){
  const {w,d,h,frame,pitch}=l
  const a=w/2,b=d/2
  for(let i=0;i<=l.bays;i++){
    const x=i*pitch-a
    m.box(x,h-.255,0,.235,.36,d+.32,oak)
    if(i&&i<l.bays){
      for(const t of both){
        n.beam([x,h-.92,t*b],[x,h-.34,t*(b-.78)],.104,.15,elm)
        // Short king posts and purlins under the raised centre span.
        n.box(x,h+.23,t*b*.41,.16,.78,.16,red)
      }
      m.box(x,h+.64,0,.17,.21,b,elm)
    }
  }
  if(l.bays>1)for(const t of both)m.box(0,h+.46,t*b*.41,w-pitch,.13,.145,oak)
  if(frame==='bell'||frame==='treasury'){
    // The crossing beams carry a recessed octagonal ceiling above the
    // top gallery. Leave the stairwell and the west bell cradle outside.
    const r=pitch/2,y=h-.47
    for(const t of both)m.box(0,y,t*r,pitch+.16,.21,.18,celadon)
    const corner=(j,r,b)=>[r*Math.cos(j*Math.PI/4),b,r*Math.sin(j*Math.PI/4)]
    for(let j=0;j<8;j++){
      for(let k=0;k<3;k++){
        const radius=r*(.95-k*.18),base=y+.15*k
        m.beam(corner(j,radius,base),corner(j+1,radius,base),.16,.18,k===1?red:celadon)
        n.beam(corner(j,radius,base-.09),corner(j+1,radius,base-.09),.06,.044,gold)
      }
      m.beam(corner(j,r*1.4,y),corner(j,r*.31,y+.52),.11,.16,oak)
      const centre=[0,y+.56,0]
      n.quad('wood',j%2?gold:elm,corner(j,r*.6,y+.36),corner(j+1,r*.6,y+.36),centre,centre)
    }
    n.lathe(0,y+.21,0,[[0,0],[.12,.09],[.37,.18],[.21,.29],[.18,.37]],gold,'stone',12)
  }
  if(frame==='treasury'||frame==='drying'){
    // Secondary posts define a three-aisled ground floor. Stop the inner
    // arcade at the first floor, short of the stacked eastern stairs.
    const head=l.deck[1]??h-.2
    for(const s of both){
      const x=s*pitch*.68
      m.box(x,head-.27,0,.24,.36,d,celadon)
      for(const t of both){
        const z=t*b*.51
        m.lathe(x,.16,z,[[.235,0],[.235,.19],[.15,.25],[.14,head-.45]],red,'wood',10)
        m.box(x,head-.49,z,.55,.16,.61,oak)
        for(const u of both)n.beam([x,head-.98,z],[x,head-.41,z+u*.67],.13,.112,gold)
        block(x,z,.47,.47,head)
      }
    }
  }
}

export function sutraCourtsKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...o)=>contacts.push(o),kit={m,n,far,block}
  const {name,w,d,h,roof:r,over}=l
  const style=l.frame==='bell'?'spire':l.frame==='treasury'?'jade':'slate'
  tiledRoof(m,2*r.hw,2*r.hd,r.rise,style,h,0,null,false,0,0,false,0,r,over)
  tiledRoof(far,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,
    {hip:r.hip||.025,wing:r.wing,tint:r.tint})
  if(style==='spire')far.lathe(0,h+r.rise,0,[[.59,0],[.15,1],[.09,3.52]],gold,'stone',7)
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.25,r)
  for(const out of [m,far])out.box(0,-.1,0,w+.48,.52,d+.48,stone,'stone')
  block(0,0,w+.48,d+.48,.16)
  for(let side=0;side<4;side++)face(kit,l,side)
  timber(kit,l)
  for(let i=1;i<l.levels;i++){
    stair(kit,l,i)
    if(l.levels!==3&&l.frame!=='gallery')continue
    const eave=l.deck[i]-.24,rim=i===1?l.over:l.over*.86
    const skirt={hw:w/2+rim,hd:d/2+rim,eave,rise:.57,collar:[w/2,d/2],wing:.24,tint:r.tint}
    for(const out of [m,far])tiledRoof(out,2*skirt.hw,2*skirt.hd,skirt.rise,'house',
      eave,0,[w,d],false,0,0,false,0,skirt)
    block(0,0,2*skirt.hw,2*skirt.hd,eave+skirt.rise,eave-.18,skirt)
  }
  furnish(kit,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远厢'),contacts}
}
