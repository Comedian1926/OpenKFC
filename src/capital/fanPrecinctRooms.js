import {branch,porcelain,table,teaService} from '../architecture/shops.js'
import {lotus,volumes,offering} from '../architecture/sanctuary.js'
import {fanStair} from './fanPrecinctPlan.js'

const base=.16,red=0x883525,oak=0x875437,dark=0x482c25,bronze=0xa5793d
const paper=0xe3c998,stone=0x9c9080,celadon=0x86a6a0,pine=0x39534c,signs=[-1,1]

// A barrel on two crossed cradles. The turned hide rims face the aisle
// and end wall, with two bands of pegs and a separate pair of beaters.
function drum(m,n,block){
  const x=2.61,y=2.12
  const point=(u,r,a)=>[x+u,y+r*Math.cos(a),r*Math.sin(a)]
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=(j+1)*Math.PI/12
    for(const s of signs){
      const p=(u,r,t)=>point(s*u,r,t)
      for(const [u,v,r,q,col] of [[0,.51,1.08,.98,red],[.51,.79,.98,.86,red],
        [.79,.85,.86,.88,dark],[.85,.87,.88,.8,bronze],[.87,.88,.8,0,paper]]){
        const l=s===1?a:b,h=s===1?b:a
        m.quad('wood',col,p(u,r,l),p(u,r,h),p(v,q,h),p(v,q,l))
      }
      n.beam(p(.72,.894,a),p(.72,.945,a),.053,.054,bronze,'wood',true)
    }
  }
  for(const s of signs){
    for(const t of signs)m.beam([x+.54*s,base,t*.94],[x+.54*s,1.68,-t*.81],.18,.22,dark,'wood',true)
    m.box(x,.58,s*.46,1.52,.17,.17,red)
    n.beam([x+s*.2,1.22,1.18],[x-s*.3,1.86,1.18],.077,.077,oak,'wood',true)
    n.box(x+s*.25,1.17,1.12,.11,.14,.33,dark)
  }
  m.box(x,.69,1.11,1.26,1.05,.14,red)
  block(x,0,1.88,2.58,3.23,base)
}

// Two octagonal revolving scripture cases. Each shelf has its own
// flared lip, with recessed bindings and ivory slips on alternating faces.
function casework(m,n,block,x,y,z){
  m.lathe(x,y,z,[[1.2,0],[1.28,.16],[1.06,.29],[.91,.39],[.91,2.38],
    [1.29,2.47],[1.31,2.61],[.34,2.95],[0,3.02]],dark,'wood',8)
  for(let j=0;j<8;j++){
    const angle=Math.PI*(j+.5)/4,c=Math.cos(angle),s=Math.sin(angle)
    const p=(u,v,h)=>[x+c*u+s*v,y+h,z-s*u+c*v]
    m.beam(p(-.384,.91,.31),p(-.384,.91,2.48),.092,.092,red)
    for(let i=0;i<=4;i++){
      const h=.392+i*.49
      m.beam(p(-.405,.94,h),p(.405,.94,h),.19,.065,oak)
      if(i===4)continue
      const col=(j+i)%3?pine:red
      for(let k=0;k<3;k++){
        const a=h+.105+k*.126
        n.beam(p(-.29,.936,a),p(.29,.936,a),.16,.118,col,'wood',true)
        n.beam(p(-.21,1.019,a),p(-.096,1.019,a),.017,.076,paper)
      }
    }
  }
  block(x,z,2.58,2.58,y+3.03,y)
}

function basin(m,n,block,x,z,r){
  m.lathe(x,base,z,[[r*.93,0],[r,.14],[r*.51,.27],[r*.49,.51],[r,.72],
    [r,.86],[r*.79,.86],[r*.68,.68],[0,.68]],stone,'stone',12)
  m.lathe(x,.93,z,[[r*.74,0],[0,0]],0x527574,'glaze',12)
  n.beam([x-r*.93,1.045,z],[x+r*.63,1.045,z+.3],.05,.05,oak,'wood',true)
  n.lathe(x+.24,1.02,z+.24,[[.12,0],[.133,.14],[.116,.14],[.1,.026],[0,.026]],bronze,'wood',10)
  block(x,z,2*r,2*r,1.17,base)
}

