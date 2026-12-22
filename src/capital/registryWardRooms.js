import {meshWriter} from '../architecture/mesh.js'
import {branch,porcelain,table,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scrollWallKit} from './scrollEstateKits.js'
import {registryStation} from './registryWardPlan.js'

const oak=0x583727,elm=0x93633d,reed=0xb59052,paper=0xe8d7b4,ink=0x373431
const red=0x97392e,blue=0x395668,green=0x54786b,stone=0x958c7c,both=[-1,1]

function volumes(m,x,y,z,count){
  for(let i=0;i<count;i++){
    const h=y+i*.084
    m.box(x,h+.042,z,.47,.08,.53,i%2?green:blue,'loom')
    m.box(x,h+.042,z,.48,.051,.5,paper,'paper')
    m.box(x,h+.042,z-.18,.49,.084,.025,reed)
  }
}
function rack({m,n,block},x,y,kind){
  const side=Math.sign(x),dry=kind==='dry'||kind==='bag'||kind==='lamp'
  const high=dry?1.88:2.16
  for(const t of both){
    m.box(x,y+high/2,t*1.02,.115,high,.12,oak)
    m.box(x,y+.075,t*1.02,.86,.15,.21,elm)
  }
  m.box(x,y+high,0,.18,.13,2.26,oak)
  if(dry){
    for(let j=-1;j<=1;j++){
      const z=j*.67
      if(kind==='lamp')silkLamp(n,x,y+high,z,.87)
      else{
        const bag=kind==='bag',h=bag?.69:1.16
        m.box(x,y+high-h/2-.11,z,bag?.29:.033,h,.55,bag?blue:paper,bag?'loom':'paper')
        n.box(x,y+high-.081,z,.084,.093,.62,reed)
        if(bag)n.box(x,y+high-.27,z,.31,.09,.56,reed,'reed')
        else for(let i=-2;i<=2;i++)n.box(x,y+1.25,z+.084*i,.041,.75,.012,oak)
      }
    }
  }else{
    m.box(x+side*.31,y+1.1,0,.084,2,2.04,elm)
    for(let j=0;j<4;j++){
      const h=y+.2+j*.49
      m.box(x,h,0,.71,.08,2.07,elm)
      for(let i=-1;i<=1;i++){
        const z=i*.645
        if(kind==='shelf')volumes(n,x,h+.04,z,2+(i+j+1)%3)
        else for(let k=-1;k<=1;k++){
          n.beam([x-.29,h+.13,z+k*.18],[x+.29,h+.13,z+k*.18],.15,.15,paper)
          n.box(x-side*.303,h+.13,z+k*.18,.044,.09,.09,j%2?red:elm)
        }
      }
    }
  }
  block(x,0,.88,2.26,y+high+.07,y)
}
function desk({m,n},x,y,kind){
  const h=table(m,x,y,0,1.49,1.94,kind==='tea'||kind==='qin')
  if(kind==='tea')teaService(n,x,h,0)
  else if(kind==='go'){
    m.box(x,h+.05,0,.96,.1,.96,reed)
    for(let i=-6;i<=6;i++){
      n.box(x+i*.071,h+.104,0,.008,.006,.86,ink)
      n.box(x,h+.104,i*.071,.86,.006,.008,ink)
      if(i)n.lathe(x+i*.071,h+.107,((i*i+5)%9-4)*.071,[[.031,0],[.027,.018],[0,.023]],i%2?ink:paper,'stone',8)
    }
  }else if(kind==='qin'){
    m.box(x,h+.066,0,.29,.115,1.54,ink)
    for(const t of both)n.box(x,h+.139,.64*t,.32,.036,.047,reed)
    for(let i=-3;i<=3;i++)n.box(x+.027*i,h+.16,0,.008,.009,1.41,paper)
  }else if(kind==='seal'||kind==='tags'||kind==='ink'){
    for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
      const a=x+i*.32,b=j*.3
      n.box(a,h+.07,b,.225,.14,.246,kind==='ink'?ink:kind==='seal'?red:reed)
      if(kind==='seal')n.lathe(a,h+.14,b,[[.069,0],[.048,.067],[.058,.12],[0,.12]],reed,'stone',8)
      else n.box(a,h+.148,b,.14,.015,.067,paper,'paper')
    }
  }else if(kind==='press'){
    for(const t of both)m.box(x,h+.55,t*.79,.13,1.1,.14,oak)
    m.box(x,h+.94,0,.19,.21,1.75,elm)
    m.box(x,h+.16,0,1.06,.32,1.25,paper,'paper')
    m.box(x,h+.39,0,1.19,.14,1.34,elm)
    m.lathe(x,h+.46,0,[[.1,0],[.1,.86],[0,.86]],oak,'wood',8)
    n.box(x,h+1.2,0,1.18,.067,.065,reed)
  }else if(['thread','loom','mould','paste'].includes(kind)){
    const dy=kind==='loom'?.62:.09
    for(const t of both){
      m.box(x+t*.49,h+dy,0,.09,.091,1.49,elm)
      m.box(x,h+dy,t*.72,1.07,.09,.088,elm)
      if(dy>.1)for(const s of both)m.box(x+t*.49,h+dy/2,s*.66,.09,dy,.09,oak)
    }
    if(kind==='paste')m.box(x,h+.065,0,.94,.072,1.38,paper,'paper')
    else for(let i=-8;i<=8;i++)n.box(x+i*.054,h+dy,0,.019,.014,1.44,kind==='mould'?reed:i%2?blue:red)
    if(kind==='thread')for(let i=-2;i<=2;i++)n.lathe(x+i*.21,h,.84,[[.08,0],[.08,.23],[0,.23]],i%2?green:red,'loom',8)
  }else{
    m.box(x,h+.026,0,.96,.052,1.23,paper,'paper')
    if(kind==='proof')volumes(n,x,h+.052,-.39,2)
    if(kind==='petition')n.box(x,h+.097,.37,.63,.09,.24,red)
    for(let j=-3;j<=3;j++)n.box(x+j*.116,h+.056,0,.018,.007,.68+(j%3)*.055,ink)
    porcelain(n,x,h,-.77,.12,.24,green)
    for(const t of both)n.beam([x,h+.22,-.77],[x+t*.092,h+.58,-.78],.025,.022,oak)
  }
  return kind==='press'?2.1:kind==='loom'?1.44:kind==='letter'||kind==='petition'||kind==='proof'?1.35:1.09
}

