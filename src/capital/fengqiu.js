import {gateWing} from './guardRooms.js'
import {meshWriter} from '../architecture/mesh.js'
import {columnBase,corbel,screen} from '../architecture/joinery.js'
import {facing} from './bearing.js'

// 卷三 records opposing guard compounds on the New Fengqiu Gate avenue.
// The pairing is historical. These addresses and the two fittings are inferred.
export function guardPosts(lots){
  for(const lot of lots){
    if(lot.group!=='terrace'||lot.type!==2)continue
    if(lot.side===1&&Math.hypot(lot.x-355.97,lot.z+4210.71)<.1)lot.guard='drum'
    if(lot.side===3&&Math.hypot(lot.x-382.38,lot.z+4211.59)<.1)lot.guard='rack'
    if(lot.guard)delete lot.stoops
  }
}

// [u,v,width,depth,height] in the gate frame. Keep a break in the
// enclosure for the back lane. The eastern plot already has a rear range.
const yards={
  drum:[[4.38,-8.54,.28,10.3,2.1],[-4.38,-6.4,.28,6.07,2.1],
    [-4.38,-12.85,.28,1.68,2.1],[0,-13.55,8.72,.28,2.23],
    [3.57,-7.15,.74,4.15,1.14]],
  rack:[[-4.38,-7.19,.28,7.67,2.32],[4.38,-5.12,.28,3.6,2.17],
    [-3.63,-7.12,.82,4.2,1.86]]
}
export function guardPassage(lot){
  const [c,s]=facing(lot)
  const box=(u,v,w,d,h,min=0)=>({x:lot.x+c*u+s*v,z:lot.z-s*u+c*v,axis:[c,-s],w:w/2,d:d/2,h,min})
  const lower=[]
  for(const sign of [-1,1]){
    gateWing(lot.guard,sign,null,(...args)=>lower.push(box(...args)))
  }
  lower.push(box((lot.guard==='drum'?-1:1)*3,3.79,1.95,.73,2.19))
  for(const part of yards[lot.guard])lower.push(box(...part))
  return {lower,overhead:[box(0,0,9,7,3.48,2.76)]}
}

