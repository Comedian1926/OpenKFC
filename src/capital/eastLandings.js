import {quayEnabled,quayLanding,quayPile} from '../gpu/quayFinish.js'
import {finishBankSteps} from './bankFinish.js'
import {meshWriter} from '../architecture/mesh.js'
import {eastLandingSites} from './eastLandingPlan.js'

const sides=[-1,1],tar=0x422d24,oak=0x784d34,elm=0xad794b,hemp=0xc29962
const red=0x963e27,blue=0x3f6269,wet=0x5d605a
const boards=[0x95613e,0x85553a,0x916140,0x9f704b,0x986941]

function cord(m,a,b,dip=0,r=.045){
  let p=a
  const count=dip?6:1
  for(let i=1;i<=count;i++){
    const t=i/count,q=a.map((v,k)=>v+(b[k]-v)*t-(k===1?4*t*(1-t)*dip:0))
    m.beam(p,q,r,r,hemp)
    p=q
  }
}

function quay({m,n,far,block},start,end){
  const length=end-start,x=(end+start)/2
  block(x,-.09,length,.82,.045,-1.6)
  far.box(x,-.63,-.09,length,1.35,.82,0x948877)
  m.box(x,-.88,-.03,length,1.33,.56,wet,'stone')
  const count=Math.ceil(length/1.34),step=length/count
  for(let i=0;i<count;i++){
    const u=start+(i+.5)*step
    m.box(u,-.09,-.09,step-.012,.27,.82,i%3?0xaa9e89:0x91897d,'stone')
    for(let j=0;j<3;j++){
      const shift=j%2?.5:0
      const slab=(a,w)=>n.box(a,-.386-.33*j,.238,w-.014,.317,.097,
        j===2?wet:(i+j)%3?0x80776a:0x70695f,'stone')
      if(i===0&&shift)slab(start+step/4,step/2)
      if(i===count-1&&shift)slab(end-step/4,step/2)
      else slab(u+shift*step,step)
    }
  }
}

function pile({m,n,far,block},x,z,top){
  block(x,z,.31,.31,top,-1.68)
  far.box(x,(top-1.6)/2,z,.28,top+1.6,.28,tar)
  const start=quayEnabled&&m.indexCount('wood')
  m.lathe(x,0,z,[[.17,-1.68],[.16,-.86],[.143,top-.04],[.12,top],[0,top]],tar,'wood',9)
  if(quayEnabled)quayPile(m,start)
  if(top<0)return
  for(let i=0;i<3;i++)n.lathe(x,top-.25+i*.054,z,[[.15,0],[.17,.021],[.159,.05]],hemp,'wood',9)
}

function deck({m,n,far,block},{s:x,t:z,w,d,h},bays){
  block(x,z,w,d,h,h-.4)
  far.box(x,h-.18,z,w,.36,d,oak)
  const count=2*Math.ceil(w/.588)+1,step=w/count
  for(let i=0;i<count;i++){
    const a=x-w/2+(i+.5)*step
    m.box(a,h-.071,z,step-.009,.142,d,boards[i%5])
    if(i%2===0)for(const side of sides)n.box(a,h+.003,z+side*(d/2-.21),.039,.008,.038,tar)
  }
  for(const side of sides)m.box(x,h-.252,z+side*(d/2-.21),w,.23,.24,tar)
  for(let i=0;i<=bays;i++){
    const a=x+(w-.46)*(i/bays-.5)
    m.box(a,h-.428,z,.21,.16,d,oak)
    for(const side of sides){
      const b=z+side*(d/2-.21)
      if(b<.25)continue
      m.box(a,-1.04,b,.24,1.46+h,.24,tar)
      if(i<bays)n.beam([a,-1.02,b],[a+.74,h-.34,b],.115,.14,oak)
    }
  }
}

