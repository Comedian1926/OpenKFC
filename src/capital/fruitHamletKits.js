import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {mill,rack,cart,hall,stock} from './fruitHamletGoods.js'

const sides=[-1,1],oak=0x503225,elm=0x8c5833,stone=0x938779,lime=0xcfb791,reed=0xb79762
const goods={mill,rack,cart,hall,store:stock}

function gallery(m,n,block,{deck:[base,floor],w,d}){
  const a=w/2,b=d/2
  function panel(left,right,back,front){
    const x=(left+right)/2,z=(front+back)/2
    m.box(x,floor-.12,z,right-left,.24,front-back,elm)
    block(x,z,right-left,front-back,floor,floor-.24)
  }
  panel(-a,a,-1.26,b+.36)
  panel(-a,-4.48,-b,-1.26)
  panel(.96,a,-b,-1.26)
  for(let i=0;i<17;i++){
    const x=-4.48+(i+.5)*.32,h=base+.2*(i+1)
    m.box(x,(base+h)/2,-2.5,.32,h-base,2.24,elm)
    n.box(x,h-.037,-2.5,.348,.074,2.27,oak)
    block(x,-2.5,.32,2.24,h,base)
    if(!(i%2))m.box(x,h+.39,-1.4,.09,.87,.09,oak)
  }
  m.beam([-4.48,base+.93,-1.4],[.96,floor+.93,-1.4],.125,.13,elm)
  for(const [x,z,len] of [[-1.76,-1.26,5.44],[0,b+.24,w]]){
    for(const h of [.18,.92])m.box(x,floor+h,z,len,.13,.139,oak)
    const k=Math.ceil(len/.39)
    for(let i=0;i<=k;i++)n.box(x+len*(i/k-.5),floor+.51,z,.066,.84,.07,elm)
    block(x,z,len,.16,floor+1,floor)
  }
  m.box(0,floor-.22,b+.28,w+.42,.39,.31,oak)
  for(const s of sides){
    m.box(s*4.18,floor+1.42,1.69,5.16,2.85,.14,reed,'reed')
    m.box(s*4.18,floor+2.94,1.69,5.24,.19,.22,oak)
    block(s*4.18,1.69,5.16,.14,floor+2.85,floor)
    for(const x of [1.61,4.2,6.72])m.box(s*x,floor+1.48,1.69,.16,3,.19,elm)
    for(const y of [.28,2.61])n.box(s*4.18,floor+y,1.81,5.28,.126,.11,oak)
    silkLamp(n,s*2.1,floor-.34,b+.57,.83)
  }
}

// A low, flat lattice over a raised path. The matting breaks at alternating
// rafters. Vines run the length of both rails and cascade past the benches.
function shade(m,n,f,block,{w,d,h}){
  for(const s of sides){
    const x=s*w/2
    for(const z of [-5,0,5]){
      m.box(x,h/2,z,.18,h,.18,elm)
      f.box(x,h/2,z,.21,h,.21,elm)
      block(x,z,.24,.24,h)
      for(const t of sides)if(Math.abs(z+t)<5)n.beam([x,2.32,z],[x,3.02,z+t*.84],.107,.128,oak)
    }
    m.box(x,3.01,0,.19,.21,d+.39,oak)
    m.box(x*.87,.6,0,.57,.127,6.1,elm)
    for(const z of [-2.77,0,2.77])m.box(x*.87,.37,z,.42,.41,.16,oak)
    block(x*.87,0,.57,6.1,.67,.16)
    for(let i=0;i<26;i++){
      const z=-5+i*.384,u=x+.16*Math.cos(i),v=2.82+.29*Math.sin(i*.7)
      n.beam([u,v,z],[x+.16*Math.cos(i+1),2.82+.29*Math.sin((i+1)*.7),z+.384],.044,.046,elm)
      for(let j=0;j<3;j++){
        const a=i*2.4+j*2.11,p=[u,v,z],q=[u+.48*Math.cos(a),v-.28-.19*Math.cos(a*2),z+.48*Math.sin(a)]
        const leaf=t=>[(p[0]+q[0])/2+t*.18*Math.sin(a),v-.13,(p[2]+q[2])/2-t*.18*Math.cos(a)]
        const tint=[0x607035,0x899046,0x597045][(i+j)%3]
        n.quad('wood',tint,p,leaf(-1),q,leaf(1))
        n.quad('wood',tint,p,leaf(1),q,leaf(-1))
      }
    }
  }
  for(let i=-7;i<=7;i++){
    m.box(0,3.15,i*.7,w+.88,.142,.138,elm)
    if(i%3!==0)m.box(0,3.258,i*.7,w+.62,.064,.69,i%2?0x8c834e:0x897447,'reed')
  }
  for(let i=-4;i<=4;i++)n.box(i*.58,3.24,0,.071,.069,d+.44,oak)
  f.box(0,3.17,0,w+.83,.23,d+.4,0x837e47)
  block(0,0,w+.88,d+.5,h,2.9,{hw:w/2+.44,hd:d/2+.25,eave:h,hip:0,rise:0,wing:0,cap:0})
}

