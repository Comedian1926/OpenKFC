import {table} from './shops.js'

// Capacity checks at the receiving end. Original dimensions, not a calibrated Song dou.
export function receivingBench(m,x,y,z){
  const w=2.42,d=1.13,top=y+.756,oak=0xb27a45,dark=0x58331f
  table(m,x,y,z,w,d)
  function measure(cx,cz,r,h,full){
    m.lathe(cx,top,cz,[[r*.79,0],[r,h],[r*.906,h],[r*.713,.032],[0,.032]],oak,'wood',16)
    for(const t of [.12,.82]){
      const a=r*(.798+.21*t)
      m.lathe(cx,top+h*t,cz,[[a,0],[a+.018*r,.085*h]],dark,'wood',16)
    }
    if(!full)return
    m.lathe(cx,top+h-.012,cz,[[r*.907,0],[0,0]],0xe5c889,'stone',16)
    for(let i=0;i<59;i++){
      const a=i*2.39996,b=r*.843*Math.sqrt(i/59)
      m.box(cx+b*Math.cos(a),top+h-.011,cz+b*Math.sin(a),.026,.012,.014,
        i%3?0xffedb4:0xc59951,'detail:wood')
    }
    // The strike rests on both lips after levelling.
    m.box(cx,top+h+.026,cz+.088,2*r+.27,.052,.066,0x83502d)
  }
  measure(x-.47,z,.412,.52,true)
  measure(x+.41,z-.248,.192,.257,false)
  const a=x+.605,b=z+.208
  m.box(a,top+.019,b,.896,.038,.487,oak)
  for(const s of [-1,1]){
    m.box(a+.433*s,top+.066,b,.03,.056,.487,dark)
    m.box(a,top+.066,b+.229*s,.837,.056,.03,dark)
  }
  m.lathe(a-.109,top+.038,b,[[.18,0],[.09,.047],[0,.063]],0xe2bb76,'stone',12)
  for(let i=0;i<3;i++){
    const u=x+.786+i*.112
    m.box(u,top+.009,z-.249,.096,.018,.387,0xe8cea2)
    for(let j=0;j<=i+2;j++)m.box(u,top+.02,z-.36+j*.045,.053,.004,.014,dark)
  }
}
