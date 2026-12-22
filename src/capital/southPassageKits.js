import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {southStair} from './southPassageVisits.js'
import {southRooms} from './southPassageRooms.js'

const oak=0x513126,elm=0x92623e,lime=0xd5c5ab,paper=0xeadabb,stone=0x918a7e
const red=0x8a3929,pine=0x35584f,both=[-1,1]

// Four deck pieces leave an actual stairwell. Both handed flights meet
// full-depth landings, with the guard across the foot end upstairs only.
function stairs({m,n,far,block},l,level){
  const base=l.deck[level-1],y=l.deck[level],{half,width,x,steps}=southStair(l),a=l.w/2,b=l.d/2
  function slab(u,v,w,d){
    m.box(u,y-.11,v,w,.22,d,elm)
    block(u,v,w,d,y,y-.22)
  }
  function rail(u,v,w,d){
    const count=Math.ceil((w+d)/.39)
    for(const h of [.16,.99])m.box(u,y+h,v,w+.12,.106,d+.12,oak)
    for(let i=0;i<=count;i++)n.box(u+w*(i/count-.5),y+.57,v+d*(i/count-.5),.07,.81,.07,elm)
    block(u,v,w+.12,d+.12,y+1.05,y)
  }
  for(const t of both){
    const edge=x+t*width/2
    slab(0,t*(half+b)/2,l.w,b-half)
    slab((edge+t*a)/2,0,a-t*edge,2*half)
    rail(edge,0,0,2*half)
    m.beam([edge,base+.12,half],[edge,y,-half],.15,.2,oak)
    block(edge,0,.12,2*half,y,base)
    for(const out of [m,far]){
      out.box(0,y-.18,t*b,l.w+.37,.36,.37,l.levels===3?pine:oak)
      out.box(t*a,y-.18,0,.37,.36,l.d,oak)
    }
  }
  if(level===l.levels-1)rail(x,half,width,0)
  const run=2*half/steps
  for(let i=1;i<=steps;i++){
    const h=(y-base)*i/steps,v=half-(i-.5)*run
    // On the upper flight a thin tread leaves the lower flight clear.
    const depth=level===1?h:.21
    m.box(x,base+h-depth/2,v,width,depth,run,elm)
    n.box(x,base+h-.023,v+run/2-.02,width,.046,.057,oak)
    block(x,v,width,run,base+h,base+h-depth)
  }
}

// The awning is hinged at the lintel, with a pair of open stays. Its
// cloth valance and the shelf sit outside the goods bay, clear of the door.
function awning(m,n,far,k,b,width,head,formal){
  const h=Math.min(3.06,head-.07),out=b+.56
  for(const writer of [m,far]){
    writer.beam([k,h,b],[k,h-.26,out],width,.083,formal?pine:elm,'wood',true)
    writer.box(k,h-.27,out,width+.07,.095,.093,oak)
  }
  for(const t of both){
    const x=k+t*(width/2-.063)
    m.beam([x,h-.96,b],[x,h-.28,out],.072,.08,elm)
  }
  hanging(n,k,h-.28,out,width-.08,.42,formal?1:2,.034)
}

