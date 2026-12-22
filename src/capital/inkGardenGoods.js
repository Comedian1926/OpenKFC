import {table,teaService,branch} from '../architecture/shops.js'
import {apron} from '../architecture/joinery.js'

const oak=0x553125,elm=0x965e3a,bamboo=0xc9a366,ink=0x273635,silk=0xf1dfb7
const jade=0x547b6d,indigo=0x416278,red=0xb44832,stone=0x968e7c,both=[-1,1]

// Stretched silk, a bent bamboo rim and handle. Build the bird from
// overlapping washes in the plane of the silk, the blossom from cut petals.
function fan(m,n,x,y,z,r,variant){
  function oval(out,a,b,u,v,k,colour,layer='wood'){
    const p=i=>[x+r*(a+u*Math.cos(i*Math.PI/10)),y+r*(b+v*Math.sin(i*Math.PI/10)),z+k]
    const center=[x+r*a,y+r*b,z+k]
    for(let i=0;i<20;i++){
      out.quad(layer,colour,center,p(i),p(i+1),p(i+1))
      if(k===0)out.quad(layer,bamboo,center,p(i+1),p(i),p(i))
    }
  }
  oval(m,0,0,1,1,0,bamboo)
  oval(m,0,0,.937,.937,.004,variant===1?0xe3c9a2:silk,'paper')
  m.box(x,y-r*1.31,z,r*.102,r*.86,.039,elm)
  for(const a of [1.04,1.65])n.box(x,y-r*a,z,r*.128,r*.085,.047,bamboo)
  const s=variant%2?1:-1
  const p=(a,b)=>[x+s*a*r,y+b*r,z+.009]
  for(const [a,b,u,v] of [[-.78,-.44,-.1,-.21],[-.1,-.21,.63,-.41],[-.55,-.36,-.51,.43],[-.52,.06,-.8,.29]])
    n.beam(p(a,b),p(u,v),.015,r*.038,ink)
  for(const [a,b] of [[-.5,.45],[-.78,.29],[-.46,.08],[.58,-.42]]){
    for(let i=0;i<5;i++){
      const t=i*2*Math.PI/5
      oval(n,s*a+.076*Math.cos(t),b+.076*Math.sin(t),.054,.053,.015,variant===2?0xc99440:red)
    }
    oval(n,s*a,b,.053,.053,.019,bamboo)
  }
  oval(n,s*.16,-.022,.29,.218,.014,variant===1?indigo:jade)
  oval(n,-s*.028,.17,.133,.144,.019,ink)
  oval(n,-s*.066,.209,.032,.032,.022,silk)
  const tip=p(-.32,.131)
  n.quad('wood',ink,p(-.118,.23),p(-.117,.115),tip,tip)
  n.beam(p(.34,-.046),p(.76,.14),.018,.056,ink)
  n.box(x+.64*r,y+.48*r,z+.012,r*.085,r*.138,.012,red)
}

function easel({m,n,block},u,y,v,variant){
  const x=0,z=0
  for(const out of [m,n])out.face(1,u,v)
  for(const t of both){
    m.box(x+t*.89,y+1.32,z,.105,2.64,.116,oak)
    m.box(x+t*.89,y+.08,z,.21,.16,.83,elm)
    m.box(x,y+1.49+t*1.03,z,2,.084,.111,elm)
    for(let j=-3;j<=3;j++)n.box(x+j*.23,y+1.49+t*.92,z,.016,.24,.022,bamboo)
  }
  m.box(x,y+1.49,z,1.69,1.8,.046,variant===2?jade:indigo)
  fan(m,n,x,y+1.68,z+.059,.69,variant)
  for(const out of [m,n])out.face(0)
  block(u,v,.83,2,y+2.64,y)
}

function tools(n,x,y,z,pigments){
  n.box(x,y+.013,z,1.41,.026,.73,silk)
  n.box(x+.41,y+.049,z+.1,.35,.054,.29,ink)
  for(let j=0;j<4;j++){
    const a=x-.53+j*.238
    if(pigments){
      n.lathe(a,y+.026,z-.16,[[.046,0],[.106,.056],[.108,.074],[.091,.07]],silk,'glaze',10)
      n.lathe(a,y+.085,z-.16,[[.094,0],[0,.003]],[indigo,jade,red,ink][j],'glaze',10)
    }
    n.beam([a,y+.039,z+.04],[a+.29,y+.039,z+.22],.024,.024,elm)
    n.beam([a+.29,y+.039,z+.22],[a+.367,y+.039,z+.264],.032,.028,ink)
  }
  n.lathe(x+.84,y,z,[[.098,0],[.098,.29],[.076,.29],[.074,.052]],jade,'glaze',12)
  for(let i=-2;i<=2;i++){
    const p=[x+.84+i*.065,y+.49,z+i*.023]
    n.beam([x+.84,y+.064,z],p,.024,.026,bamboo)
    n.beam(p,[p[0]+i*.012,y+.57,p[2]],.029,.034,ink)
  }
}

