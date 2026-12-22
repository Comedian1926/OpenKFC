import {meshWriter} from '../architecture/mesh.js'
import {screen,corbel,rafterEnds} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {northWardScreens} from './northWardPlan.js'
import {bambooPillow} from './household.js'

const oak=0x502e21,cedar=0x895636,lime=0xd0bd99,ash=0x91836f,reed=0xc5a163
const sides=[-1,1]

// The wheel track runs between two raised bays. Goods wait on the outer
// platform while the tally clerk works across the passage, under the lamp.
function receiving(m,n,block,b,h){
  const door=northWardScreens.receiving.half
  for(const s of sides){
    const x=s*3.17
    m.box(x,.16,0,1.86,.16,2*b,cedar)
    block(x,0,1.86,2*b,.24)
    // The outside is screened, the yard side opens for unloading.
    m.box(x,1.94,b,1.88,3.4,.14,oak)
    m.box(x,2,b+.085,1.65,1.91,.055,0xdcbf8b,'paper')
    screen(n,x,2,b+.119,1.65,1.91,6,2)
    block(x,b,1.88,.24,h-.34)
    silkLamp(n,x,h-.56,b+.43,.85)
    for(const t of sides){
      const u=s*door,z=t*b
      m.box(u,h/2,z,.28,h,.28,0x853f2d)
      m.box(u,.29,z,.39,.42,.39,ash,'stone')
      block(u,z,.39,.39,h)
      n.face(t>0?0:2)
      corbel(n,u,h-.19,b,true,false)
      n.face(0)
    }
    m.box(s*door,h-.23,0,.3,.36,2*b+1.25,oak)
    m.box(0,h-.73,s*b,4.48,.38,.25,0x883e29)
    block(0,s*b,4.48,.25,h,h-.92)
    n.box(0,h-.76,s*b*1.08,4.51,.053,.04,0xbb8f51,'gilt')
  }
  const y=table(m,-3.14,.24,.24,1.43,.93)
  block(-3.14,.24,1.43,.93,y+.18)
  for(let i=0;i<4;i++){
    n.box(-3.49,y+.027+i*.052,.26,.43,.054,.56,i%2?0xe1c894:0x47605a,'paper')
    n.box(-2.92+i*.068,y+.02,.18,.032,.039,.47,oak)
  }
  // Bound bales are visible from both the yard and the carriageway.
  for(let i=0;i<3;i++){
    const top=.24+i*.43,z=.18-i*.08
    m.box(3.14,top+.215,z,1.36,.43,1.85,i===1?0xa8804e:reed,'reed')
    for(const t of sides)n.box(3.14,top+.215,z+t*.63,1.378,.446,.071,oak)
  }
  block(3.14,.1,1.38,2.02,1.54)
}

// A short partition shelters the sleeping recess behind the front screen.
// A partly woven mat and loose rushes lie across the low bench opposite.
function matHouse(m,n,block,a,b,h){
  const door=northWardScreens.mats.half
  m.box(0,h/2,-b,2*a,h-.32,.19,lime,'lime')
  block(0,-b,2*a,.19,h)
  m.box(-door,1.44,-.78,.14,2.56,3.06,cedar)
  block(-door,-.78,.14,3.06,2.72)
  m.box(-2.44,.41,-.52,1.78,.5,2.82,cedar)
  m.box(-2.44,.72,-.52,1.72,.12,2.78,0x51625b,'loom')
  bambooPillow(n,-2.44,.78,-1.52)
  block(-2.44,-.52,1.78,2.82,.89)
  for(const s of sides){
    const x=s*door
    m.box(x,h/2,b,.18,h,.18,oak)
    block(x,b,.18,.18,h)
    m.box(x,h-.22,0,.18,.24,2*b+.7,oak)
  }
  m.box(-2.47,1.49,b,2.25,2.66,.14,oak)
  m.box(-2.47,1.86,b+.09,2.02,1.12,.059,0xc1a272,'paper')
  screen(n,-2.47,1.86,b+.13,2.02,1.12,6,0)
  block(-2.47,b,2.25,.26,h)
  m.box(2.39,.44,.43,1.81,.56,2.69,cedar)
  m.box(2.39,.76,.82,1.67,.08,1.65,reed,'reed')
  for(let i=0;i<17;i++){
    const x=1.63+.095*i
    n.beam([x,.81,1.66],[x,.79,-.94],.027,.024,0x76552c)
    n.box(2.39,.82,.11+.089*i,1.66,.026,.055,i%4?reed:0x936637,'reed')
  }
  block(2.39,.43,1.81,2.69,.84)
  for(let i=0;i<4;i++){
    const x=1.54+.47*i
    m.lathe(x,.16,-1.66,[[.23,0],[.16,.58],[.219,1.57+.11*i],[0,1.58+.11*i]],reed,'reed',9)
    n.lathe(x,.72,-1.66,[[.18,0],[.18,.07]],oak,'wood',9)
  }
  block(2.25,-1.66,1.88,.46,2.08)
}

export function northWardKit(art,{use,w,d,h,name}){
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const gate=use==='receiving',a=w/2,b=d/2,floor=gate?.08:.16
  m.box(0,(floor-.11)/2,0,w+.54,floor+.11,d+.54,ash,'stone')
  block(0,0,w+.54,d+.54,floor)
  const roof=gate?
    {hw:a+.9,hd:b+1.04,eave:h,rise:2.02,hip:.69,wing:.51,sweep:.16,tint:0x587171}:
    {hw:a+.58,hd:b+.58,eave:h,rise:1.21,hip:0,wing:0,gable:'brick',local:true,lined:true,tint:0x887d6b}
  for(const s of sides){
    m.box(s*a,h/2,0,.18,h-.16,d,lime,'lime')
    m.box(s*a,.37,0,.23,.55,d,ash,'stone')
    block(s*a,0,.23,d,h)
    for(const z of [-b,b]){
      m.box(s*a,h/2,z,.24,h,.24,cedar)
      block(s*a,z,.24,.24,h)
    }
    m.box(0,h-.32,s*b,w+.42,.46,.32,oak)
    m.box(s*a,h-.23,0,.29,.34,d+.76,oak)
    n.face(s>0?0:2)
    rafterEnds(n,w,b,h,roof.hd-b,roof.wing,gate)
    n.face(0)
  }
  if(gate)receiving(m,n,block,b,h)
  else matHouse(m,n,block,a,b,h)
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,gate?'slate':'house',h,0,null,false,0,0,false,0,roof,roof.hw-a)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.55,roof)
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts}
}
