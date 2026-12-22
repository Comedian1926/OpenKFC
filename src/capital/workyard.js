import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

// These sit on private plot lines. The open end of the yard faces the
// side passage. The frames and their shadow-casting versions share profiles.
export function divider(art,type,fine){
  const m=meshWriter(art),r=rng(type*2111)
  const oak=0x69432d,bark=0x50301e,flax=0xa38a52,rock=0x70695a
  if(type===24){
    if(!fine){
      m.box(0,.48,0,3.18,1.13,.154,0x795a37)
      return m.finish('后巷·编篱')
    }
    for(let i=-3;i<=3;i++){
      const x=.509*i,h=1.12+.12*r()
      m.beam([x,-.102,0],[x+.018*(r()-.5),h,0],.084,.088,oak)
      for(const y of [.265,.91])m.box(x,y,.01,.109,.044,.148,flax)
    }
    // Alternate in front of and behind each vertical stave.
    for(let j=0;j<11;j++){
      const y=.115+.086*j,t=j%2?1:-1
      for(let i=-3;i<3;i++){
        const z=i%2?.072*t:-.072*t
        const a=i*.509,b=a+.509,d=.016*Math.sin(i*1.37+j)
        m.beam([a-.018,y+d,z],[b+.018,y+.016*Math.sin((i+1)*1.37+j),-z],
          .026,.057,j%3?0x927042:0x846336)
      }
    }
    return m.finish('后巷·编篱')
  }
  if(type===25){
    m.box(0,.793,0,3.57,1.835,.325,0xbdaa86,'lime')
    m.box(0,.13,0,3.6,.52,.39,rock,'stone')
    for(const sign of [-1,1]){
      m.face(sign>0?0:2)
      m.quad('tiles',0x716e61,[-1.8,1.69,.22],[1.8,1.69,.22],[1.8,1.914,0],[-1.8,1.914,0],[0,0,2,.32])
      if(fine){
        m.box(0,1.655,.18,3.6,.065,.083,bark)
        m.box(1.65,.98,0,.262,1.76,.415,0x918677,'stone')
        for(let i=-5;i<=5;i++){
          const x=i*.293
          m.box(x,.336+.024*r(),.183,.279,.123+.044*r(),.041,0x867a5d,'stone')
        }
      }
    }
    m.box(0,1.906,0,3.6,.092,.12,0x64645b,'stone')
    return m.finish('后巷·粉墙')
  }
  // A covered wood store with an open front. End stiles support the
  // purlins. Split poles are stacked crosswise under the pitched boards.
  m.box(0,.97,-.627,4,2.2,.124,oak)
  for(const s of [-1,1]){
    m.box(s*1.916,.95,.56,.147,2.19,.146,bark)
    m.box(s*1.916,1,-.577,.15,2.43,.15,bark)
  }
  m.box(0,1.99,.57,4.11,.132,.15,oak)
  m.box(0,2.23,-.57,4.11,.149,.15,oak)
  m.quad('tiles',0x69685c,[-2.075,2.092,.72],[2.075,2.092,.72],[2.075,2.38,-.72],[-2.075,2.38,-.72],[0,0,2.6,1.2])
  m.box(0,.097,0,4.05,.357,1.37,rock,'stone')
  if(fine){
    for(let j=0;j<10;j++){
      const x=-2.008+.446*j
      m.beam([x,2.043,.705],[x,2.33,-.72],.072,.095,oak)
    }
    for(const s of [-1,1]){
      m.beam([s*1.907,1.54,.572],[s*1.47,1.961,.572],.105,.094,oak)
      m.box(s*1.893,.46,.53,.184,.36,.2,rock,'stone')
    }
    for(let j=0;j<6;j++)for(let k=0;k<15;k++){
      if(j>=3&&k>9||j>=5&&k>6)continue
      const x=-1.58+.21*k+.071*(j%2),y=.36+j*.173
      const end=.41+r()*.23
      m.box(x,y,(end-.49)/2,.19,.16,end+.49,j%2?oak:bark)
      m.box(x,y,end,.174,.144,.018,r()<.45?0xb88651:0x9e703c)
    }
  }else{
    m.box(-.04,.52,0,3.35,.51,.97,0x96673b)
    m.box(-.58,.94,0,2.11,.42,.94,0x835436)
  }
  return m.finish('后巷·柴棚')
}