export function furnish(work,l){
  const {m,n,block}=work,{key,deck:[base,upper]}=l
  function desk(x,y,kind){
    const h=table(m,x,y,0,2.12,1.24)
    if(kind==='tea')teaService(n,x,h,0)
    else if(kind==='qin'){
      m.box(x,h+.059,0,.42,.117,1.19,ink)
      for(let i=-3;i<=3;i++)n.box(x+i*.042,h+.124,0,.009,.011,1.16,bamboo)
      for(let i=-5;i<=5;i++)n.box(x-.181,h+.122,i*.098,.022,.015,.023,silk)
    }else tools(n,x,h,0,kind==='colour')
    block(x,0,2.12,1.24,h+(kind==='tea'?.29:kind==='qin'?.14:.52),y)
  }
  // A display fixed to the back of each sales counter, with its face to
  // the lane. The freestanding easel inside faces the entrance path.
  if(key==='gate'||key==='porch'){
    const x=key==='gate'?-l.pitch:0,z=l.d/2
    const t=key==='gate'?1:-1
    for(const out of [m,n])out.face(t===1?0:2,x,t*z)
    for(let i=-1;i<=1;i++){
      const a=i*.822,y=1.71+(i===0?.18:0)
      m.box(a,1.13,0,.27,.15,.17,oak)
      m.box(a,1.32,0,.045,.41,.058,elm)
      fan(m,n,a,y,.022,.354,i+1)
    }
    for(const out of [m,n])out.face(0)
    block(x,t*z,2.45,.18,2.26,1.04)
    if(key==='gate')easel(work,-3.18,base,0,1)
    else for(const s of both){
      block(s*3.2,-1.29,1.06,.33,2.63,base)
      for(let i=0;i<8;i++){
        const a=3.2*s+i*.097-.35
        m.beam([a,base,-1.17],[a+i*.026,2.22+i*.055,-1.43],.059,.059,bamboo)
      }
    }
  }
  if(key==='colour'||key==='study'){
    const x=key==='colour'?-2.42:-2.17
    desk(x,base,key)
    desk(-x,base,'tea')
  }
  if(key==='study'){
    // Built-in book bays make a narrower reading recess behind the desks.
    for(const t of both){
      const x=t*2.24
      for(const u of both)m.box(x+u*1.04,1.61,-2.48,.114,2.9,1.08,oak)
      for(let i=0;i<5;i++){
        const y=base+.23+i*.628
        m.box(x,y,-2.48,2.12,.086,1.04,elm)
        if(i===4)break
        for(let j=-1;j<=1;j++){
          const h=.14+.063*((i+j+3)%4)
          n.box(x+j*.61,y+.043+h/2,-2.42,.548,h,.78,i%2?indigo:jade)
          n.box(x+j*.61,y+.043+h/2,-2.025,.42,h*.67,.024,silk)
        }
      }
      block(x,-2.48,2.2,1.08,3.06,base)
    }
  }
  if(key==='model'||key==='frame'){
    const x=key==='model'?2.83:2.71
    easel(work,-x,base,0,key==='model'?0:2)
    if(key==='model')desk(x,base,'ink')
    else{
      for(const out of [m,n])out.face(3,x,0)
      for(const t of both){
        m.box(t*.99,1.51,0,.087,2.7,.086,elm)
        m.box(t*.99,.23,0,.18,.14,.81,oak)
        m.box(0,1.56+t*1.11,0,2.21,.092,.099,oak)
        for(let i=-5;i<=5;i++)n.box(t*.9,1.56+i*.17,0,.22,.017,.025,bamboo)
      }
      m.box(0,1.56,0,1.63,1.98,.023,silk,'paper')
      for(const out of [m,n])out.face(0)
      block(x,0,.81,2.21,2.86,base)
    }
  }
  if(key==='guest'){
    for(let i=-1;i<=1;i++)fan(m,n,i*1.58,1.94,-1.68,.68,i+1)
    for(const s of both)desk(s*2.63,base,'tea')
  }
  if(l.tower){
    desk(-2.66,base,key==='north'?'colour':'tea')
    if(key==='south')desk(-2.68,upper,'qin')
    else easel(work,-2.67,upper,0,0)
    for(const s of both){
      const z=2.35*s
      m.box(-2.7,.47,z,1.63,.62,.89,oak)
      n.box(-2.7,.8,z,1.54,.08,.78,jade)
      apron(n,-2.7,.475,z+.45,1.49,false)
      block(-2.7,z,1.63,.89,.84,base)
    }
  }
  if(l.wing){
    // A ceramic songbird above the west rail and a flower study facing east.
    const side=key==='shade'?-1:1,z=side*1.3,y=upper+1.05
    m.box(0,y+.048,z,.81,.096,.37,elm)
    if(side===-1){
      for(const t of both)n.beam([t*.068,y+.09,z],[t*.049,y+.22,z+.02],.022,.02,bamboo)
      m.lathe(0,y+.195,z,[[.056,0],[.146,.09],[.117,.193],[0,.246]],indigo,'glaze',12)
      m.lathe(.097,y+.345,z,[[.063,0],[.09,.067],[.059,.14],[0,.166]],ink,'glaze',10)
      n.beam([-.066,y+.295,z],[-.36,y+.428,z],.08,.047,ink)
      n.beam([.149,y+.416,z],[.248,y+.391,z],.042,.028,bamboo)
      for(const t of both)n.box(.119,y+.441,z+t*.084,.022,.018,.01,silk)
    }else{
      m.lathe(0,y+.092,z,[[.105,0],[.16,.15],[.074,.27],[.081,.32],[.065,.32],[0,.23]],jade,'glaze',10)
      branch(n,0,y+.391,z,.54,123)
    }
    block(0,z,.81,.37,y+.53,y)
  }
  if(key==='bend'){
    for(const y of l.deck){
      for(const out of [m,n])out.face(2,0,1.43)
      for(let i=-1;i<=1;i++){
        fan(m,n,i*.84,y+1.58,0,.381,i+1)
        n.box(i*.84,y+2.17,0,.037,.53,.035,bamboo)
      }
      m.box(0,y+2.46,0,2.72,.089,.11,elm)
      for(const out of [m,n])out.face(0)
      block(0,1.43,2.72,.13,y+2.5,y+.99)
    }
  }
  if(key==='home'){
    // A half-height return at the foot of the bed shields it from the lane.
    m.box(-2.63,1.13,1.93,3.19,1.94,.118,oak)
    for(let i=-2;i<=2;i++)n.box(-2.63+i*.584,1.19,1.996,.524,1.52,.032,i%2?jade:indigo)
    block(-2.63,1.93,3.19,.118,2.1,base)
    m.box(-2.74,.42,0,2.43,.52,3.55,oak)
    m.box(-2.74,.755,0,2.34,.15,3.47,jade)
    m.box(-2.74,.946,-1.31,1.47,.23,.49,silk)
    m.box(-2.74,2.91,0,2.52,.14,3.67,elm)
    for(const s of both){
      for(const t of both)m.box(-2.74+s*1.13,1.77,t*1.69,.099,2.18,.099,oak)
      for(let i=0;i<8;i++)n.box(-1.61+.042*Math.cos(i*2),1.88,s*(1.66-i*.082),.081,1.94,.098,indigo)
      m.box(-1.61,1.76,s*1.4,.19,.094,.71,bamboo)
    }
    block(-2.74,0,2.52,3.67,2.98,base)
    desk(2.73,base,'tea')
  }
  if(key==='hearth'){
    m.box(-1.58,.595,0,1.63,.87,2.39,stone,'stone')
    m.box(-.749,.54,0,.042,.434,.73,ink)
    m.lathe(-1.58,1.03,0,[[.32,0],[.52,.31],[.47,.36],[.43,.31],[0,.08]],ink,'glaze',16)
    n.lathe(-1.58,1.36,0,[[.46,0],[.37,.09],[.072,.16],[.072,.218],[0,.218]],elm,'wood',16)
    block(-1.58,0,1.63,2.39,1.58,base)
  }
}