function inscription(m,n,block,x){
  m.box(x,.37,-1.27,1.63,.42,.6,stone,'stone')
  m.box(x,1.44,-1.34,1.18,1.78,.24,0x575956,'stone')
  m.box(x,2.34,-1.34,1.33,.16,.37,stone,'stone')
  for(const s of signs)n.beam([x+s*.62,2.42,-1.34],[x,2.71,-1.34],.33,.14,stone,'stone',true)
  // Incised ruling and a relief lotus medallion, without invented text.
  for(let i=-3;i<=3;i++)n.box(x+.13*i,1.23,-1.214,.014,1.06,.021,stone,'stone')
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    const p=(r,b)=>[x+r*Math.cos(a+b),2+r*Math.sin(a+b),-1.192]
    n.quad('stone',bronze,p(.03,0),p(.121,-.34),p(.21,0),p(.121,.34))
  }
  block(x,-1.27,1.63,.6,2.78,base)
}

export function fanRoom(m,n,block,l){
  function desk(x,z,w=1.96,d=1){
    const y=table(m,x,base,z,w,d)
    block(x,z,w,d,y,base)
    return y
  }
  function bowl(x,y,z,r=.17){
    n.lathe(x,y,z,[[.46*r,0],[r,.69*r],[r,.77*r],[r*.89,.77*r],[.58*r,.31*r],[0,.26*r]],celadon,'glaze',10)
  }
  switch(l.use){
    case 'shade':
      basin(m,n,block,2.32,-.96,.49)
      m.box(-2.7,.43,1.04,2.04,.54,.46,oak)
      block(-2.7,1.04,2.04,.46,.7,base)
      for(let i=-2;i<=2;i++)bowl(-2.7+.36*i,.7,1.04)
      break
    case 'gate':
      for(const s of signs){
        const x=s*2.88
        m.lathe(x,base,0,[[.87,0],[.87,.24],[.64,.38],[.58,.84],[.78,.92],[0,.92]],stone,'stone')
        lotus(m,x,1.08,0,1.04)
        block(x,0,1.72,1.72,2.31,base)
      }
      break
    case 'guest':{
      const y=desk(2.68,0,2.12,1.26)
      teaService(n,2.22,y,.21)
      volumes(n,3.17,y,-.13,3,red)
      m.box(-2.7,.39,-.8,2.24,.46,1.46,oak)
      block(-2.7,-.8,2.24,1.46,.62,base)
      for(const s of signs)n.box(-2.7+s*.53,.664,-.8,.94,.093,1.29,0xad8251,'loom')
      break
    }
    case 'walk':
      for(const x of [-5.6,-2.8,2.8,5.6])inscription(m,n,block,x)
      break
    case 'pool':
      for(const s of signs)basin(m,n,block,s*1.58,-1.51,.61)
      break
    case 'north':
      // Suspended wooden fish and striker at the call to meals.
      for(const s of signs){
        m.box(2.59+s*.57,3.18,0,.041,1.69,.041,bronze)
        m.box(2.59+s*.57,3.99,0,.14,.17,l.d,dark)
      }
      for(let j=0;j<12;j++){
        const p=(x,r,k)=>[2.56+x,2.27+r*Math.cos(k*Math.PI/6),r*.63*Math.sin(k*Math.PI/6)]
        for(const [x,a,r,b] of [[-.99,-.64,.04,.29],[-.64,.15,.29,.37],[.15,.81,.37,.12],[.81,1.19,.12,.34]])
          m.quad('wood',oak,p(x,r,j),p(x,r,j+1),p(a,b,j+1),p(a,b,j))
      }
      for(const s of signs)n.box(1.99,2.36,.191*s,.085,.087,.041,dark)
      n.beam([3.16,3.99,.42],[3.16,2.66,.42],.029,.029,bronze)
      n.beam([3.16,2.66,.42],[2.76,2.08,.42],.083,.083,dark,'wood',true)
      n.lathe(2.76,1.97,.42,[[.083,0],[.12,.09],[.086,.17],[0,.21]],bronze,'wood',8)
      block(2.66,.14,2.23,.84,4.1,1.89)
      offering(n,-2.56,desk(-2.56,0),0)
      break
    case 'air':
      for(const x of [-3.8,-1.3,1.55,3.88]){
        for(const s of signs)m.box(x+s*.85,1.37,-1.16,.073,2.42,.09,dark)
        m.box(x,2.46,-1.16,1.97,.084,.097,oak)
        for(let i=-1;i<=1;i++){
          const u=x+i*.49
          m.box(u,1.69,-1.1,.428,1.57,.038,paper,'paper')
          n.box(u,.906,-1.1,.49,.048,.06,bronze)
          for(let k=-2;k<=2;k++)n.box(u+k*.062,1.69,-1.076,.013,1.23,.012,oak)
        }
        block(x,-1.14,1.97,.17,2.58,base)
      }
      break
    case 'bind':{
      const y=desk(2.94,0,3.05,1.4)
      volumes(n,3.88,y,-.19,4,pine)
      n.box(2.42,y+.02,0,1.51,.041,.79,paper,'paper')
      for(let i=0;i<8;i++)n.box(1.84+.159*i,y+.045,0,.022,.015,.77,oak)
      for(let i=0;i<3;i++){
        const x=-3.14+i*.84
        m.box(x,.86,-1.33,.79,1.4,1.4,red)
        n.box(x,1.57,-1.33,.86,.06,1.53,dark)
        volumes(n,x,1.61,-1.13,i+2,pine)
        block(x,-1.33,.84,1.51,1.61,base)
      }
      break
    }
    case 'library':
      casework(m,n,block,5.07,base,.05)
      casework(m,n,block,-4.97,fanStair.deck,-.23)
      for(const s of signs){
        const y=s===1?fanStair.deck:base
        m.box(s*5.67,y+.46,1.44,1.54,.92,1.16,red)
        offering(n,s*5.67,y+.92,1.44)
        block(s*5.67,1.44,1.54,1.16,y+.92,y)
      }
      break
    case 'flowers':
      for(const s of signs){
        const x=s*2.41,y=desk(x,0,1.87,1.09)
        porcelain(n,x,y,0,.234,.68,celadon)
        branch(n,x,y+.59,0,.93,s+23)
        for(const t of signs)bowl(x+.61*t,y,.21)
      }
      break
    case 'drum':
      drum(m,n,block)
      offering(n,-2.64,desk(-2.64,0),0)
      break
    case 'broth':
      for(const s of signs){
        const x=s*2.67
        m.box(x,.53,0,2.09,.74,1.43,stone,'stone')
        m.lathe(x,.89,0,[[.39,0],[.63,.21],[.67,.34],[.58,.36],[.55,.18],[0,.17]],dark,'stone',14)
        n.lathe(x,1.16,0,[[.56,0],[0,0]],paper,'glaze',14)
        block(x,0,2.09,1.43,1.25,base)
        for(let i=-2;i<=2;i++)bowl(x+.4*i,1.1,l.d/2)
      }
      break
    case 'dining':
      for(const s of signs){
        const y=desk(s*2.78,0,1.26,4.38)
        for(const t of signs){
          const x=s*2.78+t*1.03
          m.box(x,.58,0,.47,.14,4.37,oak)
          for(const z of [-1.78,0,1.78])m.box(x,.35,z,.37,.38,.13,dark)
          block(x,0,.47,4.37,.65,base)
          for(let i=-2;i<=2;i++)bowl(s*2.78+t*.36,y,i*.86,.19)
        }
      }
      break
    case 'rice':
      for(const x of [-3.23,-2.21,2.68]){
        m.lathe(x,base,0,[[.43,0],[.55,1.15],[.51,1.27],[.44,1.27],[0,1.17]],oak,'wood',12)
        for(const h of [.31,1.21])n.lathe(x,h,0,[[.47+(h-.31)*.11,0],[.48+(h-.31)*.11,.062]],dark,'wood',12)
        n.lathe(x,1.38,0,[[.46,0],[0,.125]],paper,'stone',12)
        block(x,0,1.1,1.1,1.5,base)
      }
      break
    case 'rest':
      for(const s of signs){
        const x=s*1.59
        m.box(x,.47,-1.63,1.11,.62,.88,oak)
        n.box(x,.83,-1.63,1.16,.13,.93,pine,'loom')
        n.box(x,1.14,-2.04,1.18,.59,.097,dark)
        block(x,-1.63,1.16,.95,1.44,base)
      }
      break
  }
}
