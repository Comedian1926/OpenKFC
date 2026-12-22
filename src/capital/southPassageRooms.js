import {table} from '../architecture/shops.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {station} from './southPassageVisits.js'

const elm=0x91583d,oak=0x52332a,paper=0xedd9b0,red=0xa24432,ink=0x353235
const glaze=0x608071,reeds=0xb78b52,both=[-1,1]

// A fan is a rigid paper sector with separate bamboo ribs and a pin.
// Keep the two suspended pieces away from the open centre sample.
function sector(n,x,y,z,r,tint){
  const p=(i,h)=>[x,y+h*Math.cos(i*.18),z+h*Math.sin(i*.18)]
  for(let i=-5;i<=5;i++){
    n.beam([x-.012,y,z],p(i,r),.022,.021,reeds)
    if(i<5){
      const a=p(i,.26*r),b=p(i,r),c=p(i+1,r),d=p(i+1,.26*r)
      n.quad('paper',tint,a,b,c,d)
      n.quad('paper',tint,d,c,b,a)
    }
  }
  n.box(x,y,z,.08,.055,.065,ink)
}
function counter({m,n,block},x,y,kind){
  if(kind==='basket'){
    for(const t of [-1,0,1]){
      const z=.87*t
      m.lathe(x,y,z,[[.31,0],[.42,.59],[.43,.63],[.38,.63],[.27,.06],[0,.06]],reeds,'reed',12)
      for(let i=0;i<8;i++){
        const p=k=>[x+.41*Math.cos(k*Math.PI/8),y+.6+.43*Math.sin(k*Math.PI/8),z]
        n.beam(p(i),p(i+1),.04,.04,elm)
      }
      for(let i=1;i<=4;i++)n.lathe(x,y+.12*i,z,[[.32+.023*i,0],[.33+.023*i,.027]],oak,'wood',12)
    }
    block(x,0,.94,2.64,y+1.08,y)
    return
  }
  if(kind==='shade'){
    m.box(x,y+.11,0,.93,.22,1.09,elm)
    m.box(x,y+1.04,0,.09,2.08,.09,oak)
    m.lathe(x,y+1.47,0,[[.87,0],[.54,.24],[.12,.41],[0,.45]],red,'paper',16)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      n.beam([x,y+1.91,0],[x+.88*Math.cos(a),y+1.47,.88*Math.sin(a)],.029,.029,reeds)
    }
    block(x,0,1.8,1.8,y+2.1,y)
    return
  }
  if(kind==='case'||kind==='roll'){
    for(const t of both)m.box(x,y+1,t*1.05,.85,2,.11,oak)
    m.box(x+Math.sign(x)*.39,y+1,0,.08,2,2.1,elm)
    for(let i=0;i<5;i++){
      const h=y+.16+i*.45
      m.box(x,h,0,.86,.09,2.1,oak)
      if(i===4)break
      for(let j=-1;j<=1;j++){
        const z=.66*j
        if(kind==='case'){
          m.box(x,h+.17,z,.66,.25,.54,i%2?red:elm)
          n.box(x,h+.31,z,.69,.054,.57,oak)
          n.box(x-.34*Math.sign(x),h+.21,z,.038,.127,.085,reeds)
        }else for(const k of [-1,0,1]){
          m.beam([x-.33,h+.15,z+.2*k],[x+.33,h+.15,z+.2*k],.178,.179,paper)
          n.box(x-.34*Math.sign(x),h+.15,z+.2*k,.07,.07,.07,k?elm:ink)
        }
      }
    }
    block(x,0,.87,2.21,y+2.03,y)
    return
  }
  const top=table(m,x,y,0,1.45,2.17,kind==='fan')
  if(kind==='fan'){
    for(const t of both){
      m.box(x,top+.53,t*.93,.08,1.06,.081,oak)
      sector(n,x,top+.3,t*.63,.36,glaze)
    }
    m.box(x,top+1.06,0,.115,.097,1.96,elm)
    m.box(x,top+.08,0,.38,.16,.28,red)
    sector(n,x,top+.14,0,.51,paper)
  }else for(const t of both){
    const z=.5*t
    if(kind==='fruit'){
      m.lathe(x,top,z,[[.31,0],[.47,.16],[.42,.16],[0,.1]],reeds,'reed',12)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/3.5,u=x+(i?.29*Math.sin(a):0),v=z+(i?.29*Math.cos(a):0)
        n.lathe(u,top+.1,v,[[.05,0],[.117,.09],[.096,.18],[0,.21]],i%3?0xda9134:red,'glaze',7)
        n.box(u,top+.32,v,.022,.088,.019,elm)
      }
    }else for(let j=0;j<4;j++)m.lathe(x,top+j*.076,z,[[.14,0],[.39,.19],[.35,.19],[.14,.05],[0,.05]],j%2?glaze:paper,'glaze',12)
  }
  block(x,0,1.46,2.18,top+(kind==='fan'?1.12:.48),y)
}

