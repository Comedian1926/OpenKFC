// Fittings made for the receiving and clothing courts. Shared goods
// (sacks, tools, meals) use the same side bays as the canal shops.
const oak=0x513224,elm=0x98643c,flax=0xc49756,linen=0xe8cda1,red=0x9b4334,
  blue=0x45616a,green=0x597564,iron=0x534f48,grain=0xe2bb6f,both=[-1,1]

function fitting(m,n,block,x,y,kind){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  function trestle(h,w,d){
    for(const t of both){
      for(const s of both)m.box(x+s*(w/2-.14),y+h/2,t*(d/2-.13),.11,h,.11,oak)
      m.box(x,y+h*.35,t*(d/2-.13),w-.18,.11,.085,elm)
    }
    m.box(x,y+h-.06,0,w,.12,d,elm)
  }
  if(kind==='crib'){
    // Raised slat bins with two unequal fills, a low access hatch and
    // removable boards on the aisle side.
    trestle(.34,1.82,3.22)
    for(const s of both){
      m.box(x+s*.84,y+1,0,.105,1.34,3.18,elm)
      for(const j of [-1,0,1])m.box(x+s*.87,y+1,j*1.52,.14,1.55,.14,oak)
      const h=y+(s<0?1.31:1.54)
      m.box(x,h-.08,s*.76,1.6,.16,1.46,grain,'stone')
      n.lathe(x,h,s*.76,[[.67,0],[.39,.19],[0,.24]],grain,'stone',10)
      for(let i=1;i<=4;i++)n.box(x+s*.9,y+.36+.312*i,0,.025,.035,3.02,oak)
    }
    for(const j of [-1,0,1])m.box(x,y+1,j*1.52,1.66,1.32,.1,elm)
    n.box(x-Math.sign(x)*.945,y+.66,.66,.09,.57,.48,oak)
    n.box(x-Math.sign(x)*1.02,y+.81,.66,.08,.08,.41,iron)
    stop(2.12,3.22,1.82)
  }else if(kind==='bunk'){
    for(const t of both)for(const s of both)m.box(x+s*.72,y+1.07,t*1.25,.1,2.14,.12,oak)
    for(const z of [.39,1.71]){
      m.box(x,y+z,0,1.52,.15,2.58,elm)
      m.box(x,y+z+.13,0,1.41,.12,2.49,blue,'loom')
      n.box(x,y+z+.26,-.96,.85,.16,.38,linen,'loom')
      n.box(x,y+z+.31,.73,1.29,.24,.85,z<1?flax:green,'loom')
    }
    for(let i=1;i<=4;i++)m.box(x,y+i*.34,1.25,1.48,.08,.085,elm)
    stop(1.56,2.65,2.15)
  }else if(kind==='yoke'||kind==='bolts'||kind==='mats'){
    trestle(.22,1.38,2.32)
    if(kind==='yoke'){
      for(const s of both)m.box(x,y+.98,.8*s,.17,1.69,.15,elm)
      for(let j=0;j<3;j++){
        const h=y+.72+j*.47
        m.box(x,h,0,.18,.12,1.52,oak)
        for(const s of both){
          m.beam([x,h,s*.73],[x,h-.19,s*1.37],.16,.09,flax)
          n.box(x,h-.32,s*1.28,.047,.33,.044,oak)
        }
      }
    }else{
      const mat=kind==='mats'
      for(let j=-1;j<=1;j++)for(const t of both){
        const u=x+t*.312,z=j*.67,h=(mat?1.54:1.15)+j*.12+t*.07
        m.lathe(u,y+.22,z,[[.28,0],[.28,h],[.08,h],[.08,0]],mat?flax:[blue,red,green][j+1],'loom',9)
        for(const k of [.22,.79])n.lathe(u,y+.22+h*k,z,[[.289,0],[.289,.065]],mat?oak:linen,'loom',9)
      }
    }
    stop(1.38,kind==='yoke'?2.82:2.32,2.01)
  }else if(kind==='signal'){
    // Suspended watch gong with a striker on a separate peg.
    trestle(.24,1.36,2.31)
    for(const t of both){
      m.box(x,y+1.24,t*.92,.14,2.1,.14,red)
      n.beam([x,y+1.79,t*.92],[x,y+2.21,t*.47],.09,.08,oak)
      m.box(x,y+1.98,t*.23,.04,.41,.04,flax)
    }
    m.box(x,y+2.25,0,.22,.18,2.29,oak)
    for(let j=0;j<14;j++){
      const at=i=>[x,y+1.21+.61*Math.cos(i*Math.PI/7),.61*Math.sin(i*Math.PI/7)]
      const a=at(j),b=at(j+1)
      for(const s of both){
        const tip=[x+s*.14,y+1.21,0]
        m.quad('stone',0xb88c43,s>0?b:a,s>0?a:b,tip,tip)
      }
      m.beam(a,b,.09,.08,iron)
    }
    n.box(x+.11,y+1.32,.92,.1,.8,.086,elm)
    n.box(x+.11,y+1.7,.92,.17,.22,.21,red)
    stop(1.36,2.31,2.34)
  }else if(kind==='sieve'){
    trestle(.53,1.54,2.02)
    for(const s of both){
      m.box(x+.62*s,y+1.04,-.82,.092,1.05,.093,elm)
      m.beam([x+.62*s,y+1.52,-.89],[x+.62*s,y+.58,.93],.13,.16,oak)
      m.box(x,y+(s>0?.62:1.49),s*.86,1.27,.13,.12,oak)
    }
    for(let j=-5;j<=5;j++)n.beam([x+j*.1,y+1.49,-.86],[x+j*.1,y+.58,.87],.061,.057,flax)
    for(let j=0;j<12;j++)n.box(x,y+.6+j*.076,.81-j*.145,1.23,.053,.056,elm)
    stop(1.54,2.02,1.62)
  }else{
    trestle(.82,1.54,2.16)
    if(kind==='samples'||kind==='bowls'){
      for(const s of both)for(let j=-1;j<=1;j++){
        const u=x+s*.34,z=j*.64,bid=kind==='samples'
        m.lathe(u,y+.82,z,[[.13,0],[.27,.22],[.245,.22],[.1,.05],[0,.05]],bid?elm:green,'stone',9)
        n.lathe(u,y+1.01,z,[[.236,0],[0,.078]],bid?[grain,red,flax][j+1]:linen,'stone',9)
        if(!bid)n.box(u,y+1.11,z,.69,.032,.061,oak)
      }
    }else if(kind==='tally'){
      for(let j=-3;j<=3;j++){
        m.box(x,y+.88,j*.223,1.13,.12,.18,linen)
        for(let i=0;i<j+4;i++)n.box(x+.46-.107*i,y+.944,j*.223,.043,.014,.12,red)
      }
      n.box(x-.52,y+.972,0,.08,.06,1.81,oak)
    }else{
      m.box(x,y+.85,0,1.32,.063,1.95,blue,'loom')
      m.box(x,y+.903,0,.68,.047,1.66,linen,'paper')
      m.box(x,y+.903,-.43,1.21,.046,.36,linen,'paper')
      for(let j=-4;j<=4;j++)n.box(x+.48,y+.893,.23+j*.13,.14,.026,.025,flax)
      for(const t of both)n.beam([x-.58,y+.94,.51],[x-.32,y+.94,.5+t*.38],.04,.05,iron)
    }
    stop(1.54,2.16,1.18)
  }
}

const custom=new Set(['crib','bunk','yoke','bolts','mats','signal','sieve','samples','bowls','tally','pattern'])
export function supplyRooms(m,n,block,l){
  return l.rooms.map((row,i)=>{
    const shared=[]
    row.forEach((kind,j)=>{
      if(custom.has(kind))fitting(m,n,block,(j?1:-1)*(l.w/2-1.32),l.deck[i],kind)
      else if(kind!=='-')shared[j]=kind
    })
    return shared
  })
}
