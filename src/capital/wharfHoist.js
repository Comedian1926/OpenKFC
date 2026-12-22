import {coverMarket} from './marketRoofs.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {columnBase,corbel} from '../architecture/joinery.js'

const oak=0x573421,wood=0x8d5333,pine=0x3e5752,red=0x8a3f2c,hemp=0xb18958
const both=[-1,1]

// Seven-bay granary. A fixed windlass in the double-height opening
// leaves a free cart lane below. The stair rises away from the river.
export function wharfHoist(m,n,far,block,lot){
  const {x,z,w,d,eave:h,dir}=lot,a=w/2-.2,b=d/2-.2,Y=4.02
  const inner=2.14,edge=-7.62,landing=-3.2,foot=3.4
  coverMarket(m,far,block,lot,{hip:.44,wing:.72,sweep:.32,tint:0x627070,
    vent:{x:0,hw:5.14,hd:1.46,wall:1.15,rise:1.17,hip:.51,wing:.24}})
  n.face(dir>0?0:2,x,z)
  const mass=(...args)=>{m.box(...args);far.box(...args)}
  mass(0,-.095,0,w+.58,.23,d+.58,0x807772,'stone')
  block(0,0,w+.58,d+.58,.02)
  for(const s of both){
    mass(s*a,h/2,0,.18,h,d,0xc0a788,'lime')
    block(s*a,0,.18,d,h)
    mass(0,Y-.1,s*b,w+.37,.31,.34,red)
    mass(0,h-.28,s*b,w+.37,.39,.38,oak)
    mass(0,h-.57,s*b,w+.04,.16,.32,pine)
    for(let j=0;j<8;j++){
      const u=j*3-a,v=s*b
      mass(u,h/2,v,.29,h,.29,oak)
      block(u,v,.31,.31,h)
      columnBase(n,u,.02,v,true)
      m.box(u,h-.41,v,.54,.32,1.56,wood)
      if(s>0){
        m.box(u,h-.31,0,.24,.31,d+1.35,wood)
        corbel(n,u,h-.31,b,true,j===0||j===7)
      }
      for(const k of both)n.beam([u,h-1.31,v],[u+k*.9,h-.49,v],.12,.153,wood)
      if(j===0||j===4)continue
      const mid=u-1.5
      // The front of the upper story alternates lattice shutters and
      // open viewing bays. The stair mouth is the outermost east bay.
      if(s<0||Math.abs(mid)>6){
        mass(mid,6.01,v,2.79,3.76,.15,wood)
        m.box(mid,6.19,v+s*.095,2.37,1.87,.079,0xcba774,'paper')
        for(let i=-4;i<=4;i++)n.box(mid+i*.252,6.19,v+s*.15,.062,1.9,.065,oak)
        for(const y of [5.25,6.34,7.13])n.box(mid,y,v+s*.15,2.39,.064,.065,oak)
        block(mid,v,2.8,.2,h,Y)
      }
      if(s<0||mid!==-9){
        mass(mid,1.69,v,2.78,3.34,.17,wood)
        for(const y of [.42,2.86])m.box(mid,y,v+s*.11,2.81,.15,.11,oak)
        for(let i=-3;i<=3;i++)n.box(mid+i*.36,1.63,v+s*.111,.049,3.19,.06,oak)
        block(mid,v,2.8,.19,3.36)
      }
    }
    for(const v of [landing,2.93]){
      const u=s*inner
      m.box(u,h/2,v,.3,h,.32,red)
      block(u,v,.32,.32,h)
      m.box(0,h-.35,v,2*inner+.76,.49,.32,oak)
      for(const k of both)n.beam([u,6.42,v],[u+k*1.14,7.66,v],.17,.19,wood)
    }
    silkLamp(n,s*1.5,3.83,b+.54,1.24)
  }
  function deck(l,r,back,front){
    const u=(l+r)/2,v=(back+front)/2
    mass(u,Y-.155,v,r-l,.31,front-back,wood)
    block(u,v,r-l,front-back,Y,Y-.31)
    m.box(u,Y-.35,front-.13,r-l,.24,.27,oak)
    const boards=Math.ceil((front-back)/.41)
    for(let i=1;i<boards;i++)n.box(u,Y,v+(front-back)*(i/boards-.5),r-l,.007,.015,oak)
  }
  deck(-a,a,-b,landing)
  deck(edge,-inner,landing,b)
  deck(inner,a,landing,b)
  deck(-a,edge,foot,b)
  function rail(u,v,length,along=false){
    const w=along?.13:length,d=along?length:.13
    mass(u,Y+.97,v,w,.137,d,red)
    block(u,v,w,d,Y+1.04,Y)
    m.box(u,Y+.29,v,w,.16,d,pine)
    const count=Math.ceil(length/.39)
    for(let j=0;j<=count;j++){
      const k=length*(j/count-.5)
      n.box(u+(along?0:k),Y+.5,v+(along?k:0),.075,.98,.075,wood)
    }
  }
  for(const s of both){
    rail(s*inner,(landing+b)/2,b-landing,true)
    rail(s*4.5,b,6)
  }
  rail(0,landing,2*inner)
  rail(edge,(landing+foot)/2,foot-landing,true)
  rail((edge-a)/2,foot,a+edge)
  const stair=(edge-a)/2,step=(foot-landing)/20
  for(let i=0;i<20;i++){
    const v=foot-(i+.5)*step,y=.02+.2*(i+1)
    m.box(stair,y/2,v,a+edge,y,step,wood)
    block(stair,v,a+edge,step,y)
    n.box(stair,y-.034,v+step/2,a+edge,.068,.068,oak)
    if(i%2===0)n.box(edge,y+.42,v,.089,.93,.089,wood)
  }
  m.beam([edge,.98,foot],[edge,Y+.96,landing],.132,.128,red)

  // Wound line, toothed rims and a pair of lifting strops. The lowest
  // point of the hanging load stays above the through traffic envelope.
  mass(0,6.22,0,4.49,.33,.33,oak)
  for(const s of both){
    m.box(s*inner,6.22,0,.33,.33,6.36,red)
    m.box(s*inner,6.5,0,.42,.64,.64,oak)
    const u=s*1.06
    for(let j=0;j<16;j++){
      const angle=j*Math.PI/8
      const p=(r,t)=>[u,6.22+r*Math.cos(t),r*Math.sin(t)]
      m.beam(p(.89,angle),p(.89,angle+Math.PI/8),.136,.134,wood)
      if(j%2===0)m.beam(p(.08,angle),p(.87,angle),.088,.098,pine)
      if(s>0)n.beam([u,6.22+.42*Math.cos(angle),.42*Math.sin(angle)],
        [-u,6.22+.42*Math.cos(angle),.42*Math.sin(angle)],.165,.16,hemp)
    }
    for(const t of both)m.beam([s*.74,6.22,t*.42],[s*.74,3.91,t*.67],.05,.053,hemp)
  }
  m.box(0,3.9,0,1.84,.17,1.42,oak)
  m.box(0,4.34,0,1.71,.72,1.21,hemp)
  block(0,0,1.84,1.42,4.71,3.81)
  block(0,0,2.27,1.94,7.21,5.21)
  for(const s of both){
    for(const y of [.02,Y]){
      const u=s*(s>0?8.34:5.95)
      m.box(u,y+.14,0,2.48,.28,5.55,oak)
      for(let row=0;row<3;row++)for(let j=0;j<4-row%2;j++){
        const v=(j-1.5+row%2*.5)*1.31
        m.box(u,y+.59+row*.61,v,2.27,.6,1.25,row===1?0xa27a4a:0xc29762)
        for(const k of both)n.box(u+k*.56,y+.59+row*.61,v,.064,.63,1.28,oak)
      }
      block(u,0,2.48,5.55,y+2.12,y)
    }
  }
  for(const o of [m,n,far])o.face(0)
}
