import {elevations} from './southwestRooms.js'
import {rng} from '../craft.js'

// Local X/Z grades fitted to the four existing type-5 sites. The soil
// mesh sits 32 mm below datum. Keep stretches of exposed earth between
// the door, the yard mouth and the worn stone at the end of each shed.
// Each stone is [centre X, centre Z, width, depth, angle]. The approach
// is relative to the door, reaching across the surveyed drip channel.
// Yard seeds start at the first approach stone, independent of any
// repairs to the porch paving. Plant patches give
// [centre X, centre Z, spread X, spread Z, number of clumps].
const paths={
  人字门厦:{
    seed:1398074138,dx:.00031,dz:-.00184,
    approach:[
      [-.42,4.26,.68,.36,-.05],[.35,4.31,.72,.45,.14],[.91,4.22,.29,.19,.32],
      [-.21,4.66,.59,.37,.18],[-.72,4.59,.23,.2,-.54],[-.63,5.01,.38,.23,-.63],
      [.34,4.92,.73,.46,-.03],[-.15,5.36,.56,.32,.08],[.46,5.31,.33,.21,-.38],
      [-.38,5.93,.55,.74,-.11],[.21,5.89,.53,.79,.036],[.61,5.68,.19,.31,.26]
    ],
    stones:[
      [-5.54,4.39,.83,.36,.11],[-4.91,4.46,.32,.34,-.23],[-5.16,4.83,.45,.23,-.1],
      [-5.12,3.03,.81,.34,-.12],[-5.64,2.68,.58,.36,.41],[-5.18,2.39,.24,.2,.15],
      [-5.83,.98,.34,.19,-.47],[-5.42,-1.61,.44,.3,.54],[-5.12,-1.47,.16,.13,.68]
    ],
    plants:[[-3.69,4.31,.24,.15,5],[-.29,4.22,.18,.09,2],[-6.27,3.19,.14,.39,6],
      [-4.34,-2.26,.11,.56,5],[-1.24,-6.77,.44,.15,8],[-2.61,-5.14,.24,.18,3],[4.73,4.25,.43,.31,6]]
  },
  通檐廊:{
    seed:2130741397,dx:-.00065,dz:-.00279,
    approach:[
      [.09,4.29,1.04,.42,.035],[.86,4.24,.37,.28,-.08],[-.59,4.34,.26,.38,.19],
      [-.31,4.79,.66,.4,-.17],[.4,4.69,.57,.29,.16],[-.77,5.05,.32,.21,.47],
      [.14,5.14,.94,.31,-.11],[-.53,5.29,.31,.26,.06],[.17,5.82,1.02,.78,.02],
      [-.6,5.74,.43,.57,-.07],[.77,5.54,.17,.24,-.26]
    ],
    stones:[
      [-10.61,3.93,.53,.29,.62],[-10.09,3.88,.42,.38,-.23],[-10.37,3.51,.8,.32,-.06],
      [-10.88,3.24,.32,.2,.5],[-10.14,3.07,.39,.42,.31],[-10.2,1.92,.23,.12,-.46],
      [-9.54,-1.95,.36,.2,-.54],[-9.17,-2.16,.28,.32,.56],
      [-9.1,-3.83,.54,.4,.33],[-9.85,-3.96,.81,.39,-.07],[-10.6,-3.88,.53,.45,.18],
      [-10.24,-3.48,.47,.31,-.25],[-10.78,-3.37,.26,.21,.64],[-9.58,-3.51,.44,.28,.47],
      [-7.55,1.82,.48,.68,-.07],[-7.61,1.16,.46,.51,.16],[-8.03,1.42,.21,.33,-.16]
    ],
    plants:[[.34,4.37,.33,.16,5],[-11.99,3.8,.41,.15,8],[-8.29,3.72,.59,.13,6],
      [-7.56,.16,.23,.49,7],[-11.54,-4.02,.36,.09,3],[-13.36,1.52,.19,.47,5],[-12.64,2.13,.3,.21,2]]
  },
  竹帘半廊:{
    seed:3239293238,dx:.00191,dz:.00141,
    approach:[
      [-.23,4.24,.71,.3,-.06],[.4,4.34,.38,.43,.27],[-.79,4.29,.27,.34,.12],
      [-.38,4.66,.44,.41,.28],[.01,4.62,.21,.17,-.11],[-1.18,4.48,.16,.14,.18],
      [-.09,5.36,.74,.7,-.09],[.43,5.09,.19,.29,.26],[-.57,5.64,.19,.15,.5]
    ],
    stones:[
      [7.51,1.93,.49,.41,.31],[7.48,2.51,.35,.64,-.08],[7.84,2.21,.24,.22,.39],
      [7.33,.91,.21,.29,-.38],[7.09,-.35,.47,.26,.11],[6.52,-.29,.42,.18,-.21]
    ],
    plants:[[-3.32,4.24,.52,.11,9],[-.22,4.42,.15,.29,4],[7.5,.34,.14,.38,6],
      [6.14,-5.35,.76,.12,9],[4.51,-4.31,.12,.6,4],[5.33,-3.45,.18,.32,3],[8.29,4.47,.28,.17,5]]
  },
  山面窗厦:{
    seed:1525130124,dx:.00183,dz:.00188,
    approach:[
      [-.52,4.35,.52,.48,.05],[.23,4.26,.88,.34,-.03],[.92,4.35,.41,.22,.27],
      [-.06,4.71,.42,.33,-.38],[.52,4.7,.52,.38,.06],[.98,4.73,.24,.19,-.12],
      [-.54,5.11,.42,.62,.13],[.07,5.23,.7,.55,-.04],[.6,5.24,.29,.45,.19]
    ],
    stones:[
      [-8.33,3.61,.58,.37,-.18],[-8.88,3.82,.4,.48,.28],[-8.77,3.32,.29,.32,-.18],
      [-8.29,3.21,.38,.25,-.23],[-8.92,2.48,.32,.21,.6],
      [-8.43,-4.65,.82,.47,.08],[-7.66,-4.73,.59,.34,-.17],[-8.98,-4.58,.24,.4,.25],
      [-8.05,-4.18,.49,.36,-.19],[-8.63,-4.16,.36,.24,.14],[-9.32,-3.83,.35,.2,.47]
    ],
    plants:[[-.17,4.19,.17,.08,4],[-6.16,3.89,.64,.13,8],[-4.53,.61,.11,.48,3],
      [-6.31,-4.72,.61,.08,6],[-5.44,4.52,.24,.23,5],[-5.7,-5.02,.21,.11,2]]
  }
}

