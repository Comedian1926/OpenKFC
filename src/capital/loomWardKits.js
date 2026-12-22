import {courtKit,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {rafterEnds,screen,corbel} from '../architecture/joinery.js'
import {hanging,table,teaService,porcelain} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {gardenModule} from './gardenKits.js'
import {lanternWardKit,lanternWardWallKit} from './lanternWardKits.js'

const signs=[-1,1],base=.16,floor=3.36
const oak=0x503224,elm=0x93603e,lime=0xd7c6a3,stone=0x958776,reed=0xc9995f
const roofs={
  warp:{rise:2.13,hip:.34,wing:.37,tint:0x697578},
  loft:{rise:2.76,hip:.67,wing:.64,sweep:.19,tint:0x687476},
  shed:{rise:1.18,hip:.18,wing:.17,tint:0x888274},
  cot:{rise:1.29,hip:.12,wing:.13,tint:0x817c71}
}

// Warp beam at the back, treadles and a low shuttle bench in front.
// Paired heddles suspend from the upper bar, clear of the sloping warp.
function loom(m,n,block,x,y,pattern){
  for(const sign of signs){
    const a=x+sign*.99
    for(const z of [-1.27,1.34])m.box(a,y+.55,z,.14,1.1,.15,elm)
    m.box(a,y+1.19,-.35,.16,2.38,.17,oak)
    m.box(a,y+.41,.02,.13,.14,2.8,elm)
    m.beam([a,y+.32,-1.34],[a,y+1.68,-.35],.1,.12,elm)
    n.beam([x+sign*.28,y+.33,-.46],[x+sign*.28,y+.13,1.25],.17,.065,oak)
  }
  for(const [h,z] of [[2.32,-.35],[1.13,-1.27],[.89,1.34]])m.box(x,y+h,z,2.24,.15,.16,elm)
  for(const sign of signs){
    const z=-.35+sign*.17
    for(const h of [.64,1.62])n.box(x,y+h,z,1.71,.06,.055,reed)
    for(const a of [-.75,.75])n.beam([x+a,y+2.32,-.35],[x+a,y+1.62,z],.026,.026,reed)
    for(let i=-6;i<=6;i++)n.box(x+i*.127,y+1.13,z,.017,.97,.026,reed)
  }
  for(let i=-10;i<=10;i++)n.beam([x+i*.079,y+1.21,-1.27],[x+i*.079,y+.98,1.34],.033,.021,
    i%4?0xdcc693:0x537677,'loom')
  m.box(x,y+.96,1.04,1.66,.032,.67,pattern?0x547a7b:0x995144,'loom')
  n.box(x+.2,y+1,1.17,.46,.05,.092,reed)
  for(const s of signs)m.box(x+s*.68,y+.21,1.78,.13,.42,.36,oak)
  m.box(x,y+.46,1.78,1.63,.11,.38,elm)
  block(x,-.35,2.16,.2,y+2.41,y)
  block(x,.34,2.17,3.3,y+1.22,y)
}

// Cut the deck into three slabs around the 16 treads. A solid cheek
// under the handrail stops a player entering the flight from the side.
function upstairs(m,n,block){
  for(const [x,z,w,d] of [[1.2,0,9,8.4],[-4.5,3.3,2.4,1.8],[-4.5,-3.3,2.4,1.8]]){
    m.box(x,floor-.1,z,w,.2,d,elm)
    block(x,z,w,d,floor,floor-.2)
  }
  for(let i=0;i<16;i++){
    const top=base+(i+1)*.2,z=2.25-i*.3
    m.box(-4.5,(top+base)/2,z,2.4,top-base,.3,elm)
    n.box(-4.5,top-.035,z,2.4,.07,.318,oak)
    block(-4.5,z,2.4,.3,top,base)
  }
  m.box(-3.3,1.66,0,.16,3,4.8,lime,'lime')
  block(-3.3,0,.16,4.8,floor,base)
  m.beam([-3.48,1.27,2.4],[-3.48,4.47,-2.4],.112,.112,oak)
  for(let j=0;j<=8;j++)m.box(-3.48,.78+j*.4,2.4-j*.6,.083,1,.083,elm)
  for(const [x,z,w,d] of [[-3.29,0,.14,4.8],[-4.5,2.4,2.4,.14],[0,4.12,11.4,.14]]){
    for(const h of [.16,.96])m.box(x,floor+h,z,w,.115,d,oak)
    const count=Math.ceil(Math.max(w,d)/.39)
    for(let i=0;i<=count;i++){
      const t=i/count-.5
      n.box(x+(w>d?w*t:0),floor+.54,z+(d>w?d*t:0),.074,.85,.074,elm)
    }
    block(x,z,w,d,floor+1,floor)
  }
  loom(m,n,block,3.41,floor,1)
  // Open street gallery with a folding bench and stacked lengths.
  m.box(-1.83,floor+.41,2.12,1.91,.82,.81,elm)
  for(let j=0;j<4;j++)n.box(-1.92,floor+.88+j*.12,2.1,1.48,.12,.73,j%2?0xb27c64:0x697f80,'loom')
  block(-1.83,2.12,1.91,.81,floor+1.3,floor)
  const top=table(m,3.33,base,-.43,2.66,1.28,true)
  teaService(n,3.33,top,-.43)
  block(3.33,-.43,2.66,1.28,top+.27,base)
  for(const s of signs){
    const z=-.43+s*1.16
    m.box(3.33,.61,z,2.41,.12,.45,elm)
    for(const a of [-1,1])m.box(3.33+a*.97,.36,z,.14,.4,.37,oak)
    block(3.33,z,2.41,.45,.67,base)
  }
}

function lodging(m,n,block){
  // A cross screen shelters the head of the bed from the recessed door.
  m.box(-1.31,1.3,-1.05,.14,2.28,1.48,lime,'lime')
  block(-1.31,-1.05,.14,1.48,2.44,base)
  m.box(-2.2,.41,-.21,1.48,.51,2.42,elm)
  m.box(-2.2,.73,-.21,1.45,.13,2.34,0x789188,'loom')
  n.box(-2.2,.91,-1.09,.84,.22,.32,0xc8a774,'loom')
  block(-2.2,-.21,1.48,2.42,1.02,base)
  m.box(2.2,.55,-1.18,1.52,.78,.83,oak)
  for(const s of signs)n.box(2.2+s*.37,.55,-.75,.68,.69,.052,elm)
  porcelain(n,2.36,.94,-1.18,.17,.44,0x699389)
  block(2.2,-1.18,1.52,.83,1.38,base)
}

function drying(m,n,block){
  // Leave the middle bay open from end to end. One high rack faces
  // the yard, the other faces the street with shorter finished pieces.
  for(const sign of signs){
    const x=2.6*sign,z=sign*.94
    m.box(x,2.82,z,2.72,.12,.13,elm)
    for(const a of [-1,1]){
      m.box(x+a*1.23,1.49,z,.13,2.66,.13,elm)
      hanging(m,x+a*.56,2.77,z,.99,sign>0?2.09:1.6,1+(sign+a)/2,.048,true,false)
    }
    m.box(x,.38,z,2.47,.11,.16,oak)
    block(x,z,2.58,.32,2.89,base)
    const v=-sign*1.02
    m.box(x,.59,v,2.06,.86,.79,elm)
    block(x,v,2.06,.79,1.33,base)
    for(let i=0;i<3;i++)n.box(x,1.07+.1*i,v,1.8,.1,.67,i%2?0xd7b78b:0x497777,'loom')
  }
}

function frame(art,lot){
  const {name,use,w,d,h,bays,front,back}=lot,a=w/2,b=d/2,pitch=w/bays
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const gallery=use==='loft',open=use==='shed'
  const over=gallery?.86:open?.63:.69,roof={hw:a+over,hd:b+over,eave:h,...roofs[use]}
  m.box(0,.02,0,w+.54,.28,d+.54,stone,'stone')
  block(0,0,w+.54,d+.54,base)
  function plaster(x,z,w,d,y=base,top=h-.21){
    for(const out of [m,far])out.box(x,(y+top)/2,z,w,top-y,d,lime,'lime')
    if(y===base)m.box(x,.41,z,w+.034,.5,d+.034,stone,'stone')
    block(x,z,w,d,top,y)
  }
  if(!open)for(const s of signs)plaster(s*a,0,.21,d)
  if(!back)plaster(0,-b,w,.21)
  if(gallery)plaster(0,-b,w,.21,floor)
  for(let j=0;j<=bays;j++){
    const u=-a+j*pitch
    m.box(u,h-.27,0,.21,.33,d+.88,oak)
    for(const sign of signs){
      m.box(u,h/2,sign*b,.24,h,.24,elm)
      n.box(u,.28,sign*b,.34,.27,.34,stone,'stone')
      n.box(u,h-.48,sign*b,.54,.18,.48,oak)
      block(u,sign*b,.24,.24,h)
      if(open)far.box(u,h/2,sign*b,.24,h,.24,elm)
    }
  }
  function facade(sign,span,recess,y,top){
    const z=sign*(b-recess),lintel=top-.3
    m.box(0,top-.15,z,w,.3,.24,oak)
    block(0,z,w,.24,top,lintel)
    if(open)return
    for(const s of signs){
      const width=a-span/2,x=s*(a-width/2),sill=y+(use==='cot'?1.22:.93)
      m.box(x,(y+sill)/2,z,width,sill-y,.18,elm)
      m.box(x,(sill+lintel)/2,z,width,lintel-sill,.1,0xdbc9a7,'paper')
      m.box(x,sill,z,width,.107,.23,oak)
      m.box(s*(span/2+.06),(y+lintel)/2,z,.12,lintel-y,.24,oak)
      block(x,z,width,.22,lintel,y)
      const count=(bays-1)/2
      n.face(sign>0?0:2)
      for(let j=0;j<count;j++)screen(n,s*(span/2+(j+.5)*width/count),(sill+lintel)/2,
        Math.abs(z)+.086,width/count-.2,lintel-sill,use==='cot'?4:7,gallery?2:0)
      n.face(0)
      far.box(x,(y+top)/2,z,width,top-y,.21,lime,'lime')
    }
    far.box(0,top-.15,z,span,.3,.25,oak)
  }
  for(const sign of signs){
    const doors=sign>0?front:back
    if(doors){
      const [[,span,recess]]=doors,z=sign*(b+.55)
      facade(sign,span,recess,base,gallery?floor-.2:h-.24)
      m.box(0,.01,z,span,.14,.56,stone,'stone')
      block(0,z,span,.56,.08,-.06)
    }
    for(const out of [m,far])out.box(0,h-.3,sign*b,w+.42,.37,.34,oak)
    n.face(sign>0?0:2)
    rafterEnds(n,w,b,h,over,roof.wing,gallery)
    if(gallery)for(let j=1;j<bays;j++)corbel(n,-a+j*pitch,h-.17,b-.18,true,false)
    n.face(0)
  }
  const limits=frameEnd(m)
  if(gallery){
    facade(1,2.04,1.36,floor,h-.24)
    far.box(0,floor+.48,b,w,1.13,.17,elm)
    for(const s of signs)silkLamp(n,s*3.42,h-.48,b+.19,.92)
    upstairs(m,n,block)
  }else if(open)drying(m,n,block)
  else if(use==='cot')lodging(m,n,block)
  else{
    for(const s of signs)loom(m,n,block,s*2.81,base,s>0)
    silkLamp(n,-1.45,h-.4,b+.2,.88)
  }
  const shell=frameEnd(far)
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,gallery||use==='warp'?'slate':'house',h,0,null,false,0,0,false,0,roof,over)
  tiledRoof(far,2*roof.hw,2*roof.hd,roof.rise,'house',h,0,null,false,0,0,false,0,roof,over)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.44,roof)
  return courtKit({body:m.finish(name),detail:n.finish(name+'·细部'),shell:far.finish(name+'·远景'),contacts},h,limits,shell)
}

function dryingRack(art){
  const m=meshWriter(art)
  for(const s of signs){
    m.box(s*1.86,1.21,0,.14,2.54,.14,elm)
    m.box(s*1.86,.06,0,.32,.28,.87,stone,'stone')
    for(const t of signs)m.beam([s*1.86,.2,t*.42],[s*1.86,1,0],.08,.075,oak)
  }
  m.box(0,2.34,0,4.22,.11,.11,oak)
  for(let i=-1;i<=1;i++)hanging(m,1.12*i,2.31,0,1.02,1.7+i*.19,2+i,.049,true,false)
  return {body:m.finish('晒架与晾绢'),contacts:[[0,0,4.02,.78,2.48]]}
}
export function loomWardKit(art,lot){
  if(lot.use==='wall')return lanternWardWallKit(art)
  if(lot.use==='well')return {body:gardenModule(art,'well',true),contacts:[[0,0,2.26,2.26,.72], [0,0,2.9,.28,2]]}
  if(lot.use==='rack')return dryingRack(art)
  return roofs[lot.use]?frame(art,lot):lanternWardKit(art,lot)
}
