import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'

const sides=[-1,1],tar=0x422b23,oak=0x795039,elm=0xa8764c,red=0x8d3826,hemp=0xc09a62

// Sections run aft to forward in metres relative to the waterplane.
// The sole meets the flared sides below the rail. Close both the exposed
// inside faces and the rising ends of the well, including the step up aft.
function shell(m,sections,flat,trim,fine){
  const point=([x,keel,rail,beam],s,t)=>[x,keel+(rail-keel)*t,s*beam*(flat+(1-flat)*t)]
  const sole=(p,s)=>point(p,s,(p[4]-p[1])/(p[2]-p[1]))
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    m.quad('wood',i%2?elm:0x976741,sole(a,1),sole(b,1),sole(b,-1),sole(a,-1))
    m.quad('wood',tar,point(a,-1,0),point(b,-1,0),point(b,1,0),point(a,1,0))
    for(const s of sides){
      const l=s>0?a:b,r=s>0?b:a
      for(const [t,u,color] of [[0,.38,tar],[.38,.74,oak],[.74,.91,elm],[.91,1,trim]]){
        m.quad('wood',color,point(l,s,t),point(r,s,t),point(r,s,u),point(l,s,u))
      }
      m.quad('wood',oak,sole(r,s),sole(l,s),point(l,s,1),point(r,s,1))
      m.beam(point(l,s,1),point(r,s,1),.094,.084,tar)
      m.beam(point(l,s,.74),point(r,s,.74),.048,.065,trim)
      if(fine){
        m.beam(sole(l,s),point(l,s,1),.076,.074,tar)
        m.beam(point(l,s,.43),point(r,s,.43),.043,.042,tar)
      }
    }
    if(fine)m.beam(sole(a,1),sole(a,-1),.023,.018,tar)
  }
  for(const s of sides){
    const p=s<0?sections[0]:sections.at(-1)
    m.quad('wood',oak,point(p,s,0),point(p,-s,0),point(p,-s,1),point(p,s,1))
    m.quad('wood',tar,sole(p,-s),sole(p,s),point(p,s,1),point(p,-s,1))
    m.box(p[0],p[2],0,.086,.12,2*p[3]+.14,trim)
  }
}

// A blunt, flat-bottomed barge. Two arched mat hatches are battened
// down, the forward hold exposes the cinched mouths of the sacks.
export function grainBarge(art,fine){
  const m=meshWriter(art)
  shell(m,[
    [-5.6,.04,.776,.73,.72],[-5.25,-.24,.92,.92,.871],[-4.12,-.46,.91,1.1,.871],
    [-3.92,-.49,.86,1.16,.42],[-2.8,-.5,.8,1.19,.42],[0,-.5,.78,1.19,.42],
    [2.8,-.5,.8,1.19,.42],[3.92,-.49,.86,1.16,.42],[4.33,-.32,.97,1.07,.88],
    [5.08,-.06,1.16,.84,1.07],[5.6,.41,1.38,.62,1.3]
  ],.82,red,fine)
  for(const s of sides){
    m.box(0,.753,s*.93,7.76,.67,.09,oak)
    m.box(0,1.087,s*.93,7.86,.084,.15,tar)
    m.box(0,.803,s*1.065,7.86,.091,.19,elm)
    for(const x of [-3.84,-1.28,1.28,3.84]){
      m.box(x,.829,s*1.021,.109,.82,.092,red)
      if(s>0)m.box(x,.771,0,.117,.7,1.8,oak)
    }
    m.box(4.65,1.18,s*.52,.138,.58,.144,tar)
    m.box(4.65,1.424,s*.52,.28,.084,.16,elm)
  }
  for(const x of [-2.56,0]){
    const arch=(u,t)=>[x+u,1.126+.765*Math.cos(t*Math.PI/2),.99*t]
    for(let i=-4;i<4;i++){
      const a=i/4,b=a+.25
      m.quad('reed',i%2?0xbf924e:0xd1a869,arch(-1.25,a),arch(-1.25,b),arch(1.25,b),arch(1.25,a))
      for(const s of sides){
        const u=s*1.245
        m.quad('reed',oak,[x+u,1.083,.99*a*s],arch(u,a*s),arch(u,b*s),[x+u,1.083,.99*b*s])
        m.beam(arch(u,a),arch(u,b),.068,.065,tar)
        if(fine)m.beam(arch(.7*s,a),arch(.7*s,b),.045,.049,oak)
      }
    }
    for(const s of sides)for(const dir of sides){
      m.beam(arch(1.24*dir,s),[x+dir*1.28,.81,1.15*s],.048,.043,hemp,'reed')
    }
  }
  for(let row=0;row<4;row++)for(let j=-1;j<=1;j++){
    const x=1.66+row*.6,z=j*.58,h=.8+.09*Math.sin(row*5+j)
    const sack=fine?[[.24,0],[.298,.21],[.29,.62],[.24,h],[.068,h+.093],[.114,h+.19],[0,h+.21]]:
      [[.26,0],[.29,.64],[.062,h+.11],[0,h+.16]]
    m.lathe(x,.42,z,sack,(row+j)%2?0xdbc392:hemp,'reed',fine?9:6)
    if(fine)m.lathe(x,.42+h,z,[[.099,.07],[.095,.124]],tar,'reed')
  }
  return m.finish('汴河·三舱漕船')
}