const greys=[0x908a7e,0x88857b,0x827e76,0x83796d,0x79776f,0x73736e,0x75736a]
const worn=[0x9d907b,0xafa28d,0x898479,0xb4a594,0x989387,0x9f9687]
const grasses=[0x686637,0x737335,0x626737,0x86814a,0x4e582c]
const uv=p=>[p[0]*.91,p[2]*.91]

function skirt(m,col,lower,upper){
  for(let i=0;i<upper.length;i++){
    const j=(i+1)%upper.length
    m.quad('stone',col,lower[i],lower[j],upper[j],upper[i],[0,0,.35,.12])
  }
}

// Each bay ends at the given X. Its remaining entries are transverse
// joints starting at the wall. A full-depth sill can bridge several
// shorter pieces on either side. Keep the long slabs under the columns.
const paving={
  人字门厦:{
    stone:0x998d7c,chip:.81,
    bays:[[-3.06,3.62],[-.94],[.81,3.43],[1.53,3.43,3.79],[3.19,3.43],[3.94,3.43]],
    skirting:[[],[.12,1.84,3.21]]
  },
  通檐廊:{
    stone:0x939084,chip:-1.72,
    bays:[[-1.72],[-1.04,3.69],[.67],[3.3,3.34],[3.94,3.34]],
    skirting:[[-2.42,-.26],[]]
  },
  竹帘半廊:{
    stone:0x897e6e,chip:-3.04,
    bays:[[-3.04,3.31,3.71],[-1.28,3.61],[-.69,3.61],[.34,3.32,3.61],
      [1.37,3.32],[1.98,3.32,3.78],[2.49,3.78],[3.27,3.39],[3.94,3.39]],
    skirting:[[],[-.48,.61,1.86,2.44,3.06]]
  },
  山面窗厦:{
    stone:0x888477,chip:2.97,
    bays:[[-3.39,3.47],[-2.62,3.47],[-.43],[.98,3.72],[2.97,3.72],[3.94,3.72]],
    skirting:[[-3.22],[.93,2.32]]
  }
}

// Sections run from the back across the tread and down its rounded
// nose. Only the span beside the doorway is hollowed by passing feet.
export function block(m,color,left,right,back,front,top,bed,door,chip,shade){
  const lip=front===4.055,broken=chip&&lip
  const worn=lip&&door>left&&door<right
  const sections=[[left,0,0]]
  if(worn)sections.push([door-.49,0,0],[door-.13,.011,.024],[door+.31,.007,.017],[door+.54,0,0])
  if(broken)sections.push([right-.128,0,0])
  sections.push([right,0,broken?.072:0])
  let prev
  for(const [x,wear,cut] of sections){
    const end=front-cut,high=top-wear,round=lip?.026:.009
    const pts=[[x,bed,back],[x,top,back],[x,high,end-round-wear],
      [x,high-round*.31,end-round*.31],[x,high-round,end],[x,bed,end]]
    if(prev)for(let i=0;i<5;i++){
      const face=[prev[i],prev[i+1],pts[i+1],pts[i]]
      if(i===0)face.push(face.shift())
      const map=face.flatMap(i===1?uv:([u,y,v])=>[u,y-v])
      m.quad('stone',color,...face,map,shade)
    }
    if(x===left||x===right){
      const rim=x===left?[...pts].reverse():pts
      for(const i of [1,3]){
        const side=[rim[i],rim[i+1],rim[i+2],rim[0]]
        m.quad('stone',color,...side,side.flatMap(([,y,v])=>[v,y]),shade)
      }
    }
    prev=pts
  }
}

