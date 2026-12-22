import {porcelain,table,teaService} from '../architecture/shops.js'
import {bambooPillow} from './household.js'
import {mixedStation} from './mixedCourtPlan.js'

const oak=0x553526,elm=0x98633d,bamboo=0xc39b61,blue=0x415c6c,red=0x97492e
const linen=0xd6c5a0,green=0x648578,both=[-1,1]

// Keep the work faces turned towards the central aisle. Upstairs the
// furniture occupies the full bay opposite the open stairwell.
function station({m,n,block},x,y,kind){
  const solid=(w,d,h)=>block(x,0,w,d,y+h,y)
  if(kind==='bed'||kind==='cot'||kind==='crib'){
    const small=kind==='crib',w=small?.97:kind==='bed'?1.71:1.28,d=small?1.56:2.48
    const high=kind==='bed'?2.25:small?.89:.48
    m.box(x,y+.34,0,w,.19,d,elm)
    m.box(x,y+.488,0,w-.07,.104,d-.05,small?linen:blue,'loom')
    m.box(x,y+.574,d*.19,w-.13,.09,d*.54,small?green:linen,'loom')
    bambooPillow(n,x,y+.54,-d*.32)
    for(const a of both){
      for(const b of both)m.box(x+a*(w/2-.059),y+high/2,b*(d/2-.054),.106,high,.105,oak)
      if(small){
        m.box(x+a*.425,y+.88,0,.083,.073,d,elm)
        for(let i=-3;i<=3;i++)n.box(x+a*.425,y+.662,i*.19,.043,.42,.048,elm)
      }else if(kind==='bed'){
        m.box(x,y+2.22,a*(d/2-.054),w,.09,.122,oak)
        m.box(x+a*(w/2-.059),y+2.22,0,.11,.09,d,oak)
        for(let i=0;i<4;i++)n.box(x+a*(w/2-.14)+i*.023,y+1.37,-1+i*.1,.047,1.57,.113,linen,'loom')
      }
    }
    solid(w,d,high)
  }else if(kind==='books'||kind==='screen'||kind==='coats'||kind==='dryer'){
    const books=kind==='books',panel=kind==='screen',clothes=kind==='coats'
    const h=books||panel?2.22:1.95
    for(const t of both){
      m.box(x,y+.081,t*1.07,.87,.162,.26,oak)
      m.box(x,y+h/2,t*1.07,.11,h,.115,elm)
    }
    m.box(x,y+h,0,.14,.13,2.43,oak)
    if(books){
      for(let i=0;i<5;i++){
        const base=y+.25+i*.39
        m.box(x,base,0,.65,.068,2.18,oak)
        for(let j=-1;j<=1;j++)for(let k=0;k<2+(i+j+1)%2;k++){
          const z=j*.65+.022*k
          n.box(x,base+.082+k*.095,z,.52,.089,.54,linen,'paper')
          n.box(x,base+.126+k*.095,z,.53,.013,.55,(i+j)%2?blue:green,'loom')
        }
      }
    }else if(panel){
      for(let i=-1;i<=1;i++){
        m.box(x,y+1.25,i*.676,.102,1.77,.66,linen,'paper')
        for(const t of both){
          n.box(x,y+1.25,i*.676+.31*t,.133,1.83,.044,oak)
          n.beam([x+.075*t,y+.39,i*.676-.16],[x+.075*t,y+1.88,i*.676+.13],.026,.023,green)
        }
      }
      m.box(x,y+.33,0,.15,.11,2.15,oak)
    }else{
      for(let i=-1;i<=1;i++){
        const z=i*.66,col=[blue,linen,red][i+1],len=1.29+i*.17
        m.box(x,y+h-len/2,z,.164,len,.48,col,'loom')
        m.box(x,y+h+.06,z,.226,.074,.48,col,'loom')
        if(clothes)for(const t of both)n.beam([x,y+h-.07,z+t*.17],[x,y+h-.55,z+t*.313],.16,.18,col,'loom')
        else for(const t of both)n.box(x,y+h-len+.11+t*.038,z,.173,.034,.47,t<0?linen:oak,'loom')
      }
    }
    solid(.87,2.43,h+.1)
  }else if(kind==='water'||kind==='jar'||kind==='stove'){
    if(kind==='stove'){
      m.box(x,y+.38,0,1.38,.76,1.54,0x8e7960,'stone')
      m.box(x-Math.sign(x)*.69,y+.27,0,.036,.37,.59,0x38271b)
      m.lathe(x,y+.76,0,[[.4,0],[.65,.24],[.43,.27]],0x42332c,'stone',14)
      for(let j=0;j<3;j++){
        const base=y+1.03+j*.165
        m.lathe(x,base,0,[[.417,0],[.423,.154],[.399,.164]],bamboo,'reed',16)
        n.lathe(x,base,0,[[.428,.022],[.428,.051]],oak,'wood',16)
      }
      m.lathe(x,y+1.52,0,[[.44,0],[.3,.064],[0,.064]],bamboo,'reed',16)
      solid(1.41,1.54,1.59)
    }else{
      for(const i of [-1,0,1]){
        const r=i?.365:.49,h=kind==='jar'?r*2.23:r*1.55
        const z=i*.92
        m.lathe(x,y,z,[[r*.66,0],[r,h*.53],[r*.92,h],[r*.81,h],[r*.74,h*.8],[0,h*.8]],i?green:0x81513a,'glaze',14)
        if(kind==='jar')n.lathe(x,y+h,z,[[r,0],[r,.042],[0,.07]],bamboo,'reed',14)
        else n.lathe(x,y+h*.9,z,[[r*.77,0],[0,0]],0x597173,'glaze',14)
      }
      solid(1,2.58,kind==='jar'?1.17:.78)
    }
  }else{
    const top=table(m,x,y,0,1.52,1.87,kind==='tea')
    let h=1.07
    if(kind==='tea')teaService(n,x,top,0)
    if(kind==='letter'){
      n.box(x,top+.024,0,.97,.045,.56,0xeadcb7,'paper')
      for(let i=-3;i<=3;i++)n.box(x,top+.049,i*.058,.54,.008,.011,oak)
      porcelain(n,x+.1,top,-.62,.125,.27,green)
      for(const t of both)n.beam([x+.1,top+.19,-.62],[x+.16*t,top+.56,-.61],.021,.021,oak)
    }
    if(kind==='frame'||kind==='cut'){
      const raised=kind==='frame',dy=raised?.47:.047
      m.box(x,top+dy,0,1.12,.056,1.52,raised?linen:blue,'loom')
      for(const t of both){
        m.box(x+t*.56,top+dy,0,.081,.087,1.66,elm)
        if(raised)for(const s of both)m.box(x+t*.56,top+dy/2,s*.64,.086,dy,.09,oak)
        for(let i=0;i<6;i++)n.beam([x+t*(.48-i*.055),top+dy+.035,-.53],[x+t*(.06+i*.036),top+dy+.035,.47],.012,.01,t<0?red:bamboo)
      }
      for(let i=-1;i<=1;i++)n.lathe(x+i*.21,top,.83,[[.065,0],[.065,.19],[0,.19]],i?green:red,'loom',8)
      h=1.32
    }
    if(kind==='lathe'){
      for(const t of both)m.box(x,top+.275,.67*t,.45,.55,.12,oak)
      m.box(x,top+.45,0,.12,.12,1.81,bamboo)
      const at=(i,z)=>[x+.37*Math.sin(i*Math.PI/4),top+.45+.37*Math.cos(i*Math.PI/4),z]
      for(let i=0;i<8;i++){
        m.beam(at(i,-.55),at(i,.55),.067,.07,elm)
        for(const t of both)n.beam([x,top+.45,.46*t],at(i,.46*t),.062,.053,bamboo)
      }
      h=1.64
    }
    if(kind==='umbrella'){
      const peak=top+1.13
      m.box(x,top+.58,0,.044,1.16,.045,elm)
      const at=i=>[x+.72*Math.cos(i*Math.PI/8),peak-.34,.72*Math.sin(i*Math.PI/8)]
      for(let i=0;i<16;i++){
        const tip=[x,peak,0],a=at(i),b=at(i+1)
        m.quad('paper',i%4?0xbc683a:linen,b,a,tip,tip)
        m.quad('paper',0xb98654,a,b,tip,tip)
        n.beam(tip,a,.019,.018,bamboo)
        n.beam([x,top+.64,0],a,.017,.017,elm)
      }
      h=1.93
    }
    solid(1.52,1.87,h)
  }
}