export function planting({m,n,far,block},{key,w,d}){
  for(const out of [m,far]){
    out.box(0,.055,0,w,.41,d,stone,'stone')
    out.box(0,.26,0,w-.14,.035,d-.14,0x514438,'stone')
    for(const t of both){
      out.box(0,.29,t*(d/2-.053),w,.137,.106,0x78776d,'stone')
      out.box(t*(w/2-.053),.29,0,.106,.137,d-.212,0x78776d,'stone')
    }
  }
  block(0,0,w,d,.36)
  if(key==='rock'){
    for(const [a,h] of [[-.52,.66],[0,1.94],[.494,1.12]]){
      m.lathe(a,.26,0,[[.251,0],[.32,h*.24],[.209,h*.57],[.344,h*.77],[.184,h],[0,h+.03]],0x737974,'stone',6)
      block(a,0,.56,.61,h+.29,.26)
    }
  }else if(key==='bamboo'||key==='orchid'){
    for(let i=-3;i<=3;i++){
      const a=i*.196,h=key==='bamboo'?2.41+.61*Math.cos(i*4):.69+.15*Math.sin(i)
      m.beam([a,.26,0],[a*1.31,h,.1],.049,.044,jade)
      for(let j=0;j<6;j++){
        const x=a*(1+.31*j/6),y=.26+(h-.26)*j/6,s=j%2?1:-1
        n.beam([x,y,0],[x+s*.29,y+.16,.21*s],.106,.028,j%2?jade:0x79915d)
      }
    }
    if(key==='bamboo')block(0,0,1.32,.35,2.52,.26)
  }else{
    const h=key==='bird'?1.88:1.21
    m.lathe(0,.27,0,[[.236,0],[.346,.29],[.326,.43],[.261,.49],[.227,.46],[0,.36]],key==='peony'?indigo:jade,'glaze',12)
    branch(n,0,.65,0,h,key.length*31)
    block(0,0,.68,.68,.82,.26)
  }
}
