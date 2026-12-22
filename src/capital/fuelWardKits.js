import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {fuelStair} from './fuelWardVisits.js'
import {fuelRooms} from './fuelWardRooms.js'

const oak=0x513126,elm=0x92623e,lime=0xd5c5ab,paper=0xeadabb,stone=0x918a7e
const red=0x8a3929,pine=0x35584f,both=[-1,1]

// Four deck pieces leave an actual stairwell. Both handed flights meet
// full-depth landings, with the guard across the foot end upstairs only.
function stairs({m,n,far,block},l){
  const [base,y]=l.deck,{half,width,x,steps}=fuelStair(l),a=l.w/2,b=l.d/2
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
      out.box(0,y-.18,t*b,l.w+.37,.36,.37,l.formal?pine:oak)
      out.box(t*a,y-.18,0,.37,.36,l.d,oak)
    }
  }
  rail(x,half,width,0)
  const run=2*half/steps
  for(let i=1;i<=steps;i++){
    const h=(y-base)*i/steps,v=half-(i-.5)*run
    m.box(x,base+h/2,v,width,h,run,elm)
    n.box(x,base+h-.023,v+run/2-.02,width,.046,.057,oak)
    block(x,v,width,run,base+h,base)
  }
}

function elevation({m,n,far,block},l,t){
  const {grid,w,d,h,formal,deck,over}=l,b=d/2,col=formal?red:oak
  const row=t>0?l.front:l.rear
  for(const out of [m,n,far])out.face(t>0?0:2)
  for(const out of [m,far]){
    out.box(0,h-.26,b,w+.38,.44,.34,col)
    out.box(0,h-.16,b+.17,w+.46,.12,.14,formal?pine:elm)
  }
  block(0,t*b,w+.38,.42,h,h-.48)
  rafterEnds(n,w,b,h,over,l.roof.wing,formal)
  for(let i=0;i<=row.length;i++){
    const u=grid[i],x=t*u
    m.lathe(x,.16,b,[[.19,0],[.19,.12],[.142,.21],[.142,.26]],stone,'stone',8)
    m.lathe(x,.42,b,[[.141,0],[.122,h-.51]],col,'wood',8)
    far.box(x,h/2,b,.26,h,.26,col)
    block(u,t*b,.38,.38,h)
    if(formal||!i||i===row.length)corbel(n,x,h-.24,b-.35,formal,false)
    if(i===row.length)continue
    const pitch=grid[i+1]-u,v=u+pitch/2,k=t*v,width=pitch-.23
    for(const [level,base] of deck.entries()){
      const kind=level?(t>0?l.top[i]:'W'):row[i]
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
        if(l.through&&!l.top)for(const sign of both){
          const dx=sign*(pitch/2-.092),cap=Math.min(head,3.16)
          m.box(k+dx,(cap+base)/2,b-.41,.096,cap-base,.79,col)
          for(const y of [base+.29,cap-.27])n.box(k+dx,y,b-.41,.123,.076,.74,elm)
          block(v+t*dx,t*(b-.41),.113,.79,cap,base)
        }
        continue
      }
      if(kind==='O')continue
      const rail=kind==='R',sill=kind==='S'
      const cap=kind==='B'?head:base+(rail?.98:sill?.86:1.04)
      const high=kind==='W'?head:cap
      if(rail){
        m.box(k,base+.16,b,width,.11,.14,elm)
        for(let j=-2;j<=2;j++)m.box(k+width*j/5,base+.57,b,.069,.83,.075,col)
      }else{
        m.box(k,(base+cap)/2,b,width,cap-base,.18,sill?elm:lime,sill?'wood':'lime')
        if(sill)apron(n,k,base+.48,b+.101,width,formal)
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

// A second row of posts picks up the crossbeams on the deep ranges.
// The bin rails, masonry fire cheeks and bed screens stop short of the
// work station. The service opening is always on the aisle side.
function innerFrame({m,n,far,block},l){
  const {partition,grid,deck,w,d,h}=l
  if(!partition)return
  const span=l.pitch/2,b=d/2
  const head=deck[1]??h-.28
  for(const side of both){
    const x=side*span
    const front=partition==='counter'||partition==='sleep'
    const v=(front?1:-1)*(b-1.26)
    m.box(x,(head+.16)/2,v,.17,head-.16,.17,oak)
    block(x,v,.19,.19,head)
    m.box(x,head-.12,0,.19,.24,d,elm)
    if(partition==='scales'){
      const end=side*(w/2-.12)
      for(const out of [m,far]){
        out.box((x+end)/2,head-.36,v,Math.abs(x-end),.32,.26,oak)
        out.box(side*grid.at(-2),head/2,v,.22,head,.22,elm)
      }
      block(side*grid.at(-2),v,.22,.22,head)
      for(const t of both)n.beam([x,head-1.13,v],[x,head-.28,v+t*.87],.13,.14,elm)
      continue
    }
    if(partition==='rack'){
      for(const y of [.37,1.08,1.63])m.box(x,y,(v-b)/2,.12,.094,b+v,elm)
      block(x,(v-b)/2,.14,b+v,1.68)
      continue
    }
    const high=partition==='sleep'?2.39:partition==='counter'?1.08:1.84
    const z=(v+(front?b:-b))/2,fire=partition==='hearth'
    m.box(x,(high+.16)/2,z,.14,high-.16,1.26,fire?stone:elm,fire?'stone':'wood')
    m.box(x,high,z,.23,.1,1.32,fire?0x544c43:oak)
    block(x,z,.23,1.32,high+.06)
    if(partition==='sleep')for(let j=0;j<6;j++)n.box(x-side*.08,1.29,z+j*.19-.47,.045,1.98,.05,oak)
  }
}

export function fuelWardKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...o)=>contacts.push(o),kit={m,n,far,block}
  const {name,w,d,h,roof:r,over}=l
  tiledRoof(m,2*r.hw,2*r.hd,r.rise,l.formal?'slate':'house',h,0,null,false,0,0,false,0,r,over)
  tiledRoof(far,2*r.hw,2*r.hd,r.rise,'house',h,0,null,false,0,0,false,0,
    {hip:r.hip||.035,wing:r.wing,tint:r.tint})
  block(0,0,2*r.hw,2*r.hd,h+r.rise,h-.24,r)
  for(const out of [m,far])out.box(0,-.1,0,w+.48,.52,d+.48,stone,'stone')
  block(0,0,w+.48,d+.48,.16)
  for(const t of both){
    elevation(kit,l,t)
    const x=t*w/2,open=l.front.includes('O')&&l.levels===1
    const cap=open?1.05:h-.11
    for(const out of [m,far]){
      out.box(x,.36,0,.3,.4,d,stone,'stone')
      out.box(x,(cap+.56)/2,0,.17,cap-.56,d,lime,'lime')
      out.box(x,cap,0,.23,.13,d,oak)
    }
    block(x,0,.3,d,cap+.06)
  }
  for(let i=0;i<=l.front.length;i++)m.box(l.grid[i],h-.24,0,.21,.37,d+.36,oak)
  if(l.levels===2)stairs(kit,l)
  innerFrame(kit,l)
  fuelRooms(kit,l)
  return {body:m.finish(name),detail:n.finish(name+'·细作'),shell:far.finish(name+'·远景'),contacts}
}