// Three distinct ways to subdivide the large spans. Keep the sightline
// between the paired screens and the stairs' two transverse landings open.
function bays({m,n,block},l){
  const [base,y]=l.deck
  if(l.use==='hall'){
    // Two timber aisles flank the through bay. Tie each post into the
    // cross beams, with a low seat facing the centre on the tea side.
    for(const s of both)for(const t of both){
      const x=s*l.pitch*1.5,z=t*1.84
      m.box(x,.3,z,.39,.28,.39,0x938577,'stone')
      m.box(x,(l.h+.1)/2,z,.19,l.h-.72,.19,red)
      n.beam([x,l.h-1.16,z],[x,l.h-.34,z-t*.83],.11,.13,elm)
      block(x,z,.39,.39,l.h,base)
    }
    for(const t of both){
      m.box(3.05,.386,t*.82,.39,.45,.16,elm)
      m.box(0,l.h-.54,t*1.84,l.pitch*3.14,.26,.2,oak)
    }
    m.box(3.05,.64,0,.54,.12,2.1,elm)
    block(3.05,0,.54,2.1,.7,base)
  }
  if(l.use==='inner'||l.use==='family'){
    // A recessed bed chamber with a gap between two reed screens.
    const s=-l.stair,x=s*(l.w/2-2.85),h=l.h-y-.42
    for(const t of both){
      const len=l.d/2-1.09,z=t*(1.09+len/2)
      m.box(x,y+h/2,z,.109,h,len,linen,'reed')
      for(const u of [1.09,l.d/2-.13])m.box(x,y+h/2,t*u,.17,h,.13,oak)
      for(const a of [.19,h-.15])n.box(x,y+a,z,.15,.11,len,elm)
      block(x,z,.17,len,h+y,y)
    }
    m.box(x,y+h-.24,0,.18,.48,2.18,oak)
    block(x,0,.18,2.18,y+h,y+h-.48)
  }
  if(l.use==='tutor'){
    // Paired desks face the lectern, away from the stair.
    for(const z of [-1.65,1.65]){
      const top=table(m,-2.82,base,z,2.04,.84)
      n.box(-2.82,top+.025,z,.93,.047,.56,linen,'paper')
      n.box(-2.13,top+.047,z,.21,.09,.34,oak)
      block(-2.82,z,2.04,.84,top+.1,base)
    }
  }
}

export function fitRooms(kit,l){
  bays(kit,l)
  for(const [i,y] of l.deck.entries()){
    const {x,kind}=mixedStation(l,i)
    station(kit,x,y,kind)
    if(l.levels===1)station(kit,-x,y,l.goods[1])
    else if(l.use==='bunk'&&i)station(kit,x+1.76,y,'cot')
  }
}
