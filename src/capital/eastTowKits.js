import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {eastTowTypes} from './eastTowPlan.js'

const oak=0x855738,elm=0xad7d51,tar=0x493327,hemp=0xc6a66f,red=0x923f2a,blue=0x395861
const signs=[-1,1],floor=.12
function rope(m,a,b,sag=0,r=.055){
  const n=sag?6:1
  let p=a
  for(let j=1;j<=n;j++){
    const t=j/n,q=a.map((v,k)=>v+(b[k]-v)*t-(k===1?4*t*(1-t)*sag:0))
    m.beam(p,q,r,r,hemp)
    p=q
  }
}
function coil({m,n},x,z){
  m.lathe(x,floor,z,[[.45,0],[.45,.089],[.17,.089],[.17,0]],0x89623e,'wood',12)
  for(let i=0;i<5;i++){
    const r=.195+i*.057
    n.lathe(x,.2,z,[[r+.03,0],[r,.044],[r-.03,0]],hemp,'wood',16)
  }
}

function stage(ctx,w,end){
  const {m,n,f,block}=ctx
  const d=end+.6,z=end-d/2,h=w/2-.25,count=Math.ceil(w/3.1)
  block(0,z,w,d,floor,-.35)
  f.box(0,-.07,z,w,.38,d,oak)
  const rows=Math.ceil(d/.284)
  for(let j=0;j<rows;j++){
    const v=end-(j+.5)*d/rows
    m.box(0,.046,v,w,.148,d/rows-.009,[oak,0x906144,0x966747,0x876044][j%4])
    if(j%2)for(const s of signs)n.box(h*s,.123,v,.036,.009,.041,tar)
  }
  for(const v of [-.32,end-.25])m.box(0,-.158,v,w,.26,.209,tar)
  for(let j=0;j<=count;j++){
    const x=h*(2*j/count-1),v=end-.25,top=j===0||j===count?.91:-.24
    m.box(x,-.29,z,.207,.19,d,oak)
    if(end>4)m.box(x,-.98,z,.24,1.4,.24,tar)
    for(const out of [m,f])out.box(x,(top-1.7)/2,v,.293,top+1.7,.293,tar)
    n.box(x,-.875,v,.305,.37,.305,0x352c25)
    if(j<count)n.beam([x,-.92,v],[x+.84,-.21,v],.122,.126,oak)
    if(top>0){
      block(x,v,.31,.31,top,-1.7)
      for(let k=0;k<4;k++)n.box(x,.58+k*.051,v,.335,.043,.335,hemp)
      m.box(x,.86,v,.32,.076,.321,red)
    }
  }
}

