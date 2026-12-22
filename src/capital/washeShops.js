import {screen} from '../architecture/joinery.js'
import {table,teaService,hanging,porcelain} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scroll} from './zhouPaper.js'
import {books} from './wares.js'

const oak=0x4d3024,cedar=0x935639,jade=0x3d685d,red=0x903d2c
const gold=0xd3a155,lime=0xd9c8aa,sides=[-1,1],level=.04
const dyes=[jade,red,0x535d7a,0xcb9c62,0x955751]

// Both doors of the costume house line up with the players' stairs.
// Its central rack is accessible from either end of the fitting aisle.
function robes(m,n,far,block,a,b,h){
  for(const s of sides){
    for(const out of [m,far]){
      out.box(0,h/2,s*b,6.54,h,.16,lime,'lime')
      out.box(s*a,h/2,0,.16,h,b*2,lime,'lime')
    }
    block(0,s*b,6.54,.16,h)
    block(s*a,0,.16,b*2,h)
    for(const t of sides){
      const x=t*6.54
      m.box(x,h/2,b*s,.91,h,.19,cedar)
      block(x,b*s,.91,.19,h)
      m.box(t*4.73,3.28,b*s,3.17,.74,.13,oak)
      block(t*4.73,b*s,3.17,.14,h,2.91)
      n.box(t*4.73,3.24,b*s,2.87,.46,.16,0xe6c78e,'paper')
      screen(n,t*4.73,3.24,b*s+.087,2.83,.45,12,1)
    }
    m.box(2.79*s,1.38,-1.37,.135,2.72,.17,oak)
    m.box(2.79*s,.15,-1.37,.25,.21,.84,cedar)
    const top=table(m,s*6.31,level,0,.97,2.26)
    block(s*6.31,0,.97,2.26,top+.39)
    porcelain(n,s*6.31,top,.49,.15,.33,jade)
    for(let j=0;j<3;j++)n.box(s*6.31,top+.047+j*.094,-.38,.7,.094,.5,dyes[j],'loom')
  }
  block(0,-1.37,5.86,.84,2.83)
  m.box(0,2.69,-1.37,6.07,.13,.17,cedar)
  for(let j=-2;j<=2;j++){
    const x=1.05*j
    n.box(x,2.52,-1.37,.037,.33,.041,gold)
    for(const s of sides){
      m.beam([x,2.4,-1.37],[x+s*.47,2.22,-1.37],.091,.097,oak)
      m.box(x+s*.36,1.89,-1.37,.23,.73,.21,dyes[j+2],'loom')
      n.beam([x+s*.23,2.35,-1.24],[x-s*.11,1.82,-1.24],.052,.047,gold)
    }
    m.box(x,1.39,-1.37,.55,1.94,.24,dyes[j+2],'loom')
    n.box(x,1.74,-1.37,.58,.13,.27,oak)
    n.box(x,.48,-1.37,.56,.055,.26,gold)
  }
  for(const s of sides){
    m.box(s*1.46,.44,1.53,2.38,.81,.82,oak)
    m.box(s*1.46,.85,1.53,2.44,.11,.89,cedar)
    n.box(s*1.46,.71,1.1,.16,.25,.055,gold)
    block(s*1.46,1.53,2.44,.89,.91)
  }
}

// Recessed counting windows under a deep forebay. The two counter
// returns leave the rear open to the passage behind the seats.
function entry(m,n,far,block,b){
  for(const s of sides){
    const x=4.5*s
    for(const out of [m,far]){
      out.box(x,.59,.81,5,1.12,.26,red)
      out.box(x,3.58,.81,5,1.22,.21,jade)
      out.box(s*6.91,1.96,-.75,.18,3.9,3.11,lime,'lime')
    }
    block(s*6.91,-.75,.18,3.11,3.9)
    m.box(x,1.15,.81,5.03,.12,.87,cedar)
    block(x,.81,5.03,.87,1.21)
    block(x,.81,5,.22,4.19,2.97)
    for(const k of sides){
      const u=x+1.73*k
      m.box(u,2.05,.81,1.49,1.87,.13,0xdcc292,'paper')
      block(u,.81,1.49,.14,3,1.16)
      screen(n,u,2.07,.89,1.39,1.74,6,2)
      m.box(x+k*.97,2.05,.81,.13,1.93,.23,oak)
    }
    for(let i=0;i<8;i++){
      const u=x+.48*s
      n.box(u,1.225+.03*i,.83,.49,.03,.24,i%2?oak:gold)
      n.box(u,1.24+.03*i,.84,.064,.011,.22,red)
    }
    n.lathe(x-.5*s,1.21,.87,[[.13,0],[.18,.23],[.14,.23],[0,.18]],oak,'wood',10)
    for(let i=-2;i<=2;i++)n.box(x-.5*s+i*.049,1.49,.87,.034,.32+i*.026,.045,gold)
    hanging(n,x,3.98,b+.21,4.61,.96,s>0?0:3,.078,true)
    silkLamp(n,s*2.02,4.08,b+.42,1.08)
  }
}

function tea(m,n,far,block,a,b){
  for(const s of sides){
    for(const out of [m,far]){
      out.box(s*a,.64,0,.18,1.23,2*b,cedar)
      out.box(s*1.99,1.84,-b,1.86,3.68,.16,lime,'lime')
    }
    block(s*a,0,.18,2*b,1.26)
    block(s*1.99,-b,1.86,.17,3.68)
    m.box(s*a,1.28,0,.32,.13,2*b,oak)
    scroll(n,s*1.99,-b+.11,2.06,1.41,2.13,s>0?1:2)
    const x=s*1.99
    const top=table(m,x,level,0,1.56,1.23,true)
    teaService(n,x,top,0)
    block(x,0,1.56,1.23,top+.29)
    for(const k of sides){
      m.box(x,.47,k*1.24,1.54,.123,.41,cedar)
      for(const t of sides)m.box(x+t*.57,.25,k*1.24,.125,.45,.33,oak)
      block(x,k*1.24,1.54,.41,.54)
    }
    hanging(n,x,3.59,b+.22,1.8,.78,2,.067,true)
  }
}