// Pale heartwood and dark bark rings separate the cut ends.
// The raft itself is a row of floating logs, with a second load in cradles.
function pole(m,a,b,y,z,r,color,fine,exposed){
  const n=fine?10:6,point=(x,i,k=1)=>{
    const t=2*Math.PI*i/n
    return [x,y+r*k*Math.cos(t),z+r*k*Math.sin(t)]
  }
  for(let i=0;i<n;i++){
    m.quad('wood',color,point(a,i),point(a,i+1),point(b,i+1),point(b,i))
    // Short raised nodes on the exposed arc of the bamboo. The lower
    // faces and buried culms stay plain.
    if(fine&&exposed!==undefined){
      const t=(i+.5)*2*Math.PI/n
      if((exposed===0?Math.cos(t):exposed*Math.sin(t))>.3){
        for(let x=a+.46;x<b-.1;x+=1.45){
          m.quad('wood',hemp,point(x,i,1.052),point(x,i+1,1.052),point(x+.037,i+1,1.052),point(x+.037,i,1.052))
        }
      }
    }
    for(const x of [a,b]){
      const j=x===a?i+1:i,k=x===a?i:i+1
      if(fine)m.quad('wood',tar,point(x,j),point(x,k),point(x,k,.82),point(x,j,.82))
      const c=[x,y,z],size=fine?.82:1
      m.quad('wood',hemp,point(x,j,size),point(x,k,size),c,c)
    }
  }
}

export function timberRaft(art,fine){
  const m=meshWriter(art)
  for(let i=-3;i<=3;i++){
    pole(m,-5.63+.066*Math.abs(i),5.63-.09*Math.abs(i),-.025,.34*i,.168,i%2?oak:0x60412b,fine)
  }
  for(const x of [-4.99,-4.18,-3.18,-.11,2.96,4.82]){
    m.box(x,.204,0,.178,.136,2.41,elm)
    for(const s of sides){
      for(const dx of [-.052,.052]){
        m.beam([x+dx,.286,s*.81],[x+dx,.286,s*1.16],.032,.036,hemp,'reed')
        m.beam([x+dx,.286,s*1.16],[x+dx,-.085,s*1.207],.032,.036,hemp,'reed')
      }
      if(x< -4)m.box(x,.477,s*.55,.126,.437,.138,tar)
    }
  }
  for(const s of sides)m.box(-4.596,.732,s*.55,1.47,.092,.121,oak)
  for(let j=0;j<6;j++)m.box(-5.217+j*.248,.822,0,.239,.098,1.48,j%3?elm:oak)
  // Stagger the bundle ends. Rest each successive tier in the gaps below.
  for(let j=0;j<4;j++)for(let i=0;i<8-j;i++){
    const z=(i-(7-j)/2)*.226
    const exposed=j===3?0:i===0?-1:i===7-j?1:undefined
    pole(m,-3.71+j*.125+.093*Math.sin(i*4),4.56-j*.32-.091*Math.cos(i*3),
      .383+j*.196,z,.112,[0x93854b,0x77713c,0xb19756][(i+j)%3],fine,exposed)
  }
  for(const x of [-3.18,-.11,2.96]){
    m.box(x,1.133,0,.098,.102,1.28,oak)
    for(const s of sides){
      m.box(x,.58,s*.963,.114,1.026,.1,tar)
      for(const dx of [-.072,.072]){
        const u=x+dx
        m.beam([u,1.195,0],[u,1.195,.66*s],.044,.046,hemp,'reed')
        m.beam([u,1.195,.66*s],[u,.254,1.064*s],.044,.046,hemp,'reed')
      }
      if(fine)for(let j=0;j<3;j++)m.box(x,.74+j*.049,.963*s,.144,.038,.14,hemp,'reed')
    }
  }
  return m.finish('汴河·束竹木排')
}