// Lashed sheer legs, a winding drum and an open cargo net. The lifting
// tackle stays entirely over the piles, with a clear lane past the load.
function sling(ctx){
  const {m,n,f,block}=ctx,x=-3.76
  for(const s of signs){
    const a=x+s*1.52
    for(const out of [m,f]){
      out.beam([a,floor,2.28],[x-s*.23,6.14,4.07],.245,.263,oak,'wood',true)
      rope(out,[a,.39,.16],[x,5.48,3.89],0,.081)
      out.box(a,.55,.16,.241,.88,.24,tar)
    }
    m.box(x+s*.84,.69,1.08,.19,1.14,.24,red)
    m.beam([x+s*.84,.21,1.86],[x+s*.84,1,1.08],.12,.127,oak)
    n.box(x+1.23,1+s*.254,1.08,.108,.61,.091,tar)
    n.box(x+1.41,1+s*.485,1.08,.49,.09,.091,elm)
    rope(m,[x,3.04,3.88],[x+s*.85,1.54,3.88])
    for(const t of signs)rope(m,[x+s*.85,1.54,3.88],[x+s*.85,.58,3.88+t*.62])
  }
  m.box(x,1,1.08,2.6,.33,.33,tar)
  for(let j=0;j<4;j++)n.box(x,5.74+j*.061,3.98,.74,.054,.49,hemp)
  for(let i=-7;i<=7;i++)n.box(x+i*.072,1,1.08,.061,.388,.38,hemp)
  rope(m,[x,1,1.23],[x,5.34,3.88],.12)
  for(const out of [m,f]){
    out.box(x,5.52,3.89,.65,.46,.54,tar)
    out.box(x,4.19,3.88,.073,2.52,.073,hemp)
    out.box(x,.55,3.88,1.81,.123,1.38,oak)
    out.box(x,1,3.88,1.63,.78,1.15,hemp,'reed')
  }
  for(let j=-2;j<=2;j++)n.box(x+j*.32,1,3.88,.046,.806,1.18,oak)
  block(x,1.08,2.77,1.65,1.55,floor)
  for(const s of signs){
    block(x+s*1.52,.24,.29,.41,1.11,floor)
    block(x+s*1.32,2.59,.72,.99,2.54,floor)
  }
  block(x,3.4,2.56,1.96,6.23,2.41)
  block(x,3.88,.26,.26,3.29,1.47)
  block(x,3.88,1.81,1.38,1.66,.48)
  // Unbleached bales seated across sleepers, with contrasting tally bands.
  for(const a of [1.88,3.58,5.28])m.box(a,.2,1.34,.21,.16,2.42,tar)
  for(let j=0;j<3;j++){
    f.box(3.58,.54+j*.534,1.34,1.02*(4-j),.54,2.26,hemp)
    for(let i=0;i<4-j;i++)for(const t of signs){
      const a=3.58+1.02*(i-1.5+j*.5),h=.544+j*.534,b=1.34+t*.572
      m.box(a,h,b,1.006,.528,1.125,(i+j)%3?0xb18c59:hemp,'reed')
      for(const s of signs)n.box(a+s*.282,h,b,.054,.544,1.144,i%2?red:tar)
      n.box(a,h,b,1.022,.052,1.135,oak)
    }
  }
  block(3.58,1.34,4.08,2.42,1.88,floor)
  coil(ctx,5.81,3.56)
}

function poles({m,n,f,block}){
  // Split the load in two lengths so porters can walk down the centre.
  for(const s of signs){
    const x=s*3.51
    for(const a of [x-1.27,x+1.27]){
      m.box(a,.32,1.12,.21,.4,2.33,tar)
      for(const z of [.08,2.16])m.box(a,.975,z,.141,1.71,.144,oak)
      for(const k of signs)rope(n,[a,.52,1.12+k*.95],[a,1.68,1.12+k*.28])
      rope(n,[a,1.68,.84],[a,1.68,1.4])
    }
    for(let j=0;j<5;j++)for(let i=0;i<6-j;i++){
      const y=.66+.217*j,z=1.12+(i-(5-j)/2)*.292
      const half=1.84+.14*Math.cos(j*2+i*7+s)
      // Hexagonal bamboo culms with a dark pith and raised nodes.
      const end=(s,k,r=.14,len=half)=>[x+s*len,y+r*Math.cos(k*Math.PI/3),z+r*Math.sin(k*Math.PI/3)]
      for(let k=0;k<6;k++){
        m.quad('wood',(i+j)%2?0xa69253:0xb9a363,end(-1,k),end(-1,k+1),end(1,k+1),end(1,k))
        for(const s of signs){
          const a=s>0?k:k+1,b=s>0?k+1:k
          m.quad('wood',elm,end(s,a),end(s,b),end(s,b,.082),end(s,a,.082))
          n.quad('wood',tar,end(s,a,.082),end(s,b,.082),end(s,k,0),end(s,k,0))
          n.quad('wood',0x756540,end(s,a,.15,1.48),end(s,b,.15,1.48),
            end(s,b,.15,1.54),end(s,a,.15,1.54))
        }
      }
    }
    for(const a of [x-.91,x+.91]){
      m.beam([a,.14,2.53],[a+.46*s,3.43,1.75],.111,.102,elm,'wood',true)
      n.box(a+.45*s,3.35,1.768,.132,.15,.14,red)
    }
    f.box(x,.99,1.12,3.88,1.46,1.89,0xaf9054)
    f.beam([x,.14,2.53],[x+.46*s,3.43,1.75],.15,.14,elm)
    block(x,1.27,4.02,2.73,1.83,floor)
    for(const a of [x-.91,x+.91])block(a+s*.27,1.86,.56,.53,3.48,1.82)
  }
}

