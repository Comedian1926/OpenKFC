import {meshWriter} from './mesh.js'

// Cross ridges above the river-facing portico, music gallery and upper hall.
// The rear of each pair of pitches dies into the existing swept hip roof.
export const fanlouGables=[
  {z:10.18,hw:1.18,hd:2.11,eave:4.24,rise:1.04},
  {z:9.12,hw:1.6,hd:2.48,eave:8.72,rise:1.34},
  {z:4.56,hw:2.1,hd:3.42,eave:17.36,rise:2.02}
]

export function riverGables(materials,gables=fanlouGables){
  const m=meshWriter(materials)
  for(const {z,hw,hd,eave,rise} of gables){
    const front=z+hw,back=z-hw
    const high=t=>eave+rise*t*(.53+.47*t)
    for(const side of [-1,1]){
      const point=(t,v)=>[side*hd*(1-t),high(t),v]
      for(let i=0;i<8;i++){
        const a=i/8,b=(i+1)/8
        const l=side>0?back:front,r=side>0?front:back
        m.quad('tiles',0x688c83,point(a,l),point(b,l),point(b,r),point(a,r),
          [a,0,b,hw])
        const p=point(a,front),q=point(b,front)
        m.beam(p,q,.19,.16,0x487369,'tiles',true)
        const foot=([x,y,v])=>[x,y-.135,v-.035]
        m.beam(foot(p),foot(q),.14,.13,0x862e24,'wood',true)
        for(let j=1;j<hw*8;j++){
          const v=front-j*.245
          m.beam(point(a,v),point(b,v),.086,.091,0x72938b,'tiles')
        }
      }
      // Cream infill and diagonal braces behind the projecting verge.
      const fill=(t,lower)=>[side*hd*(1-t),lower?eave-.1:high(t)-.095,front-.22]
      for(let j=0;j<8;j++){
        const l=side>0?(j+1)/8:j/8,r=side>0?j/8:(j+1)/8
        m.quad('stone',0xe5d3b7,fill(l,true),fill(r,true),fill(r,false),fill(l,false))
      }
      m.beam([side*hd*.62,eave,front-.17],[0,high(1)-.19,front-.17],.11,.11,0x913b30)
    }
    // Projecting rafter tails, painted fascia and the stepped bracket seats.
    m.box(0,eave-.125,front-.11,hd*2,.087,.2,0x46786d)
    const bays=Math.floor(hd/.23)
    for(let i=-bays;i<=bays;i++){
      const x=i*(hd-.1)/bays
      m.box(x,eave-.221,front-.2,.125,.12,.57,0x97372b)
      m.box(x,eave-.221,front+.094,.085,.082,.02,0xe2c994)
    }
    for(const x of [-hd*.78,0,hd*.78]){
      for(let j=0;j<3;j++){
        const y=eave-.342-j*.119
        m.box(x,y,front-.32,.77-.22*j,.124,.62-.12*j,j===1?0x34655d:0x9a392c)
        for(const side of [-1,1])
          m.box(x+side*(.31-.11*j),y,front-.003-.06*j,.087,.079,.023,0xdfac66)
      }
    }
    m.box(0,eave,front-.12,hd*2,.18,.22,0x894033)
    m.box(0,eave+rise*.42,front-.13,.125,rise,.14,0x9c4535)
    m.box(0,high(1)+.055,z,.21,.22,hw*2+.25,0x47675e,'tiles')
    m.lathe(0,high(1)+.12,front,[[.145,0],[.092,.18],[0,.31]],0xbe995e,'wood',8)
  }
  return m.finish('樊楼·临水抱厦')
}