function furnish(kit,x,y,kind){
  const {m,n,block}=kit
  function solid(w,d,h){block(x,0,w,d,y+h,y)}
  if(['shelf','roll','dry','lamp','bag'].includes(kind))rack(kit,x,y,kind)
  else if(kind==='bed'||kind==='seat'){
    const bed=kind==='bed',w=bed?1.56:.72
    m.box(x,y+.34,0,w,.22,2.33,elm)
    for(const t of both)for(const s of both){
      m.box(x+t*(w/2-.085),y+.21,s*1.08,.115,.42,.118,oak)
      if(bed)m.box(x+t*(w/2-.085),y+1.28,s*1.08,.083,1.83,.083,oak)
    }
    if(bed){
      m.box(x,y+.514,0,1.39,.128,2.02,blue,'loom')
      m.box(x,y+.64,-.73,.84,.13,.33,reed,'reed')
      m.box(x,y+.61,.39,1.38,.073,1.14,paper,'loom')
      m.box(x,y+2.19,0,1.61,.108,2.37,elm)
      for(const t of both)n.box(x+.62*t,y+1.34,-.82,.057,1.61,.42,green,'loom')
    }
    solid(w,2.36,bed?2.25:.45)
  }else if(['chest','lock','cases'].includes(kind)){
    for(const t of both){
      const h=kind==='cases'?.58:.83
      m.box(x,y+h/2,t*.58,1.21,h,1.02,elm)
      m.box(x,y+h,t*.58,1.28,.1,1.1,oak)
      for(const s of both)n.box(x,y+h/2,t*.58+s*.35,1.24,h,.065,ink)
      n.box(x,y+h-.08,t*.58,1.29,.23,.15,reed)
      if(kind==='cases')volumes(n,x,y+h+.05,t*.58,4)
    }
    solid(1.3,2.26,.98)
  }else if(kind==='vat'||kind==='basin'||kind==='stove'||kind==='bonsai'){
    const stove=kind==='stove',plant=kind==='bonsai',h=stove?.77:plant?.56:.23
    m.box(x,y+h/2,0,1.32,h,1.54,stone,'stone')
    if(stove)m.box(x,y+.25,0,1.33,.32,.53,ink,'stone')
    m.lathe(x,y+h,0,[[.36,0],[.58,.28],[.56,.47],[.48,.47],[.47,.38],[0,.38]],plant?green:stove?ink:blue,'glaze',14)
    if(plant)branch(n,x,y+h+.38,0,.95,811)
    else if(kind==='vat')m.lathe(x,y+h+.47,0,[[.58,0],[.58,.08],[0,.08]],reed,'reed',14)
    else n.lathe(x,y+h+.39,0,[[.458,0],[0,0]],stove?paper:green,'glaze',14)
    solid(1.32,1.54,h+.55)
  }else if(kind==='drum'){
    m.box(x,y+.34,0,1.45,.67,1.45,oak)
    m.lathe(x,y+.68,0,[[.59,0],[.72,.53],[.6,1.06]],red,'wood',16)
    m.lathe(x,y+1.74,0,[[.62,0],[.62,.042],[0,.042]],paper,'reed',16)
    for(const t of both)n.beam([x-.33,y+1.8,.22*t],[x+.29,y+1.8,-.25*t],.046,.046,elm)
    solid(1.45,1.45,1.84)
  }else solid(1.5,1.94,desk(kit,x,y,kind))
}