function jars({m,n,f,block}){
  for(const s of signs){
    for(const z of [.02,1.08,2.16]){
      for(const k of signs)m.box(3*s,.174,z+k*.323,3.13,.108,.096,elm)
      for(let j=0;j<(s>0&&z>2?1:3);j++){
        const x=s*(2+j*1.03),y=j===1?.91:1.12
        m.lathe(x,floor,z,[[.25,0],[.419,.31],[.47,.73],[.424,.84],[.233,y],[.224,y+.08]],
          j===1?0x664532:0x456460,'glaze',10)
        m.lathe(x,floor+y,z,[[.32,0],[.25,.16],[0,.17]],s>0?red:hemp,'reed',9)
        n.lathe(x,floor+y+.066,z,[[.303,0],[.289,.052]],tar,'wood',10)
        for(const h of [.26,.66])n.lathe(x,floor+h,z,[[h<.3?.42:.476,0],[h<.3?.44:.484,.058]],hemp,'wood',10)
        block(x,z,.95,.95,y+.29,floor)
      }
    }
    f.box(3*s,.78,.54,3,1.32,2.02,0x53635b)
    f.box(s>0?2:-3,.76,2.16,s>0?.93:3,1.28,.89,0x85543e)
  }
}

// A short mat roof, low back-rest and a pair of shoulder yokes drying
// under the eaves. Leave the centre bay and river side open.
function rest(ctx){
  const {m,n,f,block}=ctx
  for(const x of [-3.66,3.66]){
    for(const z of [.02,2.68]){
      for(const out of [m,f])out.box(x,1.8,z,.15,3.36,.159,tar)
      block(x,z,.16,.16,3.48,floor)
      m.beam([x,2.47,z],[x*.81,3.2,z],.107,.124,elm)
      n.box(x,.34,z,.224,.44,.231,oak)
    }
    m.box(x,.86,1.35,.11,.115,2.68,oak)
    block(x,1.35,.13,2.68,.93,floor)
    for(const a of [x*.5,x*.9])m.box(a,.329,.5,.19,.43,.61,tar)
    f.box(x*.7,.33,.5,2,.44,.6,tar)
    for(const out of [m,f])out.box(x*.7,.59,.5,2.08,.129,.64,elm)
    block(x*.7,.5,2.08,.64,.664,floor)
    n.box(x*.7,.673,.5,1.91,.051,.55,hemp,'reed')
    for(const h of [1.4,1.74]){
      n.box(x*.7,h,.06,2.16,.066,.076,elm)
      for(const k of signs)n.box(x*.7+k*.93,h-.14,.06,.054,.34,.074,oak)
    }
    for(const a of [x*.49,x*.91])m.box(a,1.22,.06,.087,2.2,.086,tar)
    block(x*.7,.06,2.2,.1,2.32,floor)
  }
  for(const z of [.02,2.68])m.box(0,3.18,z,8.21,.154,.2,oak)
  for(const out of [m,f]){
    const count=out===m?8:4
    const rib=(x,j)=>[x,3.13+.74*Math.sin(j*Math.PI/count),-.5+3.69*j/count]
    for(let j=0;j<count;j++){
      out.beam(rib(0,j),rib(0,j+1),8.48,.066,j===0||j===count-1?0xab8447:blue,'reed',true)
      if(out===m)for(let k=-4;k<=4;k++)n.beam(rib(k,j),rib(k,j+1),.065,.116,elm)
    }
  }
  for(let j=-8;j<=8;j++){
    n.box(j*.493,3.01,-.482,.477,.22,.039,blue,'reed')
    n.box(j*.493,2.93,-.51,.481,.035,.027,hemp)
  }
  block(0,1.345,8.48,3.69,3.92,3.08)
  block(0,-.48,8.39,.06,3.15,2.89)
  coil(ctx,-2.57,1.95)
}