const dark=0x38231e,oak=0x643523,iron=0x51483a,red=0x89372a
export function guardHouse(materials,kind){
  const m=meshWriter(materials,kind==='drum'?211:284)
  const paint=kind==='drum'?0xbba686:0x938880
  for(const sign of [-1,1]){
    const x=sign*2.98
    gateWing(kind,sign,m)
    for(const z of [-3.3,3.3])for(const u of [1.52,4.32]){
      columnBase(m,u*sign,0,z,false)
      m.box(u*sign,1.8,z,.26,3.46,.29,oak)
      if(z>0)corbel(m,u*sign,3.33,z,false,false)
    }
    if(sign===(kind==='drum'?-1:1))screen(m,x,1.86,3.44,2.12,1.28,5,false)
    m.box(sign*1.46,1.38,2.27,.18,2.72,2.4,red)
    for(const y of [.24,1.34,2.51]){
      m.box(sign*1.35,y,2.27,.07,.126,2.43,iron)
      for(let j=0;j<6;j++)m.box(sign*1.3,y,1.27+j*.4,.07,.079,.078,0xa78046)
    }
    m.box(sign*1.47,1.49,-.52,.21,2.98,.27,dark)
    // Cloth standards fixed to the outermost posts leave the road clear.
    const pole=sign*4.28
    m.box(pole,3,4.11,.087,6,.094,oak)
    m.box(pole-sign*.5,5.72,4.11,1.23,.082,.088,iron)
    for(let j=0;j<8;j++){
      const u=pole-sign*(.1+j*.118)
      const h=1.93-.28*Math.abs(j-3.5)/3.5
      m.box(u,5.7-h/2,4.11+.05*Math.sin(j*1.8),.121,h,.082,
        j===0||j===7?0x4e3426:kind==='drum'?0x913b28:0x385457,'loom')
    }
  }
  m.box(0,3.11,0,3.08,.64,6.76,dark)
  for(const z of [-3.41,3.41])m.box(0,3.06,z,9,.44,.23,oak)
  for(const z of [-2.86,-1.43,0,1.43,2.86])m.box(0,2.86,z,3.23,.18,.24,red)
  m.box(0,.028,0,2.8,.056,7.28,0x978976,'stone')
  if(kind==='drum'){
    for(const x of [-3.57,-2.43])m.box(x,.68,3.82,.105,1.36,.13,oak)
    m.box(-3,.67,3.82,1.43,.15,.25,dark)
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12
      const point=(t,r,z)=>[-3+r*Math.cos(t),1.32+r*Math.sin(t),z]
      m.quad('wood',red,point(a,.57,3.52),point(b,.57,3.52),point(b,.57,4.09),point(a,.57,4.09))
      const uv=t=>[.5+.47*Math.cos(t),.5+.47*Math.sin(t)]
      m.quad('paper',0xd0b07c,point(a,.57,4.09),point(b,.57,4.09),point(b,0,4.09),point(a,0,4.09),
        [...uv(a),...uv(b),.5,.5,.5,.5])
      m.box(...point(a,.51,4.11),.04,.04,.045,iron)
    }
  }else{
    for(const x of [2.19,3.81])m.box(x,.78,3.8,.12,1.56,.17,dark)
    for(const y of [.19,1.32])m.box(3,y,3.78,1.97,.132,.23,oak)
    for(let j=-3;j<=3;j++){
      const x=3+.228*j
      m.box(x,1.21,3.92,.052,2.17,.053,oak)
      m.lathe(x,2.27,3.92,[[.042,0],[.079,.14],[0,.51]],0x958b76,'wood',6)
      m.box(x,2.15,3.92,.103,.2,.082,red,'loom')
    }
  }
  for(const [x,z,w,d,h] of yards[kind].slice(0,-1)){
    m.box(x,h/2-.14,z,w,h+.28,d,paint,'lime')
    m.box(x,.17,z,w+.07,.61,d+.07,0x827969,'stone')
    m.box(x,h,z,w+.2,.16,d+.2,0x504d48,'stone')
    m.box(x,h+.127,z,w+.04,.096,d+.04,0x6a6561,'stone')
    for(const side of [-1,1])m.box(x+side*(w-.3)/2,h/2,z+side*(d-.3)/2,.36,h,.36,oak)
  }
  if(kind==='drum'){
    // Two hitching posts, a weathered rail and a stone trough.
    for(const z of [-5.4,-8.88]){
      m.box(3.73,.58,z,.19,1.35,.19,oak)
      m.lathe(3.73,1.23,z,[[.14,0],[.16,.12],[.08,.21],[0,.26]],dark,'wood',8)
      for(let j=0;j<4;j++)m.box(3.73,.79+.054*j,z,.24,.046,.245,0xb69a6c)
    }
    m.box(3.66,1.09,-7.14,.15,.17,3.99,oak)
    m.box(3.49,.16,-7.18,.65,.47,2.67,0x746e60,'stone')
    m.box(3.49,.41,-7.18,.58,.038,2.6,0x485a51,'glaze')
    for(const s of [-1,1]){
      m.box(3.49+s*.302,.46,-7.18,.08,.21,2.67,0x918b7a,'stone')
      m.box(3.49,.46,-7.18+s*1.31,.65,.21,.09,0x918b7a,'stone')
    }
  }else{
    for(const z of [-5.38,-8.87])m.box(-3.76,.97,z,.15,2.14,.15,oak)
    for(const h of [.35,1.72])m.box(-3.75,h,-7.1,.16,.13,3.91,dark)
    for(let i=0;i<5;i++){
      const z=-5.65-i*.72
      for(let j=-2;j<=2;j++)
        m.box(-3.51+.021*j*j,.94,z+.119*j,.089,1.21-.105*Math.abs(j),.126,i%2?oak:red)
      for(const h of [.68,1.16])m.box(-3.456,h,z,.15,.06,.6,iron)
    }
  }
  return m.finish('新封丘门大街·'+kind)
}
