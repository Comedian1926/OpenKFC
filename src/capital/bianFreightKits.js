import {meshWriter} from '../architecture/mesh.js'
import {contact} from './teaCourt.js'
import {platforms,deckHeight} from './bianFreightPlan.js'

const oak=0x855338,elm=0xb6824c,tar=0x473026,rope=0xc79a5d,straw=0xd5b576
const red=0x993e29,blue=0x345965,both=[-1,1]
function stage({m,n,f,block},[w,d]){
  const toe=d/2-.19
  block(0,0,w,d,deckHeight,-.34)
  f.box(0,deckHeight-.2,0,w,.4,d,oak)
  const rows=Math.ceil(d/.265)
  for(let i=0;i<rows;i++){
    const z=d*((i+.5)/rows-.5)
    m.box(0,deckHeight-.075,z,w,.15,d/rows-.007,[oak,0x94643f,0x7a4f37][i%3])
    for(const s of both)n.box(s*(w/2-.25),deckHeight+.003,z,.042,.008,.036,tar)
  }
  for(const s of both)m.box(0,-.185,s*toe,w,.31,.23,tar)
  for(let i=-1;i<=1;i++){
    const x=(w/2-.24)*i
    m.box(x,-.115,0,.22,.18,d,oak)
    for(const out of [m,f])out.box(x,-.93,toe,.29,1.8,.29,tar)
    n.box(x,-.89,toe,.301,.41,.301,0x322925)
    if(i)n.beam([x,-1.07,toe],[x-i*.94,-.21,toe],.17,.16,oak)
  }
}

// A horizontal shaft with its end grain visible, also used for slide rollers.
function axle(m,x,y,z,len,r,color,steps=10){
  const p=(s,i)=>[x+s*len/2,y+r*Math.cos(i*2*Math.PI/steps),z+r*Math.sin(i*2*Math.PI/steps)]
  for(let i=0;i<steps;i++){
    m.quad('wood',color,p(-1,i),p(-1,i+1),p(1,i+1),p(1,i),[0,0,r*.5,len])
    for(const s of both){
      const c=[x+s*len/2,y,z]
      m.quad('wood',color,p(s,i),p(s,i+s),c,c)
    }
  }
}

function bale(m,n,x,y,z,w,h,d,dye){
  m.box(x,y+h/2,z,w,h,d,straw,'reed')
  for(const s of both)n.box(x+s*w*.29,y+h/2,z,.056,h+.02,d+.024,dye)
  n.box(x,y+h*.54,z,w+.012,.044,d+.014,oak)
}

function haul({m,n,f,block}){
  const z=-1.0,y=1.16
  for(const s of both){
    const x=s*.87
    for(const out of [m,f]){
      out.box(x,.7,z,.24,1.4,.27,tar)
      out.beam([x,.08,-.31],[x,1.08,z],.15,.17,oak)
      out.box(s*.69,.504,.13,.16,.19,1.27,elm)
      out.beam([s*.69,.504,.76],[s*.69,.11,1.91],.16,.19,elm,'wood',true)
    }
    m.box(x,.08,-1.02,.32,.16,1.69,oak)
    axle(m,s*.59,y,z,.11,.41,red)
    for(let j=0;j<3;j++)n.box(x,1.23+j*.051,z,.267,.04,.303,rope)
  }
  axle(m,0,y,z,2.83,.164,tar)
  axle(m,0,y,z,1.05,.286,rope,14)
  f.box(0,y,z,2.87,.55,.55,rope)
  for(let i=-7;i<=7;i++)axle(n,i*.067,y,z,.054,.3,0xa67a48)
  // Eight-spoked handwheel, with staggered pegs along the outer face.
  const wheel=i=>[1.29,y+.94*Math.cos(i*Math.PI/8),z+.94*Math.sin(i*Math.PI/8)]
  for(let i=0;i<16;i++){
    const a=wheel(i)
    for(const out of [m,f]){
      out.beam(a,wheel(i+1),.14,.114,red)
      if(!(i%2))out.beam([1.29,y,z],a,.095,.095,oak)
    }
    if(!(i%2))n.box(1.47,a[1],a[2],.36,.071,.071,elm)
  }
  block(0,-1.02,2.09,1.69,1.57)
  block(-1.23,z,.38,.33,1.33,.99)
  block(1.41,z,.49,2,2.16)
  for(let i=0;i<7;i++)axle(m,0,.54-Math.max(0,i-3)*.112,-.32+i*.35,1.32,.106,tar,8)
  for(const out of [m,f]){
    out.box(0,.71,.34,1.43,.126,1.21,tar)
    for(const s of both)out.beam([0,1.42,z],[s*.57,.74,-.25],.062,.062,rope)
  }
  bale(m,n,0,.773,.34,1.25,.64,1.02,red)
  f.box(0,1.09,.34,1.25,.64,1.02,straw)
  block(0,.34,1.55,1.21,1.42)
  block(0,1.44,1.55,.99,.47)
}