export function fruitHamletKit(art,lot){
  const {use,name,w,d,h,half,rise,hip,tint,through}=lot
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(...row)=>contacts.push(row)
  const finish=()=>({body:m.finish(name),detail:n.finish(name+'·细作'),shell:f.finish(name+'·远'),contacts})
  m.box(0,-.065,0,w+.48,.45,d+.48,stone,'stone')
  block(0,0,w+.48,d+.48,.16,-.29)
  if(use==='shade'){
    shade(m,n,f,block,lot)
    return finish()
  }
  const a=w/2,b=d/2,store=use==='store',home=use==='hall'
  function wall(x,z,width,depth,top){
    m.box(x,(top+.16)/2,z,width,top-.16,depth,lime,'lime')
    m.box(x,.426,z,width+.024,.53,depth+.024,stone,'stone')
    block(x,z,width,depth,top,.16)
    f.box(x,top/2,z,width,top,depth,lime)
  }
  for(const s of sides){
    for(const out of [m,f]){
      out.box(0,h-.264,s*b,w+.65,.31,.29,oak)
      out.box(s*a,h-.264,0,.26,.33,d+.81,oak)
      for(const x of [-a,-half,half,a])out.box(x,h/2,s*b,.25,h,.25,elm)
    }
    for(const x of [-a,-half,half,a]){
      m.box(x,.36,s*b,.367,.413,.367,stone,'stone')
      block(x,s*b,.36,.36,h)
      n.box(x,h-.473,s*b,.52,.137,.54,oak)
      n.box(x,h-.24,s*b,.37,.166,.88,elm)
      n.beam([x,h-.94,s*b],[x-Math.sign(x)*.62,h-.325,s*b],.13,.16,elm)
    }
    m.box(s*half,h-.26,0,.246,.28,d+.79,oak)
    // King posts bear the ridge. Tie both sloped braces to the same bay.
    m.box(s*half,h+rise/2-.24,0,.179,rise,.18,oak)
    for(const t of sides)n.beam([s*half,h-.21,t*b],[s*half,h+rise-.32,0],.144,.16,elm)
    if(home||store)wall(s*a,0,.191,d,h-.21)
    if(home||store)for(const t of home?sides:[1]){
      const x=s*(half+a)/2,z=t*b,len=a-half
      wall(x,z,len,.17,1.08)
      const top=home?h-.49:3.29
      m.box(x,(top+1.06)/2,z,len,top-1.06,.102,home?0xead6a6:reed,home?'paper':'reed')
      block(x,z,len,.17,top,1.08)
      for(const y of [1.11,top])m.box(x,y,z,len,.174,.261,oak)
      if(home)screen(n,x,(top+1.1)/2,z+t*.112,len-.11,top-1.1,9,1)
      else for(let j=-4;j<=4;j++)n.box(x+j*.5,2.19,z+.077,.084,2.1,.09,elm)
      f.box(x,(top+1.08)/2,z,len,top-1.08,.19,lime)
    }
    if(use==='mill'){
      wall(s*a,0,.18,d,1.07)
      block(s*a,0,.18,d,h-.23,1.07)
      m.box(s*a,1.07,0,.21,.16,d,elm)
      for(let j=-6;j<=6;j++)n.box(s*a,2.6,j*.506,.084,3.12,.092,oak)
    }
    if(use==='cart'){
      m.box(s*a,h/2,0,.23,h,.23,elm)
      block(s*a,0,.23,.23,h)
      for(const t of sides){
        m.beam([s*a,1.45,0],[s*a,h-.31,t*b],.19,.2,oak)
        block(s*a,t*b*.29,.19,b*.58,h-.31,1.36)
      }
      m.box(s*(half+a)/2,h-.72,-b,a-half,.87,.11,reed,'reed')
    }
  }
  if(!through){
    const top=use==='rack'?1.19:h-.22
    wall(0,-b,w,.175,top)
    if(use==='rack'){
      for(let i=-5;i<=5;i++)m.box(i,2.17,-b,.095,2.08,.115,elm)
      block(0,-b,w,.14,h-.23,top)
      for(const s of sides){
        m.box(s*a,.41,0,.169,.52,.179,oak)
        m.beam([s*a,.52,0],[s*a,h-.22,-b],.14,.157,oak)
        block(s*a,-b/2,.18,b+.16,h-.22,.16)
      }
    }
  }
  if(store)gallery(m,n,block,lot)
  if(home)for(const s of sides)silkLamp(n,s*half,h-.46,b+.36,.81)
  goods[use](m,n,block)
  const hw=a+.87,hd=b+.89,r=hw-hip*hd
  const roof={hw,hd,eave:h,rise,hip,tint,wing:use==='rack'?.12:.32}
  tiledRoof(m,2*hw,2*hd,rise,'house',h,0,null,false,0,0,false,0,roof)
  m.box(0,h+rise-.27,0,2*r,.21,.26,oak)
  block(0,0,2*hw,2*hd,h+rise,h-.46,roof)
  for(const s of sides){
    const tip=[s*r,h+rise,0],corner=[s*hw,h,s*hd]
    f.quad('tiles',tint,[-s*hw,h,s*hd],corner,tip,[-s*r,h+rise,0])
    f.quad('tiles',tint,corner,[s*hw,h,-s*hd],tip,tip)
  }
  return finish()
}
