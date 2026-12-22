import {waterGateGoods} from './waterGateWardGoods.js'

const oak=0x513423,elm=0x95623c,rope=0xc4a467,coal=0x352f2b,ash=0x5c5953
const clay=0x99573d,stone=0x887966,iron=0x444440,dough=0xe5cf98,both=[-1,1]

function trade({m,n,block},x,y,kind){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  function stand(w,h,d){
    m.box(x,y+h-.066,0,w,.132,d,elm)
    for(const i of both)for(const j of both)
      m.box(x+i*(w/2-.095),y+(h-.13)/2,j*(d/2-.095),.13,h-.13,.13,oak)
  }
  function hamper(z,h,r){
    m.lathe(x,h,z,[[r*.68,0],[r,.56],[r,.62],[r-.06,.62],[r-.06,.48],[0,.48]],elm,'wood',10)
    for(const b of [.11,.31,.54]){
      const a=r*(.71+.52*b)
      n.lathe(x,h+b,z,[[a,0],[a+.012,.044]],rope,'wood',10)
    }
    m.lathe(x,h+.48,z,[[r*.86,0],[r*.75,.18],[0,.32]],coal,'stone',9)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,u=x+.53*r*Math.cos(a),v=z+.53*r*Math.sin(a)
      n.beam([u,h+.6,v],[u+.09*Math.sin(2*a),h+.77+j%3*.051,v+.06],.13,.14,j%3?coal:ash,'stone',true)
    }
  }
  if(kind==='coal'){
    stand(1.28,.27,2.85)
    for(let j=-1;j<=1;j++)hamper(j*.96,y+.27,.46)
    return stop(1.28,2.85,1.27)
  }
  if(kind==='wood'){
    stand(1.55,.21,2.45)
    for(let j=0;j<5;j++)for(let i=0;i<6-j;i++){
      const v=x+(i-2.5+j*.5)*.24,h=y+.32+j*.21,b=1.07+.075*((i+j)%4)
      m.beam([v,h,-b],[v,h,b],.22,.211,(i+j)%2?oak:elm,'wood',true)
      for(const t of both)n.box(v,h,t*(b+.009),.17,.16,.028,rope)
    }
    for(const t of both)for(const s of both)
      n.beam([x+t*.73,y+.21,s*.68],[x,y+1.45,s*.68],.066,.061,rope)
    return stop(1.55,2.64,1.46)
  }
  if(kind==='yoke'){
    for(const t of both){
      m.box(x,y+.1,t*.48,1.15,.2,.24,oak)
      m.box(x,y+.88,t*.48,.14,1.64,.14,elm)
      hamper(t*1.18,y+.34,.46)
      for(const s of both)n.beam([x,y+1.53,t*1.18],[x+s*.43,y+.9,t*1.18],.041,.038,rope)
      m.beam([x,y+1.77,0],[x,y+1.56,t*1.54],.145,.088,elm,'wood',true)
    }
    n.box(x,y+1.83,0,.16,.072,.52,rope,'loom')
    return stop(1.15,3.32,1.88)
  }
  if(kind==='mill'){
    stand(1.65,.54,1.73)
    for(const base of [.54,.81])
      m.lathe(x,y+base,0,[[.7,0],[.74,.05],[.74,.22],[.67,.26],[0,.26]],stone,'stone',16)
    m.lathe(x,y+1.07,0,[[.134,0],[.34,.4],[.29,.4],[.13,.07]],oak,'wood',9)
    m.box(x,y+1.12,.6,.12,.52,.14,elm)
    n.beam([x,y+1.29,.6],[x+.18,y+1.37,1.19],.1,.086,oak,'wood',true)
    return stop(1.65,2.46,1.49)
  }
  if(kind==='cakes'){
    stand(1.46,.77,2.44)
    for(let j=-1;j<=1;j++){
      m.box(x,y+.83,j*.78,1.28,.12,.68,oak)
      for(let i=-1;i<=1;i++)for(const t of both){
        const u=x+i*.39,z=j*.78+t*.156
        m.lathe(u,y+.89,z,[[.125,0],[.144,.04],[.113,.086],[0,.102]],j<0?rope:dough,'wood',9)
        n.box(u,y+.99,z,.085,.017,.021,elm)
      }
    }
    return stop(1.46,2.44,1.01)
  }
  if(!['steam','stove','oven'].includes(kind))return false
  const t=Math.sign(-x)
  m.box(x,y+.38,0,1.48,.76,1.68,clay,'stone')
  m.box(x,y+.8,0,1.57,.12,1.76,stone,'stone')
  m.box(x+t*.746,y+.39,0,.025,.54,.72,coal)
  for(let j=-1;j<=1;j++)n.box(x+t*.8,y+.21,.17*j,.23,.08,.133,j?oak:ash)
  if(kind==='oven'){
    m.lathe(x,y+.86,0,[[.72,0],[.69,.23],[.53,.57],[.26,.71],[0,.71]],clay,'stone',14)
    m.box(x+t*.68,y+1.04,0,.07,.34,.61,coal)
    n.box(x+t*.65,y+.90,0,.53,.05,.53,stone,'stone')
  }else{
    m.lathe(x,y+.86,0,[[.29,0],[.65,.25],[.67,.32],[0,.29]],iron,'stone',14)
    if(kind==='steam'){
      for(let j=0;j<3;j++){
        const base=y+1.16+j*.22
        m.lathe(x,base,0,[[.54,0],[.54,.21],[0,.21]],rope,'wood',12)
        n.lathe(x,base,0,[[.56,0],[.56,.047]],elm,'wood',12)
      }
      for(const s of both)n.box(x+s*.18,y+1.87,0,.05,.099,.92,oak)
    }else{
      m.lathe(x,y+1.16,0,[[.55,0],[0,.02]],rope,'stone',12)
      m.beam([x,y+1.14,0],[x+.34,y+1.65,.6],.08,.07,elm)
    }
  }
  return stop(1.84,1.76,kind==='steam'?1.93:1.68)
}

export function fuelRooms(kit,l){
  const {m,n,block}=kit
  // Reuse the established scales, beds, grain bins and tally desks at
  // their native size. Only the fittings in the outer two bays are shared.
  const rooms=l.rooms.map((kinds,i)=>{
    const row=[]
    kinds.forEach((kind,j)=>{
      const right=l.stair===1?j:1-j
      if(trade(kit,(right?1:-1)*(l.w/2-1.32),l.deck[i],kind)===false)row[right]=kind
    })
    return row
  })
  waterGateGoods(m,n,block,{...l,rooms})
  if(l.partition==='scales'){
    trade(kit,-2.42,l.deck[0],l.use==='transfer'?'wood':'coal')
    trade(kit,2.42,l.deck[0],l.use==='transfer'?'yoke':'wood')
  }
}