function gangway({m,n,far,block},pad){
  const {s,t,w,d,h}=pad,slope=-.2
  const level=z=>h+(z-t)*slope,a=t-d/2,b=t+d/2
  block(s,t,d,w,h,h-.5,slope)
  function plank(out,x,width,offset,thickness,tint){
    out.beam([x,level(a)+offset,a],[x,level(b)+offset,b],width,thickness,tint,'wood',true)
  }
  plank(far,0,w,-.09,.18,elm)
  for(let j=-4;j<=4;j++)plank(m,j*w/9,w/9-.009,-.061,.12,boards[(j+4)%5])
  for(let i=0;i<8;i++){
    const z=a+(i+.5)*d/8
    n.box(0,level(z)+.011,z,w-.17,.032,.062,oak)
  }
  for(const side of sides){
    const x=side*(w/2-.08)
    plank(m,x,.16,-.19,.16,tar)
    plank(m,x,.128,.865,.113,elm)
    plank(far,x,.128,.865,.113,elm)
    block(x,t,d,.15,h+.93,h-.42,slope)
    for(const z of [a,b]){
      for(const out of [m,far])out.box(x,level(z)+.39,z,.154,1.17,.154,oak)
      n.box(x,level(z)+.94,z,.18,.089,.18,red)
    }
    cord(n,[x,level(a)+.49,a],[x,level(b)+.49,b],.085)
  }
}

// A stayed derrick works across the height change. Its sling hangs above
// the low stage, leaving the middle of the ramp clear for a laden cart.
function derrick({m,n,far,block}){
  const x=-3.14,z=1.35
  for(const out of [m,far]){
    out.box(x,3.21,z,.32,6.32,.34,tar)
    out.beam([x,.83,z],[x,4.61,6.65],.24,.29,elm,'wood',true)
    out.beam([x,6.11,z],[x,4.56,6.57],.077,.077,hemp)
    out.box(x,4.54,6.52,.46,.44,.39,tar)
    out.box(x,2.94,6.5,.055,3.15,.055,hemp)
    for(const side of sides){
      out.beam([x+side*1.17,.15,.23],[x,3.61,z],.163,.18,oak)
      out.beam([x+side*1.17,.15,.23],[x,6.1,z],.059,.059,hemp)
    }
  }
  block(x,.82,2.52,1.43,6.37,.12)
  block(x,3.22,.49,1.45,6.17,1.4)
  block(x,5.29,.49,2.69,6.17,2.41)
  // Twin cheeks at the head, a short windlass and contrasting bindings.
  for(const side of sides){
    m.box(x+side*.19,4.45,6.52,.08,.61,.31,oak)
    m.box(x+side*.436,.69,1.92,.14,1.17,.2,red)
    n.beam([x+side*.39,1.06,1.92],[x+side*.39,1.06,1.92+.51],.093,.082,elm)
    cord(m,[x+side*.15,4.37,6.48],[x+side*.15,1.47,6.48])
    cord(m,[x,1.47,6.48],[x+side*.62,.67,6.48])
  }
  m.box(x,1.04,1.92,1.28,.24,.23,oak)
  block(x,2.11,1.3,.68,1.29,.12)
  cord(m,[x+.23,1.04,1.92],[x+.23,4.57,6.52],.11,.054)
  for(const y of [1.29,3.64,5.91])for(let j=0;j<3;j++)n.box(x,y+.064*j,z,.36,.052,.38,hemp)
  for(let i=-4;i<=4;i++)n.box(x+i*.059,1.04,1.92,.052,.29,.28,hemp)
  m.box(x,6.27,z,.391,.185,.402,red)
  // Open slatted lifting cradle. Leave daylight below the suspended floor.
  for(const out of [m,far]){
    out.box(x,.12,6.48,1.32,.134,1.05,tar)
    for(const s of sides){
      out.box(x,.68,6.48+s*.47,1.39,.11,.107,elm)
      out.box(x+s*.61,.68,6.48,.103,.115,1.04,oak)
      for(const t of sides)out.box(x+s*.603,.41,6.48+t*.46,.086,.56,.08,oak)
    }
  }
  for(const s of sides)for(let i=-4;i<=4;i++)n.box(x+.129*i,.407,6.48+s*.47,.073,.47,.052,elm)
  block(x,6.48,1.39,1.07,1.49,.05)
}