function sieve(m,n,x,y,z,r,full){
  m.lathe(x,y,z,[[.001,0],[.8*r,0],[r,.18],[r,.23],[r-.038,.23],[.77*r,.05],[0,.05]],rope,'reed',14)
  n.lathe(x,y,z,[[r+.008,.172],[r+.008,.207]],oak,'wood',14)
  if(full)m.lathe(x,y,z,[[r*.91,.156],[r*.57,.245],[0,.263]],straw,'reed',12)
  else for(let i=-3;i<=3;i++){
    const d=.19*r*i,w=2*Math.sqrt((.74*r)**2-d*d)
    n.box(x+d,y+.056,z,.014,.012,w,elm)
    n.box(x,y+.06,z+d,w,.012,.014,elm)
  }
}

// Wide, loose-edged indigo fly with the low eave facing the river.
// Two grading trays and a half-finished basket of upright splints.
function sort({m,n,f,block}){
  for(const s of both){
    const x=s*1.43
    for(const t of both){
      const z=t*.68
      m.box(x,.49,z,.14,.98,.14,tar)
      m.beam([x,.39,z],[x-s*.6,.96,z],.094,.11,oak)
    }
    for(const out of [m,f])out.box(x,1.62,-.71,.148,3.24,.158,oak)
    m.beam([x,2.16,-.71],[x,2.42,1.07],.094,.11,oak)
    m.beam([x,3.36,-1.23],[x,2.39,1.23],.096,.11,tar,'wood',true)
  }
  for(const out of [m,f]){
    out.box(0,.98,0,3.18,.135,1.66,elm)
    out.box(0,2.38,1.24,3.44,.103,.112,tar)
    out.box(0,3.33,-1.23,3.44,.103,.112,tar)
  }
  f.box(0,.45,0,2.96,.9,1.3,oak)
  f.box(-.87,1.17,.06,1.2,.25,1.1,rope)
  const fly=(x,t)=>[x,3.43-t-.16*Math.sin(Math.PI*t)+.048*Math.cos(x*5.6),-1.32+t*2.7]
  for(const out of [m,f]){
    const count=out===m?9:3
    for(let j=0;j<count;j++){
      const x=3.48*(j/count-.5),u=x+3.48/count
      for(let k=0;k<4;k++){
        const a=k/4,b=a+.25
        const p=fly(x,a),q=fly(u,a),r=fly(u,b),s=fly(x,b)
        const tint=j%2?blue:0x416971
        out.quad('wood',tint,s,r,q,p)
        out.quad('wood',tint,p,q,r,s)
        if(out===m)n.beam(p,s,.024,.024,rope)
      }
      const p=fly(x,1),q=fly(u,1)
      out.beam(p,q,.054,.27,j%3?blue:0x9d5935,'wood',true)
    }
  }
  sieve(m,n,-.87,1.05,.06,.63,true)
  sieve(m,n,.35,1.05,.18,.5,false)
  m.lathe(1.2,1.05,-.16,[[.21,0],[.274,.46],[.221,.46],[0,.11]],oak,'reed',10)
  for(let i=-5;i<=5;i++)m.beam([1.2+i*.021,1.2,-.16],[1.2+i*.082,1.98+.26*Math.cos(i),i*.043],.039,.058,straw,'wood',true)
  block(0,0,3.18,1.66,1.32)
  block(1.21,-.12,.67,.62,2.24,1.32)
  for(const s of both)block(s*1.43,-.71,.16,.16,3.25,1.32)
  for(let i=0;i<4;i++)block(0,-.99+i*.68,3.49,.68,3.48-.25*i,i===3?2.22:2.99-.25*i)
}

