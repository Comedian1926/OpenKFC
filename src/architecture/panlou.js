import {meshWriter} from './mesh.js'
// Local +Z is the market street. The two flights rise east along the
// north wall. Both landings have to stay clear on the narrower top floor.
import {hanging,porcelain,table,teaService} from './shops.js'
import {lineStoreys,split,endBeams} from './storeyLining.js'
import {silkLamp} from './silkLamp.js'

const sides=[-1,1],ink=0x422820,oak=0x70422d,elm=0xaa7149,red=0x813929,gold=0xc2954f
const silk=[0xa64a36,0x47716c,0xca9a51,0x735472]
const rear=-2.48,half=1,span=6,steps=20,run=span/steps
const floor=[.24,4.2335,8.2335]
const stands=[
  [0,-4.55,1.84,3.1,1.19,'silk'],[0,4.6,1.96,3.28,1.24,'scroll'],
  [0,6.94,-2.94,1.95,.95,'stock'],
  [1,-4.42,1.73,2.68,1.24,'feast'],[1,4.42,1.73,2.68,1.24,'feast'],
  [1,0,-.54,2.48,.78,'wine'],[2,-3.36,1.48,2.38,1.08,'tea'],
  [2,2.86,1.48,2.64,1.18,'scroll']
]
function plan(i){
  const scale=.885**i
  return [17*scale,11*scale]
}
const flight={x:-span/2,z:rear,dx:1,dz:0,steps,run,half}
function deck(i,emit){
  const [w,d]=plan(i)
  const [below]=plan(i-1)
  split(Math.max(w+1.72,below),d+1.72,flight,emit)
}

// Attach after archive decoding so each live room has its own visibility
// witness. The upper lining also closes the gap behind the eave beam.
export function linePanlou(group,materials){
  const levels=floor.map((y,i)=>{
    const [w,d]=plan(i)
    return {floor:y,eave:i*4+3.83,w,d,flight:i?flight:null,reveal:i?0:1.31}
  })
  lineStoreys(group,materials,levels,'潘楼',1.56,2.61)
  const service=meshWriter(materials)
  for(const [i,x,z,,,kind] of stands){
    if(kind==='scroll')scrollTools(service,x,floor[i]+.756,z,i===0)
    if(kind==='feast'||kind==='tea')placeSides(service,x,floor[i]+.756,z,kind==='tea')
  }
  const dishes=service.finish('潘楼·案头陈设')
  for(const mesh of dishes.children)mesh.castShadow=false
  group.add(...dishes.children)
}

// The painted sheet spans ±.94 m. Use the free left margin for tools,
// keeping the bound volumes on the right and both rollers unobstructed.
function scrollTools(m,x,y,z,shop){
  const layer='detail:glaze',jade=0x8eafa3,slate=0x343637
  const a=x-(shop?1.29:1.14)
  const round=(u,v,profile,color)=>m.lathe(u,y,v,profile,color,layer,12)
  if(shop){
    // Open cinnabar paste pot, inverted lid and a carved seal on a lacquer tray.
    m.box(a,y+.016,z,.42,.032,.81,red,layer)
    for(const s of sides)m.box(a+s*.197,y+.042,z,.026,.02,.81,gold,layer)
    round(a,z+.24,[[.075,.032],[.107,.068],[.109,.102],[.095,.102],[.092,.082]],jade)
    round(a,z+.24,[[.093,.082],[.063,.094],[0,.092]],0xcc3419)
    round(a,z,[[.033,.032],[.108,.067],[.095,.073],[.067,.048],[0,.048]],jade)
    m.box(a,y+.082,z-.24,.12,.1,.12,0xd4ae78,layer)
    round(a,z-.24,[[.05,.132],[.029,.153],[.041,.18],[.028,.205],[0,.209]],gold)
  }else{
    // Ink pool and stick, with the brush supported clear of the grinding surface.
    round(a,z-.24,[[.113,0],[.133,.043],[.13,.065],[.102,.065],[.093,.045]],slate)
    round(a,z-.24,[[.094,.045],[0,.045]],0x10151a)
    m.box(a,y+.018,z,.18,.036,.046,0x272120,layer)
    for(const s of sides)m.box(a+s*.055,y+.037,z,.012,.002,.036,gold,layer)
    for(const v of [.15,.35])m.box(a,y+.028,z+v,.18,.056,.041,jade,layer)
    m.beam([a,y+.068,z+.046],[a,y+.068,z+.405],.024,.024,elm,layer,true)
    m.beam([a,y+.068,z+.405],[a,y+.068,z+.49],.018,.018,ink,layer,true)
  }
  for(const s of sides){
    const u=x+s*.79,v=z+s*.26
    m.box(u,y+.022,v,.067,.032,.282,shop?gold:jade,layer)
    for(const t of sides)m.box(u,y+.04,v+t*.105,.059,.004,.012,ink,layer)
  }
}

