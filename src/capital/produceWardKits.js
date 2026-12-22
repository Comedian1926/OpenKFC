import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof,roofLantern} from '../architecture/roof.js'
import {lanternRoof} from '../architecture/rooflines.js'
import {screen,rafterEnds,corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {porcelain,table,teaService} from '../architecture/shops.js'
import {loomWardKit} from './loomWardKits.js'

const sides=[-1,1],oak=0x4b3024,elm=0x99613c,stone=0x988979,lime=0xd9c6a5,reed=0xc19555
const base=.16,floor=3.36

// Wicker feet, flared sides and bound lip. The large dark leaves sit
// behind the pale cut stems. Round fruit is piled in two offset layers.
function hamper(m,n,x,y,z,kind){
  m.lathe(x,y,z,[[.24,0],[.38,.28],[.39,.34],[.33,.34],[.31,.27],[0,.27]],reed,'wood',9)
  for(const h of [.12,.28])n.lathe(x,y+h,z,[[.26+h*.44,0],[.27+h*.44,.035]],oak,'wood',9)
  if(kind==='grain'){
    m.lathe(x,y+.27,z,[[.33,0],[.22,.11],[0,.14]],0xdab471,'stone',9)
    n.beam([x,y+.38,z],[x+.23,y+.66,z+.09],.1,.045,elm,'wood',true)
  }else if(kind==='leaf'){
    for(let i=0;i<7;i++){
      const a=i*2.4,u=Math.sin(a),v=Math.cos(a)
      const foot=[x+.2*u,y+.29,z+.2*v],tip=[x+.34*u,y+.56+i*.025,z+.34*v]
      m.beam(foot,tip,.095,.09,0xbec584,'wood',true)
      n.beam(tip,[x+.48*u,y+.73+i*.026,z+.48*v],.24,.064,i%2?0x547637:0x78984d,'wood',true)
    }
  }else{
    for(let i=0;i<5;i++){
      const u=x+.21*Math.sin(i*1.257),v=z+.21*Math.cos(i*1.257)
      m.lathe(u,y+.27,v,[[.085,0],[.133,.12],[.102,.22],[0,.25]],i%2?0x687939:0xa9993e,'wood',6)
    }
    n.lathe(x,y+.43,z,[[.1,0],[.155,.13],[.09,.26],[0,.28]],0xc9913d,'wood',7)
  }
}

function lodging(m,n,block,x,y,z,w,d){
  m.box(x,y+.23,z,w,.46,d,elm)
  m.box(x,y+.51,z,w-.04,.1,d-.08,0x708a80,'loom')
  n.box(x,y+.65,z-d/2+.26,w*.68,.18,.31,0xdbc38c,'loom')
  block(x,z,w,d,y+.74,y)
}

// A scale and ledger below the family gallery. The stairs occupy the
// east bay of the local frame. Both landings lie outside the 4.8 m cut.
function weighing(m,n,block){
  for(const [x,z,w,d] of [[-1,0,7.4,8.2],[3.7,3.25,2,1.7],[3.7,-3.25,2,1.7]]){
    m.box(x,floor-.1,z,w,.2,d,elm)
    block(x,z,w,d,floor,floor-.2)
  }
  for(let i=0;i<16;i++){
    const z=2.25-.3*i,h=.2*(i+1)
    m.box(3.7,base+h/2,z,2,h,.3,elm)
    n.box(3.7,base+h-.03,z+.12,2,.06,.06,oak)
    block(3.7,z,2,.3,base+h,base)
  }
  m.box(2.7,1.76,0,.16,3.2,4.8,lime,'lime')
  block(2.7,0,.16,4.8,floor,base)
  m.beam([2.82,1.27,2.4],[2.82,4.47,-2.4],.1,.115,oak)
  for(let i=0;i<=8;i++)m.box(2.82,.74+.4*i,2.4-.6*i,.08,1.06,.08,elm)
  for(const [x,z,w,d] of [[2.7,0,.14,4.8],[3.7,2.4,2,.14],[0,4.04,9.4,.15]]){
    for(const h of [.15,.94])m.box(x,floor+h,z,w,.12,d,oak)
    const count=Math.ceil(Math.max(w,d)/.37)
    for(let i=0;i<=count;i++){
      const t=i/count-.5
      n.box(x+(w>d?w*t:0),floor+.54,z+(d>w?d*t:0),.083,.86,.083,elm)
    }
    block(x,z,w,d,floor+1,floor)
  }
  lodging(m,n,block,-3.18,floor,-1.91,2.11,2.98)
  m.box(-1.91,floor+1.34,-1.86,.14,2.68,3.33,lime,'lime')
  block(-1.91,-1.86,.14,3.33,floor+2.68,floor)
  const top=table(m,-2.88,floor,1.36,2.43,1.09)
  teaService(n,-2.88,top,1.36)
  block(-2.88,1.36,2.43,1.09,top+.29,floor)
  // Suspended steelyard with a stone counterweight and three pan cords.
  m.box(-2.92,1.97,1.18,2.8,.104,.1,elm)
  n.box(-2.48,2.61,1.18,.045,1.28,.045,reed)
  for(let i=0;i<3;i++){
    const a=i*2.094
    n.beam([-3.73,1.94,1.18],[-3.73+.46*Math.cos(a),.91,1.18+.46*Math.sin(a)],.026,.026,reed)
  }
  m.lathe(-3.73,.74,1.18,[[0,0],[.49,.14],[.49,.18],[0,.09]],0x8b7146,'stone',12)
  n.box(-1.8,1.72,1.18,.029,.46,.029,reed)
  m.lathe(-1.8,1.28,1.18,[[.17,0],[.12,.26],[0,.26]],0x50483b,'stone',7)
  block(-2.92,1.18,2.81,1,2.05,.74)
  const desk=table(m,-2.87,base,-1.48,2.42,1.21)
  for(const s of sides)n.box(-2.87+s*.23,desk+.034,-1.48,.44,.068,.52,0xead5a6,'paper')
  n.box(-2.06,desk+.045,-1.48,.27,.09,.36,0x443c34,'stone')
  for(let i=0;i<6;i++)n.box(-3.18+i*.119,desk+.071,-1.48,.012,.009,.36,oak)
  block(-2.87,-1.48,2.42,1.21,1.23,base)
}

function stock(m,n,block,{use,w,d}){
  const a=w/2,b=d/2
  if(use==='scale')return weighing(m,n,block)
  if(use==='bunk'||use==='mat'){
    lodging(m,n,block,-a+.88,base,-.12,1.28,2.13)
    const seat=use==='mat'
    m.box(a-.81,.41,-.5,1.22,.5,1.24,elm)
    if(seat){
      n.box(a-.81,.68,-.5,1.15,.04,1.19,reed,'loom')
      for(let i=0;i<5;i++)n.box(a-.81,.75+i*.095,-.53,.87,.094,.74,i%2?0x92805b:0xc89857,'loom')
      for(let i=0;i<14;i++)m.box(-1.88,2.92-i*.071,b-.21,1.65,.056,.06,reed)
    }else porcelain(n,a-.81,.66,-.5,.21,.42,0x5b7a70)
    block(a-.81,-.5,1.22,1.24,seat?1.18:1.08,base)
    return
  }
  if(use==='granary'){
    for(const s of sides){
      const x=s*2.73
      for(let j=0;j<3;j++){
        const z=-1.4+1.4*j
        m.lathe(x,base,z,[[.56,0],[.65,1.26],[.67,1.36],[.6,1.36],[0,1.28]],elm,'wood',10)
        for(const h of [.33,.96,1.4])n.lathe(x,h,z,[[.56+h*.08,0],[.566+h*.08,.065]],oak,'wood',10)
        m.lathe(x,1.44,z,[[.59,0],[.25,.19],[0,.21]],reed,'stone',10)
      }
      block(x,0,1.34,4.15,1.66,base)
    }
    return
  }
  for(const s of sides){
    const x=s*(a/2+.43)
    if(use==='pickle'){
      for(let j=-1;j<=1;j++){
        const z=j*1.02,h=1.16+.16*j
        m.lathe(x,base,z,[[.29,0],[.47,.66],[.42,h-.13],[.31,h],[.37,h+.06],[0,h+.06]],
          s>0?0x795138:0x536a56,'stone',10)
        n.lathe(x,base+h+.06,z,[[.38,0],[.31,.1],[0,.11]],0x904c34,'loom',10)
      }
      block(x,0,.96,3.03,1.67,base)
      continue
    }
    if(use==='broth'&&s<0){
      m.box(x,.62,-.33,1.32,.92,1.41,stone,'stone')
      m.box(x,.55,.39,.66,.51,.03,0x392c24)
      m.lathe(x,1.08,-.33,[[.27,0],[.55,.24],[.55,.28],[0,.19]],0x484337,'stone',11)
      n.beam([x-.3,1.3,-.41],[x+.38,1.59,-.29],.049,.05,reed)
      block(x,-.33,1.32,1.41,1.58,base)
      continue
    }
    const z=use==='greens'?.36:use==='melon'?-.54:0
    const width=use==='greens'?1.77:1.2
    const h=table(m,x,base,z,width,.95)
    if(use==='broth')teaService(n,x,h,z)
    else if(use==='greens'){
      for(const t of sides)hamper(m,n,x+t*.42,h,z,s===t?'leaf':'grain')
    }else hamper(m,n,x,h,z,use==='beans'?'grain':'melon')
    block(x,z,width,.98,h+(use==='greens'?.9:.6),base)
  }
}

export function produceWardKit(art,lot){
  if(!lot.prototype?.startsWith('produce/'))return loomWardKit(art,lot)
  const {use,name,w,d,h,rise,wing,hip,over,front:[[u,span,recess]]}=lot
  const a=w/2,b=d/2,high=use==='scale',open=use==='greens'||use==='melon'
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const roof={hw:a+over,hd:b+over,eave:h,rise,hip,wing,tint:high?0x56696b:open?0x857968:0x757977}
  if(!hip)Object.assign(roof,{gable:use==='mat'?'round':'brick',local:true,lined:true})
  if(high)roof.sweep=.21
  m.box(0,-.055,0,w+.54,.43,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,base)
  function wall(x,z,l,r){
    for(const out of [m,far])out.box(x,h/2,z,l,h-.32,r,lime,'lime')
    m.box(x,.4,z,l+.03,.5,r+.03,stone,'stone')
    block(x,z,l,r,h-.16,base)
  }
  wall(0,-b,w,.19)
  for(const s of sides){
    if(!open)wall(s*a,0,.19,d)
    for(const out of [m,far])out.box(0,h-.24,s*b,w+.4,.31,.32,oak)
    n.face(s===1?0:2)
    rafterEnds(n,w,b,h,over,wing,high)
    n.face(0)
  }
  // Paired portal posts support the main lintel. The short market
  // shelters open along both end bays under diagonal knee braces.
  for(const x of [-a,-span/2-.1,span/2+.1,a]){
    for(const out of [m,far])out.box(x,h/2,b,.2,h,.2,elm)
    m.box(x,h-.23,0,.18,.27,d+.69,oak)
    n.box(x,.28,b,.29,.25,.29,stone,'stone')
    block(x,b,.2,.2,h)
    if(open)m.beam([x,h-.89,b],[x,h-.31,b-.73],.12,.13,oak)
    if(high)corbel(n,x,h-.18,b-.16,true,false)
  }
  function frontWall(y,top,offset){
    const z=b-offset,lintel=top-.29
    for(const out of [m,far])out.box(0,top-.145,z,w,.29,.23,oak)
    block(0,z,w,.23,top,lintel)
    if(open)return
    for(const sign of sides){
      const length=a-span/2,x=sign*(a-length/2)
      const hatch=y===base&&sign<0&&['scale','beans','broth','pickle'].includes(use)
      const sill=y+(use==='bunk'?1.38:.91)
      for(const out of [m,far]){
        out.box(x,(sill+y)/2,z,length,sill-y,.15,elm)
        if(!hatch)out.box(x,(lintel+sill)/2,z,length,lintel-sill,.095,0xe3cea5,'paper')
      }
      m.box(x,sill,z,length,.12,hatch?.64:.24,oak)
      m.box(sign*(span/2+.061),(lintel+y)/2,z,.12,lintel-y,.2,oak)
      block(x,z,length,hatch?.64:.21,hatch?sill+.06:lintel,y)
      if(hatch){
        m.beam([x,lintel,z],[x,lintel-.21,b+.42],length-.14,.08,elm,'wood',true)
        for(const k of sides){
          const p=x+k*(length/2-.16)
          n.beam([p,lintel-.71,z],[p,lintel-.23,b+.38],.053,.054,oak)
        }
      }else screen(n,x,(sill+lintel)/2,z+.077,length-.17,lintel-sill,high?10:5,high?2:1)
    }
  }
  frontWall(base,high?floor-.2:h-.2,recess)
  if(high){
    frontWall(floor,h-.2,1.37)
    far.box(0,floor+.41,b,w,1.14,.16,elm)
    for(const sign of sides)silkLamp(n,sign*1.72,floor-.12,b+.27,.74)
  }else if(use==='broth'||use==='pickle')silkLamp(n,1.17,h-.37,b+.21,.68)
  if(use==='greens'){
    // Project a reed sunscreen above the two displays. Leave a cut over
    // the centre bay and let the corner brace carry each weighted edge.
    for(const sign of sides){
      const x=sign*1.98
      m.beam([x,h-.29,b-.07],[x,h-.62,b+.78],1.89,.068,0xa98348,'loom',true)
      m.box(x,h-.69,b+.78,1.95,.085,.09,elm)
      for(const k of sides){
        const u=x+k*.86
        m.beam([u,h-1.05,b],[u,h-.68,b+.75],.065,.075,elm)
      }
      for(let i=-5;i<=5;i++)n.box(x+i*.167,h-.79,b+.76,.14,.26,.044,reed,'loom')
    }
  }
  m.box(u,.01,b+.55,span,.14,.56,stone,'stone')
  block(u,b+.55,span,.56,.08,-.06)
  const limits=frameEnd(m),shell=frameEnd(far)
  stock(m,n,block,lot)
  tiledRoof(m,roof.hw*2,roof.hd*2,rise,high?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  // Close each far gable with a narrow hip. The verge, lattice and
  // individual purlin ends are only resolved on the street model.
  tiledRoof(far,roof.hw*2,roof.hd*2,rise,'house',h,0,null,false,0,0,false,0,
    hip?roof:{...roof,gable:null,local:false,hip:.035},over)
  block(0,0,roof.hw*2,roof.hd*2,h+rise,h-.43,roof)
  if(use==='granary'){
    const vent={x:0,hw:2.37,hd:1.04,wall:.87,rise:.67,hip:.57,wing:.21}
    roofLantern(m,vent,h+rise)
    const cap=lanternRoof(vent,h+rise)
    far.box(0,h+rise+.12,0,4,1.5,1.4,oak)
    tiledRoof(far,2*cap.hw,2*cap.hd,cap.rise,'house',cap.eave,0,null,false,0,0,false,0,cap)
    block(0,0,2*cap.hw,2*cap.hd,cap.eave+cap.rise,h+rise-.67,cap)
  }
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细部'),shell:far.finish(name+'·远檐'),contacts},h,limits,shell)
}
