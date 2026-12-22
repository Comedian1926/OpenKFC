import {table,teaService} from '../architecture/shops.js'
import {apron} from '../architecture/joinery.js'

const elm=0x96603c,oak=0x522e21,ink=0x283b3b,reed=0xc59b58,red=0x993a25
const paper=0xebd9ae,blue=0x406078,jade=0x597669,stone=0x968b7c,both=[-1,1]

// A river scroll in silk borders. Three cut layers of foothills, a sail,
// sun and seal sit just ahead of the paper. The landscape continues beyond
// the edges of each panel of the matching triptych in the reception room.
function painting(m,n,x,y,z,w,h,phase){
  const point=(u,v,d)=>[x+(u-.5)*w,y+(v-.5)*h,z+d]
  m.box(x,y,z,w+.14,h+.31,.03,phase%2?blue:jade)
  m.panel('paper',x,y,z+.017,w,h,paper)
  for(const s of both){
    m.beam([x-w/2-.16,y+s*(h/2+.155),z],[x+w/2+.16,y+s*(h/2+.155),z],.063,.063,oak,'wood',true)
    n.box(x,y+s*(h/2+.048),z+.018,w+.074,.025,.012,reed)
  }
  const disc=.22+.12*(phase%5),sun=point(disc,.8,.019)
  for(let i=0;i<16;i++){
    const p=j=>point(disc+.091*Math.cos(j*Math.PI/8),.8+.091*w/h*Math.sin(j*Math.PI/8),.019)
    n.quad('wood',0xbd6140,sun,p(i),p(i+1),p(i+1))
  }
  for(let j=0;j<3;j++){
    const d=.021+.002*j
    const hill=k=>{
      const u=k/20+phase
      return .26+(.47-.14*j)*(.55+.28*Math.cos(5*u+2*j)+.128*Math.cos(19*u-j)+.055*Math.sin(56*u))
    }
    for(let i=0;i<20;i++)n.quad('wood',[0xaba890,0x718477,ink][j],
      point(i/20,.23,d),point((i+1)/20,.23,d),point((i+1)/20,hill(i+1),d),point(i/20,hill(i),d))
  }
  for(let j=0;j<3;j++){
    const u=.47+j*.104,v=.74+.046*Math.cos(j+phase)
    for(const t of both)n.beam(point(u,v,.028),point(u+t*.04,v+.026,.028),.008,.014,ink)
  }
  n.quad('wood',ink,point(.2,.1,.026),point(.42,.1,.026),point(.48,.14,.026),point(.17,.14,.026))
  n.quad('wood',red,point(.235,.148,.026),point(.338,.148,.026),point(.338,.27,.026),point(.338,.27,.026))
  n.box(...point(.875,.087,.025),w*.073,w*.073,.009,red)
}

function chest(m,n,block,x,y,z){
  m.box(x,y+1.12,z-.33,2.34,2.24,.09,oak)
  for(const t of both)m.box(x+t*1.12,y+1.12,z,.113,2.24,.75,elm)
  for(let j=0;j<5;j++){
    m.box(x,y+.14+j*.53,z,2.43,.095,.81,oak)
    if(j===4)break
    for(let i=-2;i<=2;i++){
      const u=x+i*.414,h=y+.371+j*.53
      m.box(u,h,z,.387,.36,.694,[red,elm,ink][(i+j+3)%3])
      n.box(u,h+.037,z+.35,.204,.08,.023,paper)
      n.box(u,h-.071,z+.357,.085,.041,.054,reed)
    }
  }
  block(x,z,2.43,.81,y+2.31,y)
}

function mountBench(m,n,block,x,y,z){
  const h=table(m,x,y,z,3.48,1.57)
  block(x,z,3.48,1.57,h+.23,y)
  m.box(x,h+.012,z,2.54,.024,1.16,jade)
  n.box(x,h+.028,z,2.04,.013,.92,paper)
  for(const s of both){
    const a=x+s*1.25
    m.beam([a,h+.092,z-.68],[a,h+.092,z+.68],.15,.15,reed,'wood',true)
    for(const t of both)n.box(a,h+.092,z+t*.701,.075,.075,.064,oak)
  }
  // A fan of wet bristles beside the paste bowl.
  n.box(x+.38,h+.062,z+.13,.43,.05,.12,oak)
  for(let j=0;j<11;j++)n.beam([x+.55,h+.062,z+.08+j*.01],[x+.68,h+.04,z+.047+j*.017],.015,.022,reed)
  n.lathe(x-1.53,h,z+.36,[[.097,0],[.162,.127],[.144,.129],[0,.111]],paper,'glaze',12)
}