function apron(m,front,door,half){
  const {stone,bays,skirting,chip}=paving[front]
  // The recessed bedding fills narrow joints. It stops behind the
  // rolled lip so the old step still meets the soil at the same edge.
  block(m,0x807562,-3.926,3.926,3.014,3.994,.096,-.095,null,false,1)
  let left=-3.94
  for(const [right,...cuts] of bays){
    let back=3.01
    for(const end of [...cuts,4.055]){
      const lip=end===4.055
      const shade=door>left&&door<right?1.13:.95+.085*Math.sin(right*4+end*9)
      block(m,stone,left+.003,right-.003,back,end,lip?.119:.111,lip?-.106:.074,door,right===chip,shade)
      back=end+.006
    }
    left=right
  }
  for(const [lo,hi,cuts] of [[-3.93,door-half-.355,skirting[0]],[door+half+.355,3.93,skirting[1]]]){
    let a=lo
    for(const b of [...cuts,hi]){
      block(m,stone,a+.002,b-.002,3.005,3.168,.243,.071,null,false,.81)
      a=b
    }
  }
}

// A chipped edge sinks back into the earth on one side. The uneven
// shoulder and crown, rather than a vertical riser, meet the player.
export function flake(m,rand,x,y,z,w,d,angle,col,dressed=false){
  const c=Math.cos(angle),s=Math.sin(angle),rim=[],bed=[]
  const lift=Math.min(.033,.062*Math.min(w,d)+.007),tilt=rand()*Math.PI*2
  const crown=[x,y+lift,z]
  for(let i=0;i<8;i++){
    const a=(i+rand()*.46)*Math.PI/4
    // Retain a broader, rubbed top on the crossing. Break the corners
    // where old paving meets the earth, keeping the sides below grade.
    const r=dressed?(.448+.052*rand())/(Math.sin(a)**4+Math.cos(a)**4)**.25:.37+.15*rand()
    const u=w*r*Math.sin(a),v=d*r*Math.cos(a)
    const dx=u*c-v*s,dz=u*s+v*c
    const height=dressed?.59+.31*Math.cos(a-tilt)-.38*rand():.14+.52*Math.cos(a-tilt)-.33*rand()
    rim.push([x+dx,y+lift*height,z+dz])
    bed.push([x+dx*1.09,y-.104,z+dz*1.09])
  }
  for(let i=0;i<8;i+=2){
    const points=[crown,rim[i],rim[i+1],rim[(i+2)%8]]
    m.quad('stone',col,...points,points.flatMap(uv))
  }
  skirt(m,col,bed,rim)
}

export function tuft(m,rand,x,y,z,size){
  const count=4+Math.floor(rand()*5)
  for(let i=0;i<count;i++){
    const angle=i*2.4+rand()*.7,c=Math.cos(angle),s=Math.sin(angle)
    const h=size*(.53+rand()*.6),r=size*(.36+rand()*.59),w=.009+.009*rand()
    const at=(t,dy,b)=>[x+r*c*t-s*b,y+dy,z+r*s*t+c*b]
    const a=at(.08,-.067,-w),b=at(.08,-.067,w)
    const p=at(.4,.68*h,-w*.53),q=at(.4,.68*h,w*.53),tip=at(1,h,0)
    const col=grasses[Math.floor(rand()*grasses.length)]
    m.quad('stone',col,a,b,q,p)
    m.quad('stone',col,b,a,p,q)
    m.quad('stone',col,p,q,tip,tip)
    m.quad('stone',col,q,p,tip,tip)
  }
}

export function dressGround(m,front,fine){
  const site=paths[front]
  if(!fine||!site)return
  m.face(0)
  const rand=rng(site.seed),pick=()=>greys[Math.floor(rand()*greys.length)]
  const grade=(x,z)=>-.032+x*site.dx+z*site.dz
  const {door,half}=elevations[front]
  apron(m,front,door,half)
  for(const [offset,z,w,d,angle] of site.approach){
    const x=door+offset
    flake(m,rand,x,grade(x,z),z,w,d,angle,worn[Math.floor(rand()*worn.length)],true)
  }
  for(const [x,z,w,d,angle] of site.stones)
    flake(m,rand,x,grade(x,z),z,w,d,angle,pick())
  for(const [x,z,rx,rz,n] of site.plants){
    const scale=.08+rand()*.125
    for(let i=0;i<n;i++){
      const u=x+rx*(rand()*2-1),v=z+rz*(rand()*2-1)
      tuft(m,rand,u,grade(u,v),v,scale*(.49+rand()*.62))
    }
    // Chips collect in the gaps of some clumps. Most patches
    // have only plants, leaving the centre of the court uncluttered.
    if(rand()>.47)continue
    const chips=1+Math.floor(rand()*5)
    for(let i=0;i<chips;i++){
      const u=x+rx*(rand()*2-1),v=z+rz*(rand()*2-1),w=.057+.116*rand()
      flake(m,rand,u,grade(u,v),v,w,w*(.53+.3*rand()),rand()*Math.PI,pick())
    }
  }
}