function cargo({m,n,far,block}){
  // A stack of cross-bound matting bales on dunnage at the upstream end.
  const x=5.93
  for(const a of [-1.64,0,1.64])m.box(x+a,.194,1.05,.23,.15,2.42,tar)
  m.box(x,.33,1.05,4.59,.13,2.35,oak)
  for(let j=0;j<3;j++){
    const count=4-j
    far.box(x,.65+j*.54,1.05,count*1.09,.54,2.19,hemp)
    for(let i=0;i<count;i++){
      const u=x+1.09*(i-(count-1)/2),y=.66+.54*j
      for(const v of [.49,1.61]){
        m.box(u,y,v,1.065,.532,1.09,(i+j)%3?0xbc9157:0xd3ae76,'reed')
        for(const s of sides)n.box(u+s*.315,y,v,.043,.547,1.11,oak)
        n.box(u,y+.01,v,1.074,.058,1.102,0x876440)
      }
    }
  }
  block(x,1.05,4.59,2.42,2.01,.12)
  // Lidded wicker hampers, ready to be put in the sling.
  for(const [u,v,y] of [[-7.82,.39,.12],[-6.59,.49,.12],[-7.24,1.61,.12],[-6.02,1.65,.12],[-6.59,.49,1.06],[2.95,6.1,-.4]]){
    m.lathe(u,y,v,[[.41,0],[.536,.73],[.56,.82],[.495,.91],[0,.94]],0xb88851,'reed',12)
    far.box(u,y+.47,v,.96,.94,.98,hemp)
    for(const [h,r] of [[.17,.45],[.69,.547],[.819,.58]])
      n.lathe(u,y+h,v,[[r,0],[r,.046]],oak,'wood',12)
    n.box(u,y+.95,v,.917,.041,.052,tar)
    block(u,v,1.09,1.09,y+.97,y)
  }
}

function loading(ctx,[upper,ramp,stage,stair]){
  const {m,n,far,block}=ctx
  quay(ctx,-15.5,-9)
  quay(ctx,9,25)
  deck(ctx,upper,6)
  deck(ctx,stage,3)
  gangway(ctx,ramp)
  derrick(ctx)
  cargo(ctx)
  for(const x of [-8.72,-5.2,2.45,8.72])pile(ctx,x,2.49,.88)
  for(const x of [-3.98,-1.95,1.95,3.98])pile(ctx,x,7.46,.25)
  for(const [a,b] of [[-8.72,-5.2],[2.45,8.72]]){
    cord(m,[a,.71,2.49],[b,.71,2.49],.33,.064)
    block((a+b)/2,2.49,b-a,.09,.74,.12)
  }
  // The last two treads disappear under the waterline. The top tread butts against the coping.
  const {s,t,w,d}=stair
  for(let i=0;i<8;i++){
    const y=.045-.164*(i+1),z=t-d/2+(i+.5)*d/8
    m.box(s,(y-1.65)/2,z,w,y+1.65,d/8-.007,i>4?wet:0x897f6e,'stone')
    n.box(s,y-.041,z+.177,w+.013,.082,.074,i>4?0x706f61:0xab9c85,'stone')
    block(s,z,w,d/8,y,-1.65)
  }
  far.beam([s,-.1,.32],[s,-1.41,3.52],w,.25,wet,'wood',true)
  for(const side of sides){
    const x=s+side*1.54
    pile(ctx,x,.66,.95)
    pile(ctx,x,2.98,.08)
    m.beam([x,.84,.66],[x,-.03,2.98],.12,.12,elm)
    block(x,1.82,2.32,.13,.47,-1.54,-.87/2.32)
  }
}

