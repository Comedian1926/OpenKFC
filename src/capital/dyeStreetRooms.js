const oak=0x583520,elm=0x9c6639,bamboo=0xc99558,iron=0x423834
const indigo=0x324d6a,red=0x9e412e,flax=0xdcc9a1,green=0x487369
const both=[-1,1],colours=[indigo,green,red,flax]

function bath(m,n,x,y){
  // Two coopered vats. Leave a lip around the dye and wrap cloth over
  // the lifting stick into the nearer bath.
  for(const t of both){
    const z=t*.79
    m.lathe(x,y,z,[[.56,0],[.72,1],[.62,1],[.61,.81],[0,.81]],elm,'wood',16)
    m.lathe(x,y+.82,z,[[.615,0],[.615,.04],[0,.04]],t<0?indigo:green,'loom',16)
    for(const h of [.14,.76,.93]){
      const r=.564+.16*h
      n.lathe(x,y+h,z,[[r,0],[r+.01,.06]],iron,'wood',16)
    }
    for(let j=0;j<16;j++){
      const c=Math.cos(j*Math.PI/8),s=Math.sin(j*Math.PI/8)
      n.beam([x+.55*c,y,z+.55*s],[x+.712*c,y+1,z+.712*s],.021,.018,oak)
    }
  }
  m.beam([x-.86,y+1.06,.79],[x+.86,y+1.06,.79],.091,.091,bamboo)
  for(const s of both)m.beam([x,y+.85,.79+s*.36],[x,y+1.14,.79+s*.04],.62,.05,green,'loom')
}

function squeeze(m,n,x,y,roller){
  // Tie the cross heads to the same end posts as the press bed. The
  // calender has a crank and two rollers instead of wedges and a follower.
  for(const t of both){
    const z=t*1.16
    m.box(x,y+.12,z,1.65,.24,.32,oak)
    m.box(x,y+1.27,z,.23,2.54,.24,elm)
    for(const s of both)n.beam([x+s*.69,y+.23,z],[x,y+.97,z],.12,.13,oak)
    for(const h of [.73,1.95,2.32])n.box(x,y+h,z,.28,.094,.29,iron)
  }
  m.box(x,y+2.31,0,.37,.29,2.87,oak)
  m.box(x,y+.64,0,1.29,.3,2.48,elm)
  if(roller){
    for(const h of [1.05,1.58]){
      m.box(x,y+h,0,.13,.13,2.83,iron)
      for(let i=0;i<12;i++){
        const at=j=>[x+.246*Math.cos(j*Math.PI/6),y+h+.246*Math.sin(j*Math.PI/6),0]
        const [a,b]=at(i)
        m.box(a,b,0,.115,.115,1.99,i%2?elm:bamboo)
      }
    }
    m.box(x,y+1.35,1.44,.12,.72,.11,oak)
    m.box(x,y+1.7,1.56,.12,.12,.33,elm)
    for(const t of both)m.box(x+t*.45,y+1.314,0,.88,.043,1.73,indigo,'loom')
  }else{
    for(let j=0;j<5;j++)m.box(x,y+.84+.105*j,0,1.21,.105,1.78,j%2?flax:indigo,'loom')
    m.box(x,y+1.44,0,1.31,.25,2.03,oak)
    for(const t of both){
      m.box(x,y+1.725,t*.61,.43,.32,.35,elm)
      for(let j=0;j<2;j++)n.beam([x,y+1.94+.12*j,t*1.05],[x,y+1.99+.12*j,t*.12],.34,.13,bamboo)
    }
  }
}

function hang(m,n,x,y,kind){
  const tall=kind==='dry',rack=kind==='rack',h=tall?2.63:rack?1.86:2.23
  for(const t of both){
    m.box(x,y+.075,t*1.23,1.15,.15,.25,oak)
    m.box(x,y+h/2,t*1.23,.112,h,.112,elm)
    n.beam([x,y+h-.56,t*1.23],[x,y+h,t*.69],.088,.089,elm)
  }
  m.box(x,y+h,0,.14,.13,2.79,bamboo)
  if(kind==='stretch'){
    m.box(x,y+.44,0,.12,.12,2.62,elm)
    m.box(x,y+1.34,0,.044,1.56,2.14,flax,'loom')
    for(const t of both)for(let j=-5;j<=5;j++)
      n.beam([x,y+1.34+t*.78,j*.2],[x,y+1.34+t*.89,j*.2+.07],.028,.03,bamboo)
    for(let j=-3;j<=3;j++)n.box(x,y+1.34+j*.19,0,.048,.026,2.14,green,'loom')
    return
  }
  const count=tall?3:7
  for(let i=0;i<count;i++){
    const col=colours[i%4],z=(i-(count-1)/2)*2.17/count,w=1.94/count,len=h-.28-.15*(i%3)
    for(const t of both){
      m.box(x+t*.085,y+h-len/2+.04,z,.064,len,w,col,'loom')
      n.box(x+t*.085,y+h-len+.16,z,.071,.036,w,flax,'loom')
      if(tall)for(const a of [-.27,0,.27])n.box(x+t*.119,y+h-len/2,z+a*w,.018,len-.07,.032,col,'loom')
    }
    m.box(x,y+h+.07,z,.228,.07,w,col,'loom')
  }
}

export function fitDyeRooms(m,n,contacts,l){
  // The shared ward kit supplies beds, account desks and ordinary stock.
  // Keep its two bay indices intact when one is a bespoke dyeing station.
  return l.rooms.map((pair,i)=>{
    const common=[],y=l.deck[i]
    pair.forEach((kind,j)=>{
      const x=(j?1:-1)*(l.w/2-1.32)
      let size
      if(kind==='vat'){
        bath(m,n,x,y)
        size=[1.78,3.04,1.17]
      }else if(kind==='press'||kind==='roller'){
        squeeze(m,n,x,y,kind==='roller')
        size=[1.67,3.48,2.54]
      }else if(['dry','rack','stretch'].includes(kind)){
        hang(m,n,x,y,kind)
        size=[1.15,2.8,kind==='dry'?2.74:kind==='rack'?1.97:2.3]
      }else if(kind==='print'){
        for(const a of both)for(const b of both)m.box(x+a*.59,y+.39,b*1.01,.14,.78,.14,oak)
        m.box(x,y+.78,0,1.46,.14,2.28,elm)
        m.box(x,y+.87,0,1.24,.045,2.12,flax,'loom')
        for(let k=-2;k<=2;k++)for(let a=-1;a<=1;a++){
          const u=x+.37*a,z=k*.384
          n.box(u,y+.903,z,.25,.022,.25,indigo,'loom')
          n.box(u,y+.917,z,.132,.011,.132,flax,'loom')
        }
        m.box(x-.22,y+1.02,-.58,.75,.2,.75,oak)
        n.box(x-.22,y+1.18,-.58,.1,.14,.51,elm)
        size=[1.46,2.28,1.25]
      }else{
        common[j]=kind
        return
      }
      contacts.push([x,0,size[0],size[1],y+size[2],y])
    })
    return common
  })
}