// Potted trellises are confined to a side bay. Spring flowers and autumn
// fruit use separate material gates. No change to streamed tree addresses.
function trellis({m,n,block},x,y,z){
  m.lathe(x,y,z,[[.23,0],[.36,.52],[.37,.58],[.29,.58],[0,.48]],glaze,'glaze',9)
  block(x,z,.78,.76,y+1.74,y)
  for(const t of both){
    const a=x+.22*t
    m.beam([x,y+.46,z],[a,y+1.74,z],.052,.06,oak)
    for(let i=0;i<5;i++){
      const u=x+t*(.06+.034*i),h=y+.86+.19*i,v=z+.19*Math.sin(i*3+t)
      m.beam([u,h-.16,z],[a,h,v],.027,.03,elm)
      for(const s of both)n.quad('summergreen',i%2?0x759342:0x3d7156,
        [a,h,v],[a+.1*s,h+.13,v-.08],[a+.23*s,h+.15,v],[a+.11*s,h+.04,v+.075])
      n.lathe(a,h-.05,v,[[0,0],[.067,.067],[0,.15]],0xf0ceb3,'flower',6)
      if(i%2)n.lathe(a,h-.14,v,[[0,0],[.09,.08],[0,.18]],0xe99535,'fruit',7)
    }
  }
}

export function southRooms(kit,l){
  const {m,n,block}=kit
  for(const [i,room] of l.rooms.entries()){
    const y=l.deck[i],{x}=station(l,i)
    for(const [j,kind] of room.entries()){
      const u=j?-x:x
      if(['basket','shade','roll','case','fruit','bowls','fan'].includes(kind))counter(kit,u,y,kind)
      else{
        // Use the city's existing trade fittings, including their volumes.
        // Rotate the single occupied bay away from a left-handed flight.
        for(const out of [m,n])out.face(u>0?2:0)
        const sign=u>0?-1:1
        waterGateGoods(m,n,(a,b,...p)=>block(sign*a,sign*b,...p),
          {w:l.w,deck:[y],rooms:[[kind]]})
        for(const out of [m,n])out.face(0)
      }
    }
    if(l.levels===1)continue
    if(l.roof.hip>.4)trellis(kit,x,y,2.48)
    const run=l.d/2-1.27
    if(room[0]==='bed'||room[0]==='chest'||room[0]==='coats'){
      for(const t of both){
        m.box(x,y+1.1,t*1.65,2.32,2.2,.11,room[0]==='bed'?glaze:elm,'loom')
        n.box(x,y+2.21,t*1.65,2.48,.13,.19,oak)
        block(x,t*1.65,2.48,.2,y+2.28,y)
      }
    }else{
      m.box(x,y+.25,-run,.58,.49,1.6,elm)
      block(x,-run,.58,1.6,y+.5,y)
    }
  }
}