function waiting(ctx,[seat,tongue]){
  const {m,n,far,block}=ctx
  quay(ctx,-12,-4.8)
  quay(ctx,4.8,11)
  deck(ctx,seat,4)
  deck(ctx,tongue,1)
  // Board on the upstream tongue. Leave the side towards the tongue
  // open to reach the benches behind the low waterside rail.
  for(const x of [-3.81,-1.19]){
    pile(ctx,x,4.92,.89)
    pile(ctx,x,2.71,1.11)
    m.box(x,.83,3.82,.103,.112,2.19,elm)
    cord(n,[x,.51,2.71],[x,.51,4.92],.13)
    block(x,3.82,.11,2.19,.89,.1)
  }
  for(const x of [.12,3.98]){
    for(const z of [-.24,2.26]){
      for(const out of [m,far])out.box(x,1.63,z,.15,3.1,.16,red)
      block(x,z,.15,.16,3.18,.1)
      m.box(x,.233,z,.224,.28,.226,tar)
      n.box(x,2.94,z,.184,.082,.19,elm)
      m.beam([x,2.36,z],[x,3.12,z<0?.38:1.64],.092,.101,oak)
    }
  }
  for(const y of [.58,.99])m.box(3.98,y,1.01,.09,.095,2.51,oak)
  block(3.98,1.01,.1,2.5,1.04,.1)
  for(const z of [-.24,2.26]){
    m.box(2.05,3.09,z,4.56,.14,.17,tar)
    for(const y of [.4,.89])m.box(2.05,y,z,3.87,.084,.092,oak)
    block(2.05,z,3.87,.1,.94,.1)
    for(let i=0;i<10;i++)n.box(.31+.386*i,.645,z,.044,.47,.051,elm)
  }
  for(const x of [1.08,3.02]){
    for(const z of [.21,.41,.61])m.box(x,.56,z,1.79,.116,.192,elm)
    for(const u of [-.69,.69])m.box(x+u,.313,.41,.145,.42,.49,tar)
    n.box(x,.645,.41,1.57,.057,.537,0xc19656,'reed')
    block(x,.41,1.8,.61,.67,.1)
  }
  far.box(2.05,.33,.41,3.77,.47,.63,oak)
  far.box(2.05,.86,2.26,3.9,.12,.13,oak)
  // Bowed cloth on split bamboo ribs with a narrow ochre hem.
  const rib=(x,t)=>[x,3.04+.629*Math.sin(t*Math.PI),1.01+3.22*(t-.5)]
  for(const out of [m,far]){
    const count=out===far?4:12
    for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count
      out.beam(rib(2.05,a),rib(2.05,b),4.81,.062,i===0||i===count-1?hemp:blue,out===far?'wood':'reed',true)
    }
  }
  for(const x of [-.28,.12,1.085,2.05,3.015,3.98,4.38])for(let i=0;i<12;i++){
    const arc=j=>{const [a,h,b]=rib(x,j/12);return [a,h-.047,b]}
    n.beam(arc(i),arc(i+1),.054,.072,elm)
  }
  block(2.05,1.01,4.81,3.22,3.7,3)
  for(let i=0;i<10;i++){
    const x=-.11+.48*i
    m.box(x,2.949,2.61,.469,.18,.036,blue,'reed')
    n.box(x,2.885,2.635,.47,.023,.021,hemp)
  }
  // Furled blind on the land side and a tied travel bundle on the seat.
  m.box(2.05,2.71,-.256,3.7,.58,.056,0xb58e57,'reed')
  m.box(2.05,2.42,-.256,3.77,.082,.1,oak)
  block(2.05,-.256,3.77,.1,3.06,2.38)
  m.box(3.46,.86,.43,.49,.38,.43,blue,'reed')
  for(const x of [3.34,3.58])n.box(x,.86,.43,.036,.396,.45,hemp)
  block(3.46,.43,.49,.43,1.06,.67)
}

export function eastLandings(scene,art,low,solid){
  const groups=eastLandingSites.map(site=>{
    const {id,name,x,z,yaw,axis,point,parts}=site
    const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
    function block(a,b,w,d,h,min,slope){
      const [x,z]=point(a,b)
      const o={x,z,w:w/2,d:d/2,h,min,axis}
      if(slope){
        o.axis=[-axis[1],axis[0]]
        o.slope=slope
      }
      solid.push(o)
    }
    const build=site.key==='passenger'?waiting:loading
    build({m,n,far,block},parts)
    const main=m.finish(name),detail=n.finish(name+'·近景'),shell=far.finish(name+'·远景')
    for(const o of [main,detail,shell]){
      o.position.set(x,0,z)
      o.rotation.y=yaw
      if(o!==shell){
        finishBankSteps(o,art.stone)
        if(quayEnabled)quayLanding(o,art,o===main?m:n)
      }
      o.userData.site=id
      for(const mesh of o.children){
        mesh.castShadow=o===main
        if(o===detail)mesh.layers.set(1)
      }
    }
    shell.visible=false
    scene.add(main,detail,shell)
    return {main,detail,shell,x,z}
  })
  return (p,zoom=1)=>{
    const scale=Math.min(2,Math.max(.85,zoom))
    for(const {main,detail,shell,x,z} of groups){
      const r=Math.hypot(p.x-x,p.z-z,(p.y??1)-1)
      main.visible=r<(low?94:137)*scale+(main.visible?9:0)
      detail.visible=main.visible&&r<(low?44:68)*scale+(detail.visible?6:0)
      shell.visible=!main.visible&&r<(low?430:620)*scale
    }
  }
}