function lines(ctx){
  const {m,n,f,block}=ctx
  for(const s of signs){
    const x=s*2.18
    for(const out of [m,f]){
      out.box(x,.91,1.08,.374,1.58,.396,tar)
      out.box(x,1.51,1.08,1.19,.16,.205,elm)
      rope(out,[x,1.21,1.08],[s*3.25,.68,2.65],.11,.084)
    }
    for(let i=0;i<5;i++)n.box(x,1+i*.078,1.08,.46,.066,.48,hemp)
    m.beam([x,.21,.16],[x,1.12,1.08],.144,.153,oak)
    block(x,1.04,1.19,1.87,1.72,floor)
    block(s*2.93,2.09,.78,1.24,1.17,floor)
    coil(ctx,x-s*.68,.04)
  }
}

// A forked sweep and stone counterweight beside a flight of wet steps.
// The first tread starts beyond the existing 66 mm stone coping.
function draw({m,n,f,block}){
  for(const out of [m,f])out.box(0,-.71,-.14,6,1.66,.92,0x958876,'stone')
  block(0,-.14,6,.92,.12,-1.54)
  for(let i=0;i<9;i++){
    const y=.12-(i+1)*.15,z=.52+i*.4
    m.box(0,(y-1.59)/2,z,3.54,y+1.59,.396,i>4?0x60645c:0x908778,'stone')
    n.box(0,y-.038,z+.17,3.55,.076,.067,i>4?0x707167:0xaca28e,'stone')
    block(0,z,3.54,.4,y,-1.59)
  }
  f.beam([0,-.06,.32],[0,-1.41,3.92],3.55,.27,0x7a776e,'stone',true)
  for(const s of signs){
    const x=s*2.38
    m.box(x,-.8,1.24,1.22,1.48,1.84,0x807b6d,'stone')
    m.box(x,.03,1.24,1.22,.18,1.84,0x988e7c,'stone')
    block(x,1.24,1.22,1.84,.12,-1.54)
    f.box(x,-.71,1.24,1.22,1.66,1.84,0x827c6c,'stone')
    m.box(s*1.68,.53,.56,.14,1.06,.154,oak)
    m.box(s*1.68,-.76,3.34,.14,1.65,.154,tar)
    m.beam([s*1.68,.97,.56],[s*1.68,.02,3.34],.105,.123,elm)
    block(s*1.68,.56,.15,.16,1.06,-.1)
    block(s*1.68,3.34,.15,.16,.07,-1.59)
    block(s*1.68,1.95,2.78,.122,.558,-1.53,-.95/2.78)
    m.box(-2.39+s*.188,1.48,1.12,.15,2.72,.19,oak)
    n.beam([-2.39+s*.19,.16,.22],[-2.39+s*.19,1.68,1.12],.086,.123,elm)
  }
  const x=-2.39
  for(const out of [m,f]){
    out.beam([x,1.79,-.41],[x,3.88,3.7],.169,.168,elm,'wood',true)
    out.box(x,1.64,-.15,.76,.57,.61,0x646053,'stone')
    rope(out,[x,3.83,3.61],[x,.16,3.61],0,.043)
    for(const s of signs)rope(out,[x,.16,3.61],[x+s*.26,-.07,3.61],0,.034)
  }
  f.box(x,1.45,1.12,.37,2.8,.22,oak)
  f.box(x,-.3,3.61,.51,.52,.51,oak)
  m.box(x,2.56,1.12,.77,.132,.144,tar)
  for(const a of [-.23,.23])n.box(x+a,1.65,-.15,.05,.62,.643,hemp)
  m.lathe(x,-.56,3.61,[[.215,0],[.28,.52],[.24,.52],[.2,.04],[0,.04]],oak,'wood',10)
  for(const h of [-.46,-.12])n.lathe(x,h,3.61,[[h<-.2?.238:.281,0],[h<-.2?.245:.287,.049]],tar,'wood',10)
  block(x,.74,.82,2.49,3.1,.12)
  block(x,2.81,1.63,.61,4,2.79,.51)
  block(x,3.61,.58,.58,3.94,-.56)
  m.lathe(2.34,floor,.86,[[.395,0],[.49,.64],[.406,.707],[.362,.65],[.36,.36],[0,.36]],0x776248,'wood',10)
  for(const y of [.27,.66])n.lathe(2.34,y,.86,[[.48,0],[.48,.051]],tar,'wood',10)
  block(2.34,.86,.98,.98,.83,floor)
}

