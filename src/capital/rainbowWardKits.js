import {meshWriter} from '../architecture/mesh.js'
import {screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {hanging,porcelain,table} from '../architecture/shops.js'

const sides=[-1,1],oak=0x513324,elm=0x966344,rust=0x823b2b,ash=0x948670,lime=0xddcca5
const base=.16,deck=3.76
const roofs={
  porcelain:{rise:3.37,hip:.83,wing:1.07,sweep:.38,tint:0x586e70},
  seed:{rise:2.14,hip:0,wing:0,gable:'loft',tint:0x827b6c},
  timber:{rise:1.45,hip:.25,wing:.28,tint:0x81786b}
}

// The flight occupies an outer bay. Stop the balcony at the well and
// leave full-width landings on both ends, away from the cart passage.
function sampleFloor(m,n,block,a,b){
  function panel(x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2
    m.box(x,deck-.12,z,x1-x0,.24,z1-z0,elm)
    block(x,z,x1-x0,z1-z0,deck,deck-.24)
  }
  panel(-a,5.02,-b,b)
  panel(7.38,a,-b,b)
  panel(5.02,7.38,-b,-2.88)
  panel(5.02,7.38,2.88,b)
  for(let i=0;i<18;i++){
    const z=2.88-(i+.5)*.32,y=base+(i+1)*.2
    m.box(6.2,y/2,z,2.36,y,.32,elm)
    n.box(6.2,y-.04,z+.14,2.36,.08,.08,oak)
    block(6.2,z,2.36,.32,y)
  }
  for(const x of [5.02,7.38]){
    m.beam([x,base+.98,2.88],[x,deck+.98,-2.88],.11,.1,elm)
    for(let j=0;j<9;j++)m.box(x,.85+.4*j,2.72-.64*j,.09,.95,.09,oak)
    for(const y of [.16,.97])m.box(x,deck+y,0,.14,.13,5.76,rust)
    for(let j=-6;j<=6;j++)n.box(x,deck+.55,j*.46,.084,.86,.084,elm)
    block(x,0,.15,5.76,deck+1.04,base)
  }
  for(const s of sides){
    // Open viewing galleries above both doors. The landing cuts the
    // eastern end of the partition short, so the return stays open.
    for(const y of [.18,.96])m.box(0,deck+y,s*b,2*a,.14,.16,rust)
    block(0,s*b,2*a,.16,deck+1.04,deck)
    for(let j=-20;j<=20;j++)n.box(j*.41,deck+.54,s*b,.072,.78,.081,elm)
    const z=s*(b-1.46)
    for(const x of [-6.8,-3.4,3.4]){
      m.box(x,deck+.54,z,3.4,1.08,.14,elm)
      m.box(x,deck+2.31,z,3.4,2.46,.08,0xe3c797,'paper')
      block(x,z,3.4,.16,deck+3.54,deck)
      n.face(s===1?0:2)
      screen(n,s*x,deck+2.31,Math.abs(z)+.09,3.25,2.39,9,2)
      n.face(0)
    }
    m.box(0,deck+3.61,z,2*a,.22,.3,oak)
    m.box(0,deck-.32,s*b,2*a+.34,.41,.36,rust)
    block(0,s*b,2*a+.34,.36,deck,deck-.53)
  }
  // Packing bench by the yard, nested bowls on the street counter,
  // and two differently glazed groups for the buyer to compare upstairs.
  for(const [x,y,z,w] of [[-4.95,base,-3.12,5.3],[-4.95,base,3.18,5.3],[-4.9,deck,0,4.9],[2.94,deck,0,2.65]]){
    const top=table(m,x,y,z,w,1.17,y>base)
    block(x,z,w,1.17,top+.71,y)
    if(z<0){
      for(const s of sides){
        m.box(x+s*1.17,top+.28,z,1.76,.56,.89,elm)
        for(const t of sides)n.box(x+s*1.17+t*.64,top+.28,z,.07,.58,.92,oak)
      }
    }else for(let j=-1;j<=1;j++){
      const u=x+j*w*.31,color=x>0?0x84b6ae:0xe2d6b8
      if(z>0)for(let i=0;i<(j===0?3:4);i++)
        n.lathe(u,top+i*.082,z,[[.16,0],[.29,.16],[.29,.19],[.26,.19],[.14,.045],[0,.045]],color,'glaze',14)
      else porcelain(n,u,top,z,.18+.035*j,.59-.11*j,color)
    }
  }
  hanging(n,-3.4,3.25,b+.22,2.94,.77,0,.049)
  hanging(n,3.4,3.25,b+.22,2.94,.77,0,.049)
}

function seedBins(m,n,block,b){
  for(const s of sides){
    const x=s*3.82
    // The back bay holds raised slatted bins with a low draw-off hatch.
    m.box(x,.51,-1.83,3.08,.69,1.69,oak)
    block(x,-1.83,3.08,1.69,2.32,base)
    for(let j=0;j<6;j++)m.box(x,.97+j*.24,-1.83,3.06,.217,1.65,elm)
    for(const t of sides)n.box(x+t*1.28,1.49,-.967,.1,1.75,.11,oak)
    m.box(x,.94,-.91,.66,.54,.17,oak)
    n.box(x,1.04,-.8,.45,.14,.12,elm)
    const y=table(m,x,base,1.95,2.88,1.05)
    block(x,1.95,2.88,1.05,y+.25,base)
    for(let j=-1;j<=1;j++){
      const u=x+.89*j
      m.lathe(u,y,1.95,[[.3,0],[.38,.19],[.34,.2],[.33,.15],[0,.15]],0xb38a50,'wood',12)
      n.lathe(u,y+.15,1.95,[[.325,0],[.24,.05],[0,.08]],[0x977141,0xd2aa59,0xac6740][j+1],'stone',12)
    }
    m.box(x,3.39,b,3.95,.16,.28,oak)
    for(let j=-5;j<=5;j++)n.box(x+j*.33,3.91,b,.086,.9,.09,elm)
  }
}

function poleRacks(m,n,block){
  for(const s of sides){
    const x=s*4.4
    for(const z of [-2.14,2.14]){
      for(const t of sides){
        m.box(x+t*.91,1.47,z,.17,2.63,.18,oak)
        m.beam([x+t*1.55,base,z],[x+t*.91,1.23,z],.16,.16,elm)
      }
      for(const y of [.58,1.69])m.box(x,y,z,2.59,.19,.2,elm)
    }
    for(const y of [.68,1.79])for(let i=-2;i<=2;i++){
      const u=x+i*.31,k=2.76+.11*((i+2)%3)
      m.beam([u,y+.14,-k],[u,y+.14,k],.28,.28,i%2?0xb38b55:elm,'wood',true)
      for(const t of sides)n.box(u,y+.14,t*(k+.005),.21,.21,.018,0xcfac78)
    }
    block(x,0,3.18,6,2.79,base)
  }
}

export function rainbowTradeKit(art,lot){
  const {use,w,d,h,half,name}=lot,a=w/2,b=d/2
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const high=use==='porcelain',open=use==='timber',post=high?rust:oak
  m.box(0,.02,0,w+.54,.28,d+.54,ash,'stone')
  block(0,0,w+.54,d+.54,base,-.12)
  for(const s of sides){
    if(!open){
      m.box(s*a,h/2,0,.19,h-.32,d,lime,'lime')
      m.box(s*a,.44,0,.24,.56,d,ash,'stone')
      block(s*a,0,.24,d,h-.16,base)
      for(const y of high?[2.05,5.93]:[2.84]){
        n.face(s>0?1:3)
        n.box(0,y,a+.13,3.42,1.32,.12,oak)
        n.box(0,y,a+.2,3.16,1.12,.04,0xd6b683,'paper')
        screen(n,0,y,a+.24,3.13,1.1,10,0)
        n.face(0)
      }
    }
    m.box(0,h-.25,s*b,w+.44,.32,.32,oak)
    for(const u of high?[half,5.1,a]:[half,a]){
      const x=s*u
      m.box(x,h-.22,0,.26,.32,d+1.12,elm)
      for(const z of [-b,b]){
        m.box(x,h/2,z,.26,h,.26,post)
        block(x,z,.26,.26,h)
        n.box(x,.33,z,.41,.34,.41,ash,'stone')
        n.box(x,h-.47,z,.56,.18,.93,elm)
        n.box(x,h-.32,z,.77,.15,.45,post)
        n.beam([x,h-1.12,z],[x-s*.72,h-.3,z],.14,.14,elm)
      }
    }
  }
  if(high)sampleFloor(m,n,block,a,b)
  else if(open)poleRacks(m,n,block)
  else seedBins(m,n,block,b)
  const roof={hw:a+.91,hd:b+.97,eave:h,...roofs[use]}
  tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'slate',h,0,null,false,0,0,false,0,roof,.91)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.43,roof)
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts}
}
