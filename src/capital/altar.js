import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {hanging} from '../architecture/shops.js'
import {corbel} from '../architecture/joinery.js'

const stone=0xb4ab99,ash=0x7a766c,red=0x84382a,blue=0x335258
const ink=0x4b3023,gold=0xbc9250,patina=0x4c6859,sides=[-1,1]

// A square opening in the inner ring frames the sky. The raised altar
// remains accessible on all four axes. The roof collar also cuts rain cover.
export function altar(m,n,block,{w,d}){
  const a=w/2,b=d/2,y=1.08,h=7.36,rise=3.13
  const form={hw:a+1.16,hd:b+1.16,collar:[3.15,2.56],wing:1.19,tint:0x767d81,eave:h,rise,bell:true}
  const [u,v]=form.collar
  m.box(0,.382,0,w+.67,1.396,d+.67,ash,'stone')
  m.box(0,y-.123,0,w+.86,.246,d+.86,stone,'stone')
  block(0,0,w+.86,d+.86,y)
  function post(x,z,top){
    m.lathe(x,y,z,[[.44,0],[.44,.138],[.32,.31],[.29,.34],[0,.34]],stone,'stone',12)
    m.lathe(x,y+.3,z,[[.265,0],[.24,.46],[.217,top-y-.39]],red,'wood',12)
    block(x,z,.55,.55,top,y)
    corbel(n,x,top-.41,z,true,false)
  }
  for(const s of sides)for(const t of sides){
    post(s*a,t*b,h-.2)
    post(s*u,t*v,h+rise-.3)
    m.beam([s*a,h-.36,t*b],[s*u,h+rise-.45,t*v],.34,.33,ink)
    for(const x of [2.14,5.47])post(s*x,t*b,h-.2)
    post(s*a,t*1.99,h-.2)
    const x=s*5.61,z=t*2.41
    m.lathe(x,y,z,[[.63,0],[.63,.32],[.34,.44],[.19,.78],[.18,1.79],[.52,1.91],[.62,2.28],[.48,2.3],[0,2.22]],patina,'gilt',16)
    block(x,z,1.16,1.16,y+2.3,y)
    n.lathe(x,y+2.24,z,[[.42,0],[.24,.31],[.06,.56],[0,.79]],gold,'lantern',10)
  }
  for(let i=0;i<4;i++){
    const turn=i%2,c=[1,0,-1,0][i],s=[0,1,0,-1][i]
    const l=turn?b:a,r=turn?a:b,inner=turn?v:u,well=turn?u:v
    m.face(i);n.face(i)
    function hit(x,z,w,d,top,bottom=0){
      block(c*x+s*z,c*z-s*x,turn?d:w,turn?w:d,top,bottom)
    }
    for(let j=0;j<6;j++){
      const z=r+.43+(5.5-j)*.36,top=(j+1)*.18
      m.box(0,top/2-.11,z,3.32,top+.22,.36,j%2?0xa89e8e:stone,'stone')
      hit(0,z,3.32,.36,top)
    }
    m.box(0,h-.52,r,2*l+.66,.61,.44,blue)
    m.box(0,h+rise-.48,well,2*inner+.44,.61,.44,red)
    m.box(0,h+rise+.06,well,2*inner+.65,.19,.44,ash,'stone')
    n.panel('beamPaint',0,h-.48,r+.225,2*l,.44,0xedd0a8,[0,0,turn?3:5,1])
    for(const side of sides){
      const x=side*(l+1.95)*.5,len=l-1.95
      for(const z of [0,.53])m.box(x,y+.51+z,r,len,.133,.17,red)
      hit(x,r,len,.19,y+1.13,y)
      for(let k=0;k<Math.ceil(len/.41);k++)
        n.box(side*(1.95+len*k/Math.ceil(len/.41)),y+.54,r,.071,1.02,.085,red)
      const p=side*(turn?3.58:4.04)
      hanging(n,p,h-.87,r-.13,.92,3.32,turn?0:1,.084,true)
      silkLamp(n,side*1.64,h-.61,r+.53,1.47)
      n.beam([side*1.84,y+1.31,r+.43],[side*1.84,.37,r+2.61],.24,.26,stone,'stone')
      hit(side*1.84,r+1.54,.24,2.16,y+.69)
      m.box(side*inner,h+rise+.27,well,.46,.72,.45,ink)
      n.lathe(side*inner,h+rise+.59,well,[[.28,0],[.23,.28],[.11,.46],[0,.76]],gold,'gilt',9)
    }
  }
  m.face(0);n.face(0)
  // Concentric bronze courses and radial stone joints face the open sky.
  for(let i=0;i<32;i++){
    const p=i*Math.PI/16,q=(i+1)*Math.PI/16
    const at=(r,t)=>[Math.cos(t)*r,y+.014,Math.sin(t)*r]
    for(const r of [1.28,2.39])m.beam(at(r,p),at(r,q),.074,.022,gold,'gilt')
    n.beam(at(1.28,p),at(2.39,p),.027,.017,ash,'stone')
  }
  tiledRoof(m,form.hw*2,form.hd*2,rise,'jade',h,0,[u*2,v*2],false,0,0,false,0,form)
  block(0,0,form.hw*2,form.hd*2,h+rise,h-.69,form)
}