function kiln({m,n,f,block}){
  // Leave one upper cradle empty, its two bamboo collars on display.
  for(const s of both)for(const t of both){
    m.box(s*1.57,1.225,t*.59,.13,2.45,.124,tar)
    m.beam([s*1.57,.16,t*.59],[s*.62,1.27,t*.59],.103,.106,oak)
    f.box(s*1.57,1.225,t*.59,.13,2.45,.124,tar)
  }
  for(const j of [0,1]){
    const y=.19+j*1.19
    for(const out of [m,f]){
      out.box(0,y-.086,0,3.42,.172,1.39,oak)
      for(const s of both)out.box(0,y+.46,s*.6,3.32,.112,.105,elm)
    }
    for(let k=-1;k<=1;k++){
      const x=.989*k,empty=j&&k===1
      if(!empty){
        const color=j?0x416865:k?0x764635:0x92a288
        m.lathe(x,y,0,[[.232,0],[.32,.1],[.429,.39],[.46,.65],[.397,.807],[.217,.91],
          [.216,.978],[.243,.989],[.243,1.03],[0,1.03]],color,'glaze',16)
        m.lathe(x,y,0,[[.272,.95],[.235,1.065],[0,1.082]],k===0?red:straw,'reed',10)
        f.lathe(x,y,0,[[.28,0],[.46,.63],[.24,1.065],[0,1.065]],color,'wood',7)
        for(const s of both)n.box(x+s*.265,y+.048,0,.085,.096,.64,tar)
        n.lathe(x,y,0,[[.266,.985],[.265,1.014]],tar,'wood',12)
      }
      for(const h of [.33,.68]){
        const r=h>.6?.475:.442
        m.lathe(x,y,0,[[r,h],[r,h+.057],[r-.033,h+.057],[r-.033,h],[r,h]],rope,'wood',12)
        for(const s of both){
          n.beam([x,y+h,s*r],[x,y+.45,s*.6],.059,.057,oak)
          n.beam([x+s*r,y+h,0],[x+s*.285,y+.07,0],.036,.05,elm)
        }
      }
      if(empty)for(const s of both)m.box(x+s*.468,y+.39,0,.061,.78,.072,elm)
    }
  }
  block(0,0,3.42,1.39,1.28)
  block(-.49,0,1.96,1.39,2.46,1.28)
  block(1.08,0,1.22,1.39,2.16,1.28)
  for(const t of both)block(1.57,t*.59,.13,.124,2.45,2.16)
}

// Paired A-frames. Mats double back over the rail at different lengths,
// turning darker below the wet line. The weave and fringe are near only.
function dry({m,n,f,block}){
  for(const s of both){
    const x=1.48*s
    for(const t of both)for(const out of [m,f])
      out.beam([x,0,t*.91],[x,2.97,-t*.14],.126,.137,elm,'wood',true)
    m.box(x,.3,0,.165,.123,1.83,tar)
    for(let j=0;j<4;j++)n.box(x,2.56+.05*j,0,.183,.038,.302,rope)
    block(x,0,.18,1.88,.36)
    block(x,0,.18,1.65,1.7,.36)
    block(x,0,.18,.76,3,1.7)
  }
  for(const out of [m,f])out.box(0,2.75,0,3.54,.145,.145,tar)
  block(0,0,3.54,.16,2.84,2.67)
  for(const [x,w,h,tint] of [[-.68,1.24,2.13,0xb8a165],[.67,.96,1.58,0x8c9a70]]){
    for(const s of both){
      const drop=s<0?2.67-h:h
      const at=(a,t)=>[x+a,2.86-drop*t,s*(.103+.104*t*t)]
      for(const out of [m,f]){
        out.beam(at(0,0),at(0,1),w,.054,tint,out===m?'reed':'wood',true)
      }
      for(let i=0;i<drop/.091;i++){
        const t=i*.091/drop
        n.beam(at(-w/2,t),at(w/2,t),.069,.019,i%6?rope:oak)
      }
      for(const k of both)n.beam(at(k*(w/2-.069),0),at(k*(w/2-.069),1),.033,.07,tar)
      if(s>0){
        m.box(x,2.935-drop,.219,w,.153,.056,0x615b3f,'reed')
        for(let i=-6;i<=6;i++){
          const a=i*w/14
          n.beam(at(a,1),[x+a,2.73-drop+.04*Math.cos(i),.225],.019,.023,rope)
        }
      }
      block(x,s*.15,w,.22,2.86,2.86-drop-.16)
    }
    m.box(x,2.85,0,w,.062,.25,tint,'reed')
  }
}