// Thin hide stretched over a circular frame. The two panels face in
// opposite directions so the stock reads from either side of the rack.
function fan(m,n,x,y,z,i){
  const rim=j=>[x+.336*Math.cos(j*Math.PI/10),y+.336*Math.sin(j*Math.PI/10),z]
  const center=[x,y,z+.012],back=[x,y,z-.012]
  m.box(x,y-.45,z,.037,.42,.037,cedar)
  for(let j=0;j<20;j++){
    const a=rim(j),b=rim(j+1)
    m.quad('paper',i%2?0xffdf9b:0xdbd9c4,a,b,center,center)
    m.quad('paper',0xe1cfb2,b,a,back,back)
    n.beam(a,b,.023,.023,oak)
  }
  for(const s of sides)n.beam([x-.13,y+.04,z+.014],[x+.067,y+s*.087,z+.014],.021,.034,dyes[i])
}

function scores(m,n,far,block,a,b,h){
  const height=h-.24
  for(const out of [m,far])out.box(0,height/2,-b,2*a,height,.16,lime,'lime')
  block(0,-b,2*a,.16,height)
  // Two deep library bays and a central writing desk.
  for(const s of sides){
    const x=s*3.57
    for(const k of [-1,0,1])m.box(x+k*1.41,1.72,-1.65,.127,3.41,.69,oak)
    for(let j=0;j<=4;j++){
      const y=.36+j*.73
      m.box(x,y,-1.65,2.98,.076,.72,cedar)
      if(j<4)for(const k of sides)books(n,x+k*.71,-1.62,2+(j+k+1)%4,y+.038)
    }
    block(x,-1.65,3,.72,3.45)
    hanging(n,x,h-.4,b+.13,3.34,.75,0,.059,true)
  }
  const y=table(m,0,level,-1.18,3.14,1.14)
  books(n,.89,-1.22,3,y)
  n.box(-.52,y+.01,-1.18,1.42,.018,.71,0xead6ab,'paper')
  for(let j=0;j<8;j++)n.box(-1+j*.14,y+.022,-1.18,.028,.007,.52,oak)
  block(0,-1.18,3.14,1.14,y+.26)
}

// Five samples across the open pavilion. Four more stand behind the
// paper cutter's table, leaving a way out between the two racks.
export function fanStands(m,n,block,mid,door,end,back){
  for(const [x,z,count,step] of [[mid+.21,-1.26,5,1.05],[(end+door)/2,back+.155,4,.89]]){
    const w=step*count
    m.box(x,1.57,z,w,.088,.12,jade)
    for(const s of sides)m.box(x+(w/2-.11)*s,.82,z,.095,1.57,.14,cedar)
    for(let j=0;j<count;j++)fan(m,n,x+(j-(count-1)/2)*step,2.11+.11*(j%2),z,j)
    block(x,z,w,.15,2.61)
  }
  const x=(end+door)/2,z=-.68
  const y=table(m,x,level,z,3.34,.83)
  block(x,z,3.34,.83,y+.16)
  n.box(x-.56,y+.02,z,1.49,.04,.72,0xe5d3ad,'paper')
  for(let j=0;j<6;j++)n.box(x+.72,y+.019,z+(j-2.5)*.082,1.08,.038,.038,gold)
  n.beam([x-1.18,y+.071,z-.27],[x-.12,y+.071,z+.24],.075,.055,oak,'wood',true)
}

// The middle display is recessed. Its beam is suspended from the
// transverse frame, the two side rails stand on the outer bins.
export function knotBins(m,n,block){
  for(const [x,z,w,d] of [[-3.35,-1.29,3.68,1.25],[.8,-1.59,3.18,.81],[4.15,-1.24,2.52,1.25]]){
    m.box(x,3.09,z,w,.14,.16,oak)
    if(d<1){
      for(const s of sides)m.box(x+s*1.33,3.31,z,.105,.52,.11,cedar)
    }else for(const s of sides)m.box(x+s*(w/2-.08),2.02,z,.14,2.14,.18,oak)
    m.box(x,.47,z,w-.09,.89,d-.06,oak)
    m.box(x,.93,z,w,.12,d,cedar)
    block(x,z,w,d,.99)
    block(x,z,w,.4,3.16,.99)
    for(let j=-1;j<=1;j++){
      const u=x+j*w*.28,color=dyes[j+2]
      m.box(u,2.94,z+.07,.035,.42,.038,gold)
      for(const t of sides)for(const k of sides)
        m.beam([u,2.46+k*.39,z+.07],[u+t*.24,2.46,z+.07],.062,.063,color)
      n.lathe(u,1.43,z+.07,[[.135,0],[.042,.55],[.093,.61],[0,.69]],color,'wood',8)
      n.lathe(u,.99,z+.04,[[.24,0],[.24,.18],[0,.18]],color,'wood',10)
    }
  }
}

export function shopFit(m,n,far,block,{use,eave},a,b){
  if(use==='robes')robes(m,n,far,block,a,b,eave)
  else if(use==='entry')entry(m,n,far,block,b)
  else if(use==='tea')tea(m,n,far,block,a,b)
  else if(use==='scores')scores(m,n,far,block,a,b,eave)
}