function elevation({m,n,far,block},l,t){
  const {pitch,w,d,h,deck,over}=l,b=d/2,formal=l.levels>1||l.roof.hip>.5,col=formal?red:oak
  const row=t>0?l.front:l.rear
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.26,b,w+.38,.44,.34,col)
    out.box(0,h-.16,b+.17,w+.46,.12,.14,formal?pine:elm)
  }
  block(0,t*b,w+.38,.42,h,h-.48)
  rafterEnds(n,w,b,h,over,l.roof.wing,formal)
  for(let i=0;i<=row.length;i++){
    const u=i*pitch-w/2,x=t*u
    m.lathe(x,.16,b,[[.19,0],[.19,.12],[.142,.21],[.142,.26]],stone,'stone',8)
    m.lathe(x,.42,b,[[.141,0],[.122,h-.51]],col,'wood',8)
    far.box(x,h/2,b,.26,h,.26,col)
    block(u,t*b,.38,.38,h)
    if(formal||!i||i===row.length)corbel(n,x,h-.24,b-.35,formal,false)
    if(i===row.length)continue
    const v=u+pitch/2,k=t*v,width=pitch-.23
    for(const [level,base] of deck.entries()){
      const crown=level===2
      const kind=!level?row[i]:crown?'R':t>0?l.upper[i]:l.upper[i]==='R'?'W':'B'
      const head=deck[level+1]?deck[level+1]-.34:h-.46
      if(kind==='D'){
        if(l.through&&head>3.22){
          // A high transom shortens the folding leaves at the two gates.
          const lo=3.16
          m.box(k,lo,b,width,.14,.24,col)
          m.box(k,(head+lo)/2,b,width,head-lo,.095,paper,'paper')
          screen(n,k,(head+lo)/2,b+.055,width,head-lo,10,1)
          block(v,t*b,width,.24,head,lo-.07)
        }
        if(t>0){
          silkLamp(n,k-pitch/2,head,b+.36,.61)
          if(formal)silkLamp(n,k+pitch/2,head,b+.36,.61)
        }
        // Retracted door leaves turn into the hall at the two jambs.
        if(l.through)for(const sign of both){
          const dx=sign*(pitch/2-.092),cap=Math.min(head,3.16)
          m.box(k+dx,(cap+base)/2,b-.22,.096,cap-base,.41,col)
          for(const y of [base+.29,cap-.27])n.box(k+dx,y,b-.22,.123,.076,.39,elm)
          block(v+t*dx,t*(b-.22),.113,.41,cap,base)
        }
        continue
      }
      if(kind==='O'){
        if(t>0&&head>3.4){
          for(const j of both){
            const u=k+j*(width/2-.02)
            m.beam([u,head-.67,b],[u-j*.58,head-.035,b],.099,.125,col)
          }
        }
        continue
      }
      const rail=kind==='R',sill=kind==='S'||kind==='A'
      if(kind==='A'){
        awning(m,n,far,k,b,width,head,formal)
        block(v,t*(b+.31),width,.65,Math.min(3.06,head-.07)+.05,Math.min(3.06,head-.07)-.34)
      }
      const cap=kind==='B'?head:base+(rail?.98:sill?.86:1.04)
      const high=kind==='W'?head:cap
      if(rail){
        m.box(k,base+.16,b,width,.11,.14,elm)
        for(let j=-2;j<=2;j++)m.box(k+width*j/5,base+.57,b,.069,.83,.075,col)
      }else{
        m.box(k,(base+cap)/2,b,width,cap-base,.18,sill?elm:lime,sill?'wood':'lime')
        if(sill){
          apron(n,k,base+.48,b+.101,width,formal)
          // Lidded caddies on the selling ledge, set back from the drip.
          for(const j of [-1,0,1]){
            const a=k+j*width*.25
            n.lathe(a,cap+.055,b+.09,[[.087,0],[.134,.12],[.093,.21],[0,.21]],pine,'glaze',8)
            n.box(a,cap+.286,b+.09,.2,.052,.2,elm)
          }
        }
        if(kind==='W'){
          m.box(k,(head+cap)/2,b,width,head-cap,.093,paper,'paper')
          screen(n,k,(head+cap)/2,b+.052,width,head-cap,8,formal?2:1)
        }
      }
      if(kind!=='B')m.box(k,cap,b,width,.108,sill?.7:.24,col)
      far.box(k,(base+high)/2,b,pitch,high-base,.15,rail||sill?elm:lime)
      block(v,t*b,width,sill?.7:.24,high+.05,base)
    }
  }
  for(const out of [m,n,far])out.face(0)
}

export function southPassageKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...o)=>contacts.push(o),kit={m,n,far,block}
  const {name,w,d,h,roof:r,over}=l
  tiledRoof(m,2*r.hw,2*r.hd,r.rise,l.levels>1||l.w>11?'slate':'house',h,0,null,false,0,0,false,0,r,over)
  tiledRoof(far,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,
    {hip:r.hip||.035,wing:r.wing,tint:r.tint})
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.24,r)
  for(const out of [m,far])out.box(0,-.1,0,w+.48,.52,d+.48,stone,'stone')
  block(0,0,w+.48,d+.48,.16)
  for(const t of both){
    elevation(kit,l,t)
    if(t>0||l.through){
      const z=t*(d/2+.485)
      m.box(0,-.045,z,l.pitch-.38,.254,.49,stone,'stone')
      block(0,z,l.pitch-.38,.49,.082)
    }
    const x=t*w/2,open=l.front.includes('O')&&l.levels===1
    const cap=open?1.05:l.deck[2]?l.deck[2]+.99:h-.11
    for(const out of [m,far]){
      out.box(x,.36,0,.3,.4,d,stone,'stone')
      out.box(x,(cap+.56)/2,0,.17,cap-.56,d,lime,'lime')
      out.box(x,cap,0,.23,.13,d,oak)
    }
    block(x,0,.3,d,cap+.06)
    if(l.deck[2])for(const z of [-d/4,0,d/4]){
      m.box(x,(h+cap)/2,z,.175,h-cap,.175,red)
      block(x,z,.18,.18,h,cap)
      n.beam([x,h-.9,z],[x,h-.29,z+.64*t],.09,.14,elm)
    }
  }
  for(let i=0;i<=l.front.length;i++)m.box(i*l.pitch-w/2,h-.24,0,.21,.37,d+.36,oak)
  for(let level=1;level<l.levels;level++)stairs(kit,l,level)
  if(l.front.length===5){
    // Two inner bents frame the wide counting and drum halls. Keep the
    // central aisle and the change of direction at the stair head clear.
    for(const t of both){
      const x=-l.hand*l.pitch,z=t*(d/2-.86)
      m.box(x,h/2,z,.24,h,.24,red)
      block(x,z,.24,.24,h)
      for(const y of l.deck)m.beam([x,y+2.31,z],[x+l.hand*.65,y+2.9,z],.12,.13,oak)
    }
  }
  if(l.levels===3){
    // A four-sided drip roof meets the top gallery. Leave its centre
    // hollow in both meshes, including the stair head and landings.
    const skirt={hw:w/2+.71,hd:d/2+.71,eave:l.deck[2]-.23,rise:.55,
      collar:[w/2,d/2],wing:.22,tint:r.tint}
    for(const out of [m,far])tiledRoof(out,2*skirt.hw,2*skirt.hd,skirt.rise,'house',
      skirt.eave,0,[w,d],false,0,0,false,0,skirt)
    block(0,0,2*skirt.hw,2*skirt.hd,skirt.eave+skirt.rise,skirt.eave-.18,skirt)
  }
  southRooms(kit,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