// Five small fruit dishes and five vegetable dishes at the dining tables.
// Keep clear of the tea tray, paired bowls, bottles and the edge of the runner.
function placeSides(m,x,y,z,tea){
  const layer='detail:glaze'
  const places=tea?[[.47,0]]:[[.49,0],[.365,.46],[.365,-.46],[1.085,.26],[1.085,-.26]]
  const fruit=[0xc75029,0xe3aa43,0x9a3921,0xb3b64a,0x713126]
  const greens=[0x678f3b,0xe1c67e,0x8baf48,0xc29a58,0x578252]
  for(const side of sides)for(const [j,[u,v]] of places.entries()){
    const a=x+side*u,b=z+v,round=tea||side===Math.sign(x)
    m.lathe(a,y,b,[[.058,0],[.059,.01],[.094,.027],[.114,.048,.04],
      [.108,.052,.04],[.075,.026],[.058,.02],[0,.02]],tea?0xa3caba:0xe4dece,layer,16)
    for(let k=0;k<3;k++){
      const t=j+side+k*2*Math.PI/3,h=a+.037*Math.cos(t),l=b+.037*Math.sin(t)
      const shade=(round?fruit:greens)[(j+k+(x>0?1:0))%5]
      if(round)m.lathe(h,y+.02,l,[[.012,0],[.03,.018],[.031,.039],[.019,.054],[0,.048]],shade,layer,8)
      else for(let n=0;n<3;n++)m.lathe(h+n*.003,y+.02+n*.011,l,
        [[.027,0],[.028,.011],[0,.011]],shade,layer,8)
    }
  }
}
function fittings(emit){
  for(const [i,x,z,w,d,kind] of stands){
    emit(i,x,z,w,d,kind==='stock'?1.93:1.05)
    if(kind==='feast'||kind==='tea')for(const s of sides)emit(i,x,z+s*1.08,w-.36,.39,.48)
  }
}

export function panlouContacts(x,z,roof,obstacle){
  const add=(a,b,...rest)=>obstacle(x+a,z+b,...rest)
  add(0,0,...plan(2),roof.eave+roof.rise,11.57,roof)
  add(0,0,17.515,11.515,floor[0])
  add(0,6.042,5.25,.52,.11)
  add(0,5.5,3.1,.28,2.61,2.53)
  for(const [i,y] of floor.entries()){
    const [w,d]=plan(i),top=i*4+3.98
    add(0,.14-d/2,w,.34,top,y)
    if(i)add(0,d/2-.14,w,.34,top,y)
    for(const s of sides){
      add(s*(w/2-.14),0,.34,d,top,y)
      if(!i){
        add(s*5.025,5.36,6.95,.34,top,y)
        add(s*1.51,4.79,.18,1.22,2.59,y)
      }
      for(const b of [-1.1,3.4])add(s*1.86,b,.33,.33,top,y)
    }
    if(!i)continue
    const low=floor[i-1]
    deck(i,(a,b,u,v)=>add(a,b,u,v,y,i*4-.0345))
    for(let k=0;k<steps;k++)add(-3+(k+.5)*run,rear,run,2*half,low+(y-low)*(k+1)/steps,low+(y-low)*k/steps)
    for(const s of sides)add(0,rear+s*half,span,.12,y+1,low)
  }
  add(-3,rear,.12,2*half,floor[2]+1,floor[2])
  for(const i of [0,2])add(0,i?-.33:-1.26,3.37,.13,floor[i]+2.5,floor[i])
  fittings((i,a,b,w,d,h)=>add(a,b,w,d,floor[i]+h,floor[i]))
}

function stair(m,i,y){
  const low=floor[i-1],rise=(y-low)/steps
  deck(i,(x,z,w,d)=>{
    m.box(x,i*4+.082,z,w,.233,d,ink)
    const n=Math.ceil(d/.31)
    for(let j=0;j<n;j++)m.box(x,y-.0395,z+((j+.5)/n-.5)*d,w,.079,d/n-.002,j%3?oak:0x82573b)
  })
  for(let k=0;k<steps;k++){
    const x=-3+(k+.5)*run,h=low+(k+1)*rise
    m.box(x,h-rise/2,rear,run,rise,2*half,oak)
    m.box(x-.018,h-.027,rear,run+.036,.054,2*half,elm)
    m.box(x-.138,h+.002,rear,.023,.004,1.94,gold)
  }
  for(const s of sides){
    const z=rear+s*half
    m.beam([-3,low,z],[3,y,z],.16,.14,ink,'wood',true)
    m.beam([-3,low+.98,z],[3,y+.98,z],.116,.123,red,'wood',true)
    m.box(0,y+.98,z,6,.103,.11,red)
    m.box(0,y+.087,z,6,.12,.12,elm)
    for(let k=0;k<=steps;k++){
      const x=-3+k*run,w=k%5?.048:.116
      for(const base of [y,low+rise*k]){
        if(k===0&&base===low&&i===2)continue
        m.box(x,base+.51,z,w,1.02,w,oak)
        if(!(k%5))m.box(x,base+1.04,z,.13,.052,.13,gold)
        if(k===steps)break
      }
    }
  }
  if(i===2){
    m.box(-3,y+.98,rear,.11,.103,2,red)
    for(let j=-4;j<=4;j++)m.box(-3,y+.5,rear+j*.2,.052,.98,.052,oak)
  }
}