export function dryingFrame({m,n,far,block}){
  for(const s of both){
    for(const out of [m,far]){
      out.box(s*2.64,1.26,0,.128,2.65,.128,oak)
      out.box(s*2.64,.067,0,.22,.164,1.38,elm)
    }
    for(const t of both)n.beam([s*2.64,.13,t*.55],[s*2.64,1.08,0],.065,.081,oak)
  }
  for(const out of [m,far])out.box(0,2.46,0,5.74,.128,.135,oak)
  // Face the shop across the court. Ties wrap the rod at both ends.
  for(const out of [m,n,far])out.face(2)
  for(let i=-1;i<=1;i++){
    const x=1.63*i
    painting(m,n,x,1.35,.08,1.18,1.55,i+2)
    far.box(x,1.35,.08,1.32,1.86,.036,paper)
    for(const s of both)n.box(x+s*.52,2.386,.08,.027,.27,.032,reed)
  }
  block(0,0,5.76,.19,2.53,.39)
  for(const s of both)block(s*2.64,0,.24,1.38,2.59)
}

export function scrollRooms(m,n,block,l){
  const [y,top]=l.deck
  if(l.key==='gate'){
    chest(m,n,block,3.2,y,-1.51)
    const h=table(m,3.32,y,1.25,2.39,.93)
    block(3.32,1.25,2.39,.93,h+.32,y)
    for(let j=0;j<4;j++){
      const x=2.61+.46*j
      m.box(x,h+.112,1.25,.43,.224,.79,j%2?red:oak)
      n.box(x,h+.23,1.25,.14,.02,.29,paper)
      n.box(x,h+.118,1.652,.106,.12,.024,reed)
    }
    // A handscroll hung horizontally in the signboard frame.
    m.box(0,3.5,2.46,2.96,.61,.14,ink)
    for(const t of both){
      m.box(1.26*t,3.5,2.557,.088,.67,.093,reed)
      m.box(0,3.5+t*.261,2.55,2.87,.044,.056,elm)
      m.box(t*1.05,3.72,2.325,.082,.33,.32,oak)
    }
    n.panel('paper',0,3.5,2.539,2.44,.369,paper)
    for(let j=0;j<15;j++){
      const pt=k=>[k*.16-1.2,3.47+.081*Math.sin(k)+.043*Math.cos(3*k),2.55]
      n.beam(pt(j),pt(j+1),.02,.031,ink)
    }
  }
  if(l.key==='paste'){
    mountBench(m,n,block,-2.57,y,0)
    chest(m,n,block,2.96,y,-1.56)
    for(let j=0;j<6;j++){
      const x=1.91+.392*j
      m.lathe(x,y,.83,[[.17,0],[.17,1.47+j*.08],[0,1.47+j*.08]],j%2?paper:reed,'wood',10)
      for(const h of [.22,1.38])n.lathe(x,y+h,.83,[[.179,0],[.179,.064]],jade,'wood',10)
    }
    block(2.89,.83,2.34,.36,2.04,y)
  }
  if(l.key==='loft'){
    // Two banks of cases leave the line through the building uninterrupted.
    for(const s of both){
      m.face(1,-3.86,2.51*s)
      n.face(1,-3.86,2.51*s)
      chest(m,n,(x,z,w,d,h,min)=>block(-3.86+z,2.51*s-x,d,w,h,min),0,y,0)
    }
    for(const out of [m,n])out.face(1,-3.82,0)
    for(const s of both){
      m.box(1.27*s,y+1.55,0,.116,3.1,.132,oak)
      m.box(1.27*s,y+.09,0,.26,.18,.87,elm)
      m.box(0,y+1.65+s*1.27,0,2.66,.114,.15,oak)
    }
    painting(m,n,0,y+1.65,.09,2.13,2.13,3)
    block(-3.82,0,.87,2.8,y+3.1,y)
    // Three folding leaves on the upper floor, with doubled feet.
    for(let j=-1;j<=1;j++){
      const u=1.62*j
      m.box(u,top+1.55,.1,1.62,3.1,.095,oak)
      m.box(u,top+.11,.1,.26,.22,.99,elm)
      painting(m,n,u,top+1.67,.182,1.29,2.14,4+j)
    }
    block(-3.72,0,.99,4.86,top+3.1,top)
    for(const out of [m,n])out.face(0)
    const h=table(m,-1.54,top,2.89,2.42,1.02)
    teaService(n,-1.54,h,2.89)
    block(-1.54,2.89,2.42,1.02,h+.26,top)
  }
  if(l.key==='hall'){
    for(const j of [-1,0,1]){
      const x=j*2.12
      painting(m,n,x,2.15,-2.303,1.8,2.74,1+j)
      for(const s of both)n.box(x+s*.69,3.94,-2.34,.049,.56,.17,oak)
    }
    m.box(0,4.21,-2.31,7.3,.13,.25,oak)
    const h=table(m,3.54,y,.24,2.41,1.38)
    teaService(n,3.54,h,.24)
    block(3.54,.24,2.41,1.38,h+.27,y)
    for(const s of both){
      m.box(3.54,.38,.24+s*1.24,1.21,.44,.43,oak)
      n.box(3.54,.62,.24+s*1.24,1.28,.065,.47,reed)
      block(3.54,.24+s*1.24,1.28,.47,.66,y)
    }
  }
  if(l.key==='home'){
    // Canopied couch with a bolster and two tied-back curtains.
    m.box(-3,.47,0,2.25,.62,3.64,oak)
    m.box(-3,.86,0,2.14,.16,3.51,jade)
    m.box(-3,1.07,-1.31,1.43,.26,.53,reed)
    m.box(-3,2.86,0,2.32,.165,3.72,elm)
    for(const s of both){
      for(const t of both)m.box(-3+s*1.06,1.79,t*1.74,.107,2.08,.107,oak)
      m.box(-1.96,1.89,s*1.44,.078,1.83,.5,blue)
      n.box(-1.96,1.71,s*1.44,.098,.111,.51,reed)
    }
    apron(n,-3,.478,1.826,2.07,true)
    block(-3,0,2.32,3.72,2.95,y)
    chest(m,n,block,2.93,y,-2.32)
    const h=table(m,2.97,y,1.27,2.26,1.03)
    teaService(n,2.97,h,1.27)
    block(2.97,1.27,2.26,1.03,h+.26,y)
  }
  if(l.key==='tea'){
    m.box(-1.63,.594,-.47,1.36,.87,1.96,stone,'stone')
    n.box(-.94,.46,-.47,.048,.39,.57,ink)
    m.lathe(-1.64,1.025,-.51,[[.28,0],[.42,.28],[.32,.53],[.23,.59],[.31,.618],[.061,.72],[0,.79]],ink,'glaze',12)
    for(const s of both)n.beam([-1.64,1.49,-.51+s*.29],[-1.64,2.05,-.51+s*.33],.047,.05,elm)
    n.box(-1.64,2.05,-.51,.067,.07,.71,elm)
    block(-1.63,-.47,1.36,1.96,2.09,y)
  }
  if(l.key==='south'){
    // Stagger the exhibits between posts. Keep the southern handrail
    // visible beneath the paper and the axial walk open on both sides.
    for(let j=-2;j<=2;j++){
      const x=j*l.pitch
      for(const out of [m,n])out.face(2,x,1.18)
      painting(m,n,0,2.07,.015,1.93,1.31,j+3)
      for(const s of both)n.box(s*.72,3.08,.015,.034,.47,.03,oak)
      block(x,1.18,2.26,.12,2.93,1.21)
    }
  }
  if(l.key==='elbow'){
    m.box(-1.26,2.42,-1.87,2.49,.104,.21,jade)
    for(const t of both)m.box(-1.26+t*.86,1.77,-1.87,.077,1.34,.15,oak)
    painting(m,n,-1.26,1.77,-1.774,1.72,.93,2)
    block(-1.26,-1.77,2.02,.16,2.41,1.15)
  }
  if(l.key==='west'){
    m.box(0,.61,1.02,3.87,.14,.42,elm)
    for(const s of both)m.box(s*1.61,.363,1.02,.18,.41,.33,oak)
    block(0,1.02,3.87,.42,.68,y)
  }
}