function bales({m,n,f,block}){
  for(const s of both)for(const out of [m,f])out.box(s*.61,.075,0,.18,.15,1.77,tar)
  for(let i=0;i<3;i++){
    const h=.15+i*.484,w=i===2?.93:1.86
    for(const x of i===2?[0]:[-.466,.466])for(const s of both)
      bale(m,n,x,h,.4*s,.902,.468,.775,i===1?red:tar)
    f.box(0,h+.234,0,w,.47,1.57,rope)
    block(0,0,w,1.6,h+.49,h)
  }
  block(0,0,1.86,1.78,.15)
}

function sieves({m,n,f,block}){
  for(const [x,z,r,count] of [[-.418,.18,.583,7],[.56,-.286,.448,3]]){
    for(let i=0;i<count;i++)sieve(m,n,x,i*.152,z,r,i===count-1&&count<5)
    const h=count*.152+.09
    f.lathe(x,0,z,[[r*.84,0],[r,h],[0,h]],rope,'wood')
    block(x,z,r*2,r*2,h)
  }
}

function reeds({m,n,f,block}){
  // Splayed cut ends, two tight bindings and a loose outer tier.
  for(const [x,z,h] of [[-.56,.24,1.7],[.05,-.41,2.17],[.51,.28,1.35]]){
    const profile=[[.396,0],[.261,.37],[.24,.61*h],[.421,h],[0,h]]
    m.lathe(x,0,z,profile,0xb39856,'reed',11)
    f.lathe(x,0,z,profile,0xb39856,'wood',6)
    for(const y of [.37,.61*h])m.lathe(x,0,z,[[.278,y-.042],[.28,y+.042]],tar,'wood',10)
    for(let i=0;i<17;i++){
      const a=i*2.4,r=.36+.086*Math.sin(54*i)
      n.beam([x+.22*Math.cos(a),.61*h,z+.22*Math.sin(a)],
        [x+r*Math.cos(a),h+.22+.16*Math.cos(i*4),z+r*Math.sin(a)],.042,.058,i%2?straw:rope,'wood',true)
    }
    block(x,z,.85,.85,h+.23)
  }
}

const builders={haul,sort,kiln,dry,bales,sieves,reeds}
const names={haul:'绞盘滑道',sort:'篾筛分拣',kiln:'封坛套架',dry:'晾席',bales:'待装包',sieves:'叠筛',reeds:'束苇'}
export function freightKit(art,kind){
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),blocks=[]
  const block=(x,z,w,d,top,bottom=0)=>blocks.push([x,z,w,d,top,bottom])
  const name=names[kind]??'桩栈'
  if(platforms[kind])stage({m,n,f,block},platforms[kind])
  else{
    builders[kind]({m,n,f,block})
    for(const [x,z,w,d] of blocks.filter(b=>b[5]===0))contact(n,x,.009,z,w*.5,d*.5)
  }
  return {blocks,body:m.finish(name),detail:n.finish(name+'·细部'),shell:f.finish(name+'·远景')}
}
