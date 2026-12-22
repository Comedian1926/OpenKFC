// Local side-bay tools. Leave the centre of the hall and both flights
// clear. Heights are measured from the particular floor, even upstairs.
const oak=0x573624,elm=0x915c36,green=0x67733d,straw=0xd7ac63,split=0xe5c885,
  iron=0x494039,cord=0x89532b,jade=0x437069,both=[-1,1]

function wheel(m,n,x,y,z,r,spokes){
  function at(i,k){const a=i*Math.PI/8;return [x,y+k*Math.cos(a),z+k*Math.sin(a)]}
  for(let i=0;i<16;i++){
    m.beam(at(i,r-.05),at(i+1,r-.05),.11,.1,elm)
    n.beam(at(i,r),at(i+1,r),.114,.033,iron)
    if(spokes&&!(i%2))m.beam([x,y,z],at(i,r-.08),.048,.06,oak)
  }
  if(spokes)m.box(x,y,z,.21,.19,.19,oak)
}
function goods(m,n,block,x,y,kind){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  function bench(h,w,d){
    for(const i of both)for(const j of both)
      m.box(x+i*(w/2-.1),y+h/2,j*(d/2-.11),.105,h,.12,oak)
    m.box(x,y+h-.065,0,w,.13,d,elm)
  }
  if(kind==='cart'){
    // Unhitched, shafts resting on a removable crossbar. The two wheels
    // share one axle under the planks. A single load remains at the tail.
    m.box(x,y+.71,-.91,2.03,.16,.17,oak)
    m.box(x,y+.95,-.91,1.55,.16,2.34,elm)
    m.box(x,y+.33,2.06,1.34,.14,.15,oak)
    m.box(x,y+1.25,-1.49,1.27,.44,.81,straw,'loom')
    for(const s of both){
      const u=x+s*.7
      wheel(m,n,x+s*.91,y+.71,-.91,.7,true)
      m.box(x+s*.53,y+.16,2.06,.13,.32,.16,oak)
      m.beam([x+s*.51,y+.83,-2.16],[x+s*.59,y+.39,2.62],.12,.13,elm)
      for(const j of [-1,0,1])m.box(u,y+1.27,-.91+j*1.08,.085,.61,.085,oak)
      for(const h of [1.2,1.47])m.box(u,y+h,-.91,.073,.14,2.29,elm)
      n.box(x+.36*s,y+1.26,-1.49,.075,.46,.83,cord)
    }
    stop(2.1,5.26,1.59)
  }else if(kind==='rims'){
    for(const s of both){
      wheel(m,n,x+s*.34,y+.78,0,.77,s<0)
      m.box(x,y+.17,s*.51,1.4,.32,.18,oak)
    }
    stop(1.41,1.58,1.57)
  }else if(kind==='loads'){
    bench(.26,1.58,2.44)
    for(let i=0;i<5;i++){
      const a=x+(i<4?(i%2-.5)*.74:0),b=y+(i<4?.55:1.13),z=i<2?-.58:.58
      m.box(a,b,z,.69,.56,1.04,i===4?jade:straw,'loom')
      for(const s of both)n.box(a,b,z+.3*s,.705,.575,.051,cord)
      n.box(a,b+.29,z,.054,.035,1.05,cord)
    }
    stop(1.58,2.44,1.44)
  }else if(kind==='canes'){
    // Nested culms in a double cradle, nodes offset from cane to cane.
    for(const s of both){
      m.box(x,y+.23,s*.94,1.52,.46,.21,oak)
      for(const t of both)m.box(x+t*.65,y+.81,s*.94,.13,1.62,.14,elm)
    }
    for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
      const a=x+(i-2+j/2)*.218,b=y+.57+j*.204,d=1.84+.136*Math.sin(i*6+j*2)
      m.box(a,b,0,.201,.201,d*2,(i+j)%3?green:0x93934d)
      n.box(a,b,d,.143,.143,.014,split)
      if(!i||i===4-j)for(let k=-2;k<=2;k++)n.box(a,b,.7*k+.1*j,.219,.219,.049,straw)
    }
    stop(1.54,4,1.62)
  }else if(kind==='cleave'||kind==='shave'){
    bench(.74,1.46,2.84)
    if(kind==='cleave'){
      m.box(x,y+.89,-.66,.28,.29,1.36,green)
      for(let i=-2;i<=2;i++)
        m.beam([x+.047*i,y+.94,0],[x+.28*i,y+.79,1.36],.092,.045,split)
      m.box(x,y+1.19,.03,.82,.49,.06,iron)
      n.box(x,y+1.46,.03,1.33,.1,.12,oak)
    }else{
      for(let i=-5;i<=5;i++)m.box(x+.11*i,y+.77,0,.089,.05,2.68,i%2?straw:split)
      m.box(x,y+.87,-.67,1.17,.15,.16,iron)
      for(const s of both)n.box(x+.54*s,y+.96,-.68,.083,.15,.41,elm)
    }
    stop(1.46,2.84,kind==='cleave'?1.51:1.04)
  }else if(kind==='panel'||kind==='blinds'){
    const blind=kind==='blinds'
    for(const s of both){
      m.box(x,y+.08,1.1*s,1.17,.16,.18,oak)
      m.box(x,y+1.09,1.1*s,.105,2.18,.13,elm)
    }
    m.box(x,y+2.12,0,.17,.13,2.42,oak)
    for(let i=-6;i<=6;i++)m.box(x,y+1.23+i*.121,0,.058,.107,2.11,i%3?straw:split)
    for(let j=-5;j<=5;j++){
      const z=j*.185
      if(blind)n.box(x,y+1.23,z,.079,1.78,.025,jade)
      else for(let i=-3;i<=3;i++)n.box(x,y+1.23+i*.242+(j%2?.06:-.06),z,.08,.113,.147,green)
    }
    if(blind)m.box(x,y+.41,0,.19,.19,2.16,green)
    stop(1.17,2.42,2.18)
  }else if(kind==='baskets'){
    bench(.51,1.42,2.43)
    for(const s of both){
      const z=s*.58
      m.lathe(x,y+.51,z,[[.31,0],[.49,.52],[.447,.52],[.27,.06],[0,.06]],straw,'wood',10)
      for(let i=1;i<=3;i++){
        const r=.306+i*.063
        n.lathe(x,y+.46+i*.174,z,[[r,0],[r+.014,.059]],i===3?green:cord,'wood',10)
      }
      const at=i=>[x,y+1+.56*Math.sin(i*Math.PI/8),z+.46*Math.cos(i*Math.PI/8)]
      for(let i=0;i<8;i++)m.beam(at(i),at(i+1),.047,.057,elm)
    }
    stop(1.42,2.43,1.59)
  }else if(kind==='steam'){
    m.box(x,y+.38,0,1.52,.76,2.55,0x827164,'stone')
    for(const s of both){
      const z=s*.63
      n.box(x-Math.sign(x)*.762,y+.32,z,.026,.37,.44,iron)
      for(let i=0;i<(s>0?2:4);i++)
        m.lathe(x,y+.76+i*.202,z,[[.526,0],[.526,.176],[.558,.176],[.558,.202],[0,.202]],straw,'wood',10)
      if(s>0)for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5
        n.lathe(x+.31*Math.cos(a),y+1.165,z+.31*Math.sin(a),[[.12,0],[.13,.09],[.065,.15],[0,.16]],0xf4dfae,'stone',7)
      }
    }
    stop(1.52,2.55,1.57)
  }else return false
  return true
}

export function bambooRooms(m,n,block,l){
  return l.rooms.map((row,i)=>row.map((kind,j)=>
    goods(m,n,block,(j?1:-1)*(l.w/2-1.32),l.deck[i],kind)?'-':kind))
}