export function registryRooms(kit,l){
  const {m,n,block}=kit
  for(const [i,y] of l.deck.entries()){
    const {x,kind}=registryStation(l,i)
    furnish(kit,x,y,kind)
    if(!i&&l.levels===1)furnish(kit,-x,y,l.through?'seat':l.front.includes('O')?'basin':'cases')
    // Deep stacks sit crosswise behind the reading desk. Residential
    // screens wrap the pillow end, leaving both stair landings open.
    if(kind==='bed'||kind==='shelf'||kind==='cases'){
      const u=x*.86,z=kind==='bed'?-1.49:1.46
      m.box(u,y+1,z,2.42,2,.12,kind==='bed'?green:elm,kind==='bed'?'loom':'wood')
      for(const s of both)n.box(u+s*1.18,y+1,z,.09,2.12,.18,oak)
      if(kind==='shelf')for(let j=0;j<4;j++){
        m.box(u,y+.27+j*.46,z-.28,2.3,.075,.49,oak)
        for(const t of both)volumes(n,u+.55*t,y+.31+j*.46,z-.28,3)
      }
      block(u,z-.23,2.5,.77,y+2.12,y)
    }
    if(l.front.length!==5)continue
    const cap=l.deck[i+1]??l.h
    for(const s of both){
      // In a five-bay range a separate inner post line carries two
      // longitudinal beams. The stair replaces the inner side aisle.
      if(l.levels>1&&s===l.hand)continue
      const u=s*l.pitch*1.5
      m.box(u,cap-.24,0,.29,.34,l.d,oak)
      for(const t of both){
        const z=t*1.97
        m.box(u,y+.115,z,.38,.23,.38,stone,'stone')
        m.box(u,(cap+y)/2,z,.206,cap-y,.206,red)
        n.beam([u,cap-.99,z],[u,cap-.29,z-t*.72],.134,.14,elm)
        block(u,z,.38,.38,cap,y)
      }
      if(kind==='petition')for(const t of both){
        const v=s*l.pitch*.94
        m.box(v,y+.22,t*1.03,.51,.44,1.52,elm)
        block(v,t*1.03,.51,1.52,y+.44,y)
      }
    }
  }
}

// A sheltered bed against a tiled wall. Local +Z faces the passing lane.
// End returns, flowering stems and stone groups remain inside the survey.
export function registryGarden(art,kind){
  const kit=scrollWallKit(art,7,kind===2?1.65:2.29,kind===0||kind===3)
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const t of both){
    const x=t*3.32
    for(const out of [m,far]){
      out.box(x,.41,1,.29,1.12,1.78,paper,'lime')
      out.box(x,1,1,.39,.13,1.91,blue,'tiles')
    }
    kit.contacts.push([x,1,.39,1.91,1.07])
  }
  m.box(0,.085,1,6.27,.44,1.42,stone,'stone')
  m.box(0,.31,1,6.12,.035,1.28,oak,'stone')
  kit.contacts.push([0,1,6.27,1.42,.33])
  for(let j=-2;j<=2;j++){
    const x=j*1.18
    if((j+kind)%3===0){
      const h=kind===2?1.69:1.02
      for(const out of [m,far])out.lathe(x,.32,1,[[.4,0],[.32,.34*h],[.47,.64*h],[.21,h],[0,h]],stone,'stone',6)
      n.lathe(x+.24,.32,1.23,[[.25,0],[.18,.58],[0,.73]],0x706f64,'stone',5)
      kit.contacts.push([x,1,.99,.99,h+.32])
    }else if(kind===1||kind===3){
      const h=1.52+.22*(j%2)
      for(const t of both){
        const a=x+.2*t
        m.beam([a,.32,1],[a+.1*t,h+.32,1],.073,.07,green)
        for(let k=0;k<4;k++){
          const y=h+.27-k*.23
          n.beam([a,y,1],[a+t*.29,y+.22,1],.03,.03,green)
          for(const s of both)n.quad('leaf',k%2?green:0x77914c,[a,y,1],[a+.15*t,y+.14,1+.14*s],
            [a+.31*t,y+.04,1+.26*s],[a+.16*t,y+.05,1+.07*s])
        }
      }
      kit.contacts.push([x,1,.72,.54,h+.32])
    }else{
      porcelain(m,x,.32,1,.29,.67,green)
      branch(n,x,.94,1,.74,451+j)
      kit.contacts.push([x,1,.59,.59,.99])
    }
  }
  for(const [tier,out] of [['body',m],['detail',n],['shell',far]]){
    kit[tier].name='内城西北·花窗小园'
    kit[tier].add(...out.finish('盆石').children)
  }
  return kit
}
