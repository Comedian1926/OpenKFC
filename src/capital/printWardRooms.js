import {table} from '../architecture/shops.js'
import {workPlace} from './printWardVisits.js'

const ink=0x292829,paper=0xf4dfad,elm=0xa36a44,oak=0x553426,red=0xa83b26
const stone=0x746e66,blue=0x354964,brass=0xbe8943,both=[-1,1]

// Relief and reverse impressions share a broken column pattern. Abstract
// strokes keep the leaf legible as a block proof without invented text.
function impression(n,y,inverse){
  const tint=inverse?paper:ink
  for(const t of both){
    n.box(t*.296,y,0,.015,.012,.88,tint)
    n.box(0,y,t*.44,.59,.012,.015,tint)
  }
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
    const x=i*.105,z=j*.104
    if(i===2&&j>0)continue
    n.box(x,y,z,.068,.012,.022,tint)
    n.box(x+.014*Math.sin(i+j),y,z+.024,.02,.012,.058,tint)
  }
  n.box(.211,y,.325,.09,.012,.087,red)
}

function standing({m,n},y,kind,d){
  const slab=kind==='rubbing',boards=kind==='planks',w=slab?.61:.84
  if(slab){
    m.box(0,y+.13,0,.86,.26,d,stone,'stone')
    m.box(0,y+1.25,0,.35,1.98,d-.26,ink,'stone')
    m.box(0,y+2.28,0,w,.16,d-.08,stone,'stone')
    m.box(.182,y+1.29,0,.02,1.53,1.02,paper,'paper')
    n.box(.198,y+1.29,0,.015,1.42,.92,ink)
    for(let i=-3;i<=3;i++){
      const v=y+1.28+i*.181,a=.36-Math.abs(i)*.043
      n.box(.211,v,0,.018,.044,a*2,paper)
      for(const t of both)n.beam([.213,v,t*a],[.213,v+.057,t*(a+.065)],.024,.023,paper)
    }
    n.box(.215,y+1.34,0,.019,1.16,.037,paper)
    n.box(.218,y+.71,.371,.017,.127,.09,red)
    return [w+.25,d,2.36]
  }
  for(const t of both){
    m.box(0,y+.085,t*d/2,w,.17,.2,oak)
    m.box(0,y+1.19,t*d/2,.12,2.38,.12,elm)
    n.beam([.33,y+.13,t*d/2],[0,y+.84,t*d/2],.079,.07,oak)
  }
  m.box(0,y+2.3,0,.15,.16,d+.28,oak)
  if(boards){
    for(let i=0;i<4;i++){
      const h=y+.21+i*.53
      m.box(0,h,0,w,.09,d,oak)
      for(let j=0;j<3;j++){
        m.box(.03*j,h+.102+j*.115,0,.63,.104,d-.25,j===1?elm:0xba8255)
        for(const t of both)n.box(.35+.03*j,h+.1+j*.115,t*d*.31,.024,.115,.058,ink)
      }
    }
  }else{
    for(let i=-1;i<=1;i++){
      const z=i*d*.307,h=1.24+i*.16
      m.box(0,y+2.25-h/2,z,.024,h,d*.27,paper,'paper')
      m.box(0,y+2.25-h,z,.058,.058,d*.27,elm)
      for(let j=-2;j<=2;j++)n.box(.016,y+1.85,z+j*d*.042,.011,.56-.04*j,.021,ink)
      n.box(.016,y+1.47,z+.067,.012,.102,.09,red)
    }
  }
  return [w,d+.28,2.38]
}

function bench({m,n},y,kind,d){
  const top=table(m,0,y,0,1.09,d),cut=kind==='cut',brush=kind==='brush'
  if(kind==='inkstone'){
    m.lathe(0,top,0,[[.39,0],[.43,.14],[.39,.18],[.33,.13],[0,.11]],stone,'stone',16)
    n.lathe(0,top+.12,0,[[.32,.008],[0,.009]],ink,'glaze',16)
    m.beam([.04,top+.13,0],[-.19,top+.51,.07],.097,.13,ink)
  }else if(kind==='seal'||kind==='box'||kind==='books'||kind==='paper'){
    for(let j=-1;j<=1;j++){
      const z=j*d*.29
      if(kind==='seal'||kind==='box'){
        m.box(0,top+.127,z,.71,.254,.37,red)
        n.box(0,top+.259,z,.74,.05,.39,brass)
        if(kind==='seal')n.box(0,top+.386,z,.14,.21,.15,ink)
      }else for(let k=0;k<4;k++)m.box(0,top+.042+k*.085,z,.83,.083,d*.25,k===3?blue:paper,'paper')
    }
  }else if(kind==='bind'||kind==='fold'){
    const a=top+.156
    m.box(0,top+.067,0,.68,.134,1.06,blue,'loom')
    for(let i=-4;i<5;i++){
      const x=i*.074
      for(const t of both)n.beam([x,a,0],[x+t*.037,a+.138,0],.97,.016,paper,'paper')
    }
    for(const t of both)m.box(0,a,t*.53,.76,.055,.048,oak)
    if(kind==='bind')n.lathe(0,top,.75,[[.1,0],[.13,.11],[0,.116]],brass,'glaze',10)
  }else{
    const a=top+.09
    m.box(0,top+.045,0,.74,.09,1.04,cut?oak:brush?ink:paper,cut||brush?'wood':'paper')
    impression(n,a+.007,cut||brush)
    if(kind==='mount'){
      for(const t of both)m.box(0,a,t*.54,.92,.083,.073,oak)
    }else if(brush){
      m.box(0,a+.06,-.245,.48,.117,.18,elm)
      n.box(0,a+.15,-.245,.29,.086,.089,oak)
    }else if(cut){
      for(let j=-1;j<=1;j++){
        const x=j*.23
        n.beam([x,a,-.27],[x+.06,a,-.49],.043,.043,ink)
        n.beam([x+.06,a,-.49],[x+.08,a,-.68],.061,.06,elm)
      }
    }else n.box(-.41,top+.026,0,.084,.052,1.19,brass)
  }
  return [1.09,d,kind==='inkstone'?1.3:1.16]
}

export function printRoom(kit,l,i){
  const {m,n,block}=kit,y=l.deck[i]
  for(const j of l.rooms[i].keys()){
    const {kind,x,z}=workPlace(l,i,j)
    for(const out of [m,n])out.face(0,x,z)
    // Leave a rear passage past the paper and cutting tables.
    const d=l.key==='trim'?1.8:l.transverse?1.65:Math.min(2.42,l.d-1.14)
    let size
    if(['rubbing','planks','dry'].includes(kind))size=standing(kit,y,kind,d)
    else if(kind==='mat'||kind==='bench'){
      const seat=kind==='bench'
      m.box(0,y+.2,0,.78,.4,d,elm)
      if(!seat)m.box(0,y+.44,0,.81,.08,d,blue,'loom')
      size=[.81,d,seat?.4:.48]
    }else size=bench(kit,y,kind,d)
    const [w,depth,h]=size
    block(x,z,w,depth,y+h,y)
  }
}