function display(m,i,x,z,w,d,kind){
  const y=floor[i],top=table(m,x,y,z,w,d,kind==='feast'||kind==='tea')
  if(kind==='silk'){
    for(let j=0;j<4;j++){
      const a=x+(j-1.5)*.71
      hanging(m,a,y+2.62,z-.46,.63,1.48+j%2*.24,j)
      for(let k=0;k<3-j%2;k++)m.box(a,top+.046+k*.092,z+.14,.59,.09,.69,silk[(j+k)%4],'loom')
    }
    for(const s of sides)m.box(x+s*1.49,y+1.31,z-.46,.096,2.62,.096,oak)
    m.box(x,y+2.66,z-.46,3.08,.099,.112,elm)
  }else if(kind==='scroll'){
    m.quad('scroll',0xfff5df,[x-.94,top+.006,z+.45],[x+.94,top+.006,z+.45],
      [x+.94,top+.006,z-.45],[x-.94,top+.006,z-.45],[.01,.67,.99,.994])
    for(const s of sides)m.box(x+s*.94,top+.028,z,.059,.058,1.04,ink)
    for(let j=0;j<3;j++)m.box(x+w/2-.18,top+.035+j*.067,z,.24,.065,.79,j%2?0x415863:0xcdb687)
  }else if(kind==='stock'){
    for(const s of sides)m.box(x+s*.92,y+1.33,z,.084,1.2,.89,oak)
    for(let j=0;j<3;j++){
      const h=top+j*.38
      m.box(x,h+.032,z,1.88,.064,.92,elm)
      for(let k=0;k<5;k++)m.box(x+(k-2)*.337,h+.18,z,.309,.228,.7,silk[(k+j)%4],'loom')
    }
  }else if(kind==='wine'){
    for(let j=-2;j<=2;j++)porcelain(m,x+j*.47,top,z,.185,.41,j%2?0x8c522e:0x536352)
  }else{
    teaService(m,x,top+.009,z)
    for(const s of sides){
      porcelain(m,x+s*.83,top,z,.123,i===1?.34:.18,i===1?0x97452c:0x83aca0)
      const b=z+s*1.08
      m.box(x,y+.43,b,w-.36,.1,.39,elm)
      for(const t of sides){
        m.box(x+t*(w/2-.4),y+.19,b,.136,.38,.31,oak)
        m.lathe(x+t*.57,top,b-s*.76,[[.06,0],[.112,.072],[.096,.081],[0,.046]],0xc7c4ad,'detail:stone',10)
      }
    }
  }
}

export function panlou(m){
  m.face(0)
  for(const [i,y] of floor.entries()){
    const [w,d]=plan(i),ceil=i*4+3.72
    if(i)stair(m,i,y)
    if(i+1<floor.length)endBeams(m,w,d,i*4)
    if(i===2)m.box(0,ceil-.05,0,w,.2,d,oak)
    for(const b of [-1.1,3.4]){
      m.box(0,ceil-.13,b,w-.3,.27,.23,ink)
      for(const s of sides){
        const a=s*1.86
        m.lathe(a,y,b,[[.175,0],[.175,.1],[.14,.19],[.123,ceil-y-.21]],red)
        m.box(a,ceil-.34,b,.52,.18,.4,elm)
        m.beam([a,ceil-.95,b],[a+s*.64,ceil-.2,b],.115,.125,oak)
      }
    }
    for(const s of sides){
      m.box(s*1.86,ceil-.16,1.15,.21,.25,4.5,oak)
      silkLamp(m,s*3.15,ceil-.26,-1.1,.86)
    }
    if(i!==1){
      const z=i?-.33:-1.26
      m.box(0,y+1.47,z,3.37,2.06,.103,ink)
      m.panel('scroll',0,y+1.47,z+.055,3.19,1.86,0xfff3dd,[.015,.669,.982,.995])
      for(const s of sides)m.box(s*1.58,y+.24,z,.14,.48,.13,oak)
    }
  }
  for(const stand of stands)display(m,...stand)
}