// Seated travellers are part of the same batches as their benches.
function traveller(m,x,z,robe,hat,fine){
  const skin=0xb47551,hair=0x342423,n=fine?10:6
  m.lathe(x,.65,z,[[.234,0],[.168,.238],[.226,.49],[.159,.588],[.065,.62]],robe,'wood',n)
  m.lathe(x,.891,z,[[.178,0],[.193,.062]],tar,'wood',n)
  m.lathe(x,1.229,z,[[.061,0],[.074,.083],[.112,.145],[.098,.293],[.044,.326]],skin,'wood',n)
  m.lathe(x-.018,1.45,z,[[.119,0],[.11,.09],[.067,.125],[0,.135]],hair,'wood',n)
  if(hat)m.lathe(x,1.53,z,[[0,0],[.321,-.054],[.319,-.037],[.053,.153],[0,.159]],hemp,'reed',n)
  else m.lathe(x-.061,1.55,z,[[.051,0],[.082,.081],[.048,.132],[0,.14]],hair,'wood',n)
  for(const s of sides){
    const v=z+s*.108
    m.beam([x,.745,v],[x+.37,.697,v],.211,.197,robe,'wood',true)
    m.beam([x+.37,.697,v],[x+.431,.299,v],.176,.164,tar,'wood',true)
    m.box(x+.487,.272,v,.262,.077,.146,hair)
    m.beam([x,1.151,z+s*.184],[x+.099,.908,z+s*.234],.148,.16,robe,'wood',true)
    m.beam([x+.099,.908,z+s*.234],[x+.324,.887,v],.181,.164,robe,'wood',true)
    m.box(x+.354,.894,v,.107,.081,.087,skin)
    if(fine){
      m.beam([x+.136,1.211,v],[x+.194,1.002,z-s*.097],.023,.039,hemp)
      m.box(x+.106,1.426,z+s*.043,.015,.013,.024,hair)
    }
  }
}

export function openFerry(art,fine){
  const m=meshWriter(art)
  shell(m,[
    [-4.15,.016,.678,.48,.63],[-3.76,-.24,.81,.71,.77],[-2.81,-.38,.8,.916,.77],
    [-2.57,-.398,.742,.97,.234],[-1.72,-.402,.64,1.024,.234],[-.75,-.413,.59,1.048,.234],
    [.37,-.42,.584,1.05,.234],[1.35,-.39,.62,1.032,.234],[2.35,-.32,.78,.952,.234],
    [2.61,-.281,.852,.9,.732],[3.19,-.16,1.04,.71,.954],[3.76,.143,1.291,.424,1.22],
    [4.15,.624,1.52,.154,1.46]
  ],.56,0x416061,fine)
  for(const x of [-1.94,-.81,.32,1.45]){
    for(const s of sides){
      m.box(x,.417,s*.59,.196,.37,.112,tar)
      m.box(x,.73,s*.933,.087,.61,.082,red)
    }
    m.box(x,.602,0,.374,.096,1.88,elm)
  }
  for(const s of sides){
    const z=.933*s
    m.beam([-1.98,1.012,z],[1.49,1.012,z],.092,.073,tar)
    m.beam([-1.98,.841,z],[1.49,.841,z],.049,.048,elm)
    m.beam([2.61,.87,.79*s],[4.15,1.51,.15*s],.084,.073,red)
    // The two silk centres coincide with the small-boat reflection lights.
    m.face(s>0?0:2,1.35,0)
    m.box(0,1.333,.676,.075,1.384,.077,oak)
    m.beam([0,1.712,.676],[0,2.017,.892],.053,.052,tar)
    silkLamp(m,0,2.034,.979,.76)
    m.face(0)
  }
  traveller(m,-1.94,-.374,0x536e70,true,fine)
  traveller(m,-.81,.419,0xad5a3a,false,fine)
  traveller(m,.32,-.35,0x766345,false,fine)
  for(const z of [-.35,.35]){
    m.lathe(1.45,.65,z,[[.138,0],[.203,.054],[.226,.336],[.184,.4],[0,.42]],hemp,'reed',fine?12:7)
    for(const [y,r] of [[.724,.208],[.968,.227]])m.lathe(1.45,y,z,[[r-.013,0],[r,.008],[r,.026],[r-.013,.033]],oak,'reed')
    m.beam([1.45,1.011,z-.19],[1.45,1.287,z],.031,.032,tar)
    m.beam([1.45,1.287,z],[1.45,1.011,z+.19],.031,.032,tar)
  }
  return m.finish('汴河·敞舱客渡')
}