// Coppiced willows. Leaf fans use the existing double-sided vine shader;
// their UV height goes from the tied root to the free end of each spray.
function willow({m,n,f,block},variant){
  const rand=rng(712+variant*81),base=[0,-.18,-1.18],fork=[.18,2.68,-.92]
  block(.08,-1.09,.62,.68,3.42,0)
  m.lathe(0,-.06,-1.18,[[.382,0],[.264,.37],[.19,1.29]],tar,'wood',8)
  for(const out of [m,f])out.beam(base,fork,.39,.38,tar)
  const colours=[0x657a38,0x98a54b,0x788d43,0x566d36,0x91a65a]
  function spray(out,p,dx,dy,dz,w,col){
    const u=Math.cos(dx*13+dy),v=Math.sin(dx*13+dy)
    const at=(t,s)=>[p[0]+dx*t+s*w*u,p[1]+dy*t,p[2]+dz*t+s*w*v]
    out.quad('vine',col,at(0,-.08),at(.36,-.56),at(1,.02),at(.55,.45),[.5,0,0,.36,.5,1,1,.55])
  }
  for(let i=0;i<8;i++){
    const a=.53+2.4*i+variant,dx=Math.cos(a),dz=Math.sin(a)
    const r=1.1+.77*rand(),h=4.3+rand()*1.56
    const mid=[dx*.84,3.43+rand()*.63,-.64+dz*.45]
    const tip=[dx*r,h,-.12+dz*r*.56]
    m.beam(fork,mid,.18,.21,oak)
    m.beam(mid,tip,.126,.14,tar)
    f.beam(fork,tip,.17,.17,tar)
    for(let j=0;j<5;j++){
      const b=a+(j-2)*.64,ex=Math.cos(b),ez=Math.sin(b)
      const p=[tip[0]+.57*ex,h+.49*rand(),tip[2]+.52*ez]
      const drop=Math.min(p[1]-2.97,1.11+1.65*rand()),col=colours[(j+i)%5]
      m.beam(tip,p,.051,.051,oak)
      spray(m,p,.35*ex,-drop,.23*ez,.54,col)
      spray(m,tip,.97*ex,.54+rand()*.59,.74*ez,.88,col)
      if(j%2===0){
        spray(f,tip,1.12*ex,.93,.88*ez,1.71,col)
        spray(f,p,.34*ex,-drop,.24*ez,.94,col)
      }
      for(let k=0;k<8;k++){
        const t=k/8,q=[p[0]+.35*ex*t,p[1]-drop*t,p[2]+.23*ez*t]
        spray(n,q,rand()*.44-.22,-.43-rand()*.29,rand()*.38-.19,.135,colours[(k+j)%5])
      }
    }
  }
}

export function eastTowKit(art,kind,variant=0){
  const [width,reach,name]=eastTowTypes[kind]
  const contacts=[],m=meshWriter(art),n=meshWriter(art),f=meshWriter(art)
  const ctx={m,n,f,block:(...args)=>contacts.push(args)}
  if(width){
    for(let j=0;j<4;j++)for(const s of signs){
      const z=-2.5+(j+.5)*.475
      m.box(.55*s,-.052,z,1.086,.16,.465,j%3?0x9b9080:0xafa393,'stone')
    }
    ctx.block(0,-1.55,2.2,1.9,.028,-.132)
  }
  if(kind==='willow')willow(ctx,variant)
  else if(kind==='draw')draw(ctx)
  else{
    stage(ctx,width,reach)
    const build={sling,poles,jars,lines,rest}
    build[kind](ctx)
  }
  return {contacts,body:m.finish(name),detail:n.finish(name+'·近景'),shell:f.finish(name+'·远景')}
}
