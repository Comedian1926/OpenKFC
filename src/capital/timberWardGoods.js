import {screen} from '../architecture/joinery.js'
import {timberDisplay} from './timberWardPlan.js'

const oak=0x533526,elm=0xa26739,cut=0xd8ad70,red=0x8d3728,blue=0x395551
const iron=0x424648,linen=0xdfcca2,gold=0xc79a52,both=[-1,1]

// A ring has no central disk. Hoops on the pegs are seen edge-on from
// the street, and in elevation when standing in front of the bending jig.
function hoop(m,x,y,z,r,col,steps=16){
  const p=i=>[x+r*Math.cos(2*Math.PI*i/steps),y+r*Math.sin(2*Math.PI*i/steps),z]
  for(let i=0;i<steps;i++)m.beam(p(i),p(i+1),.057,.049,col)
}
function tub(m,n,x,y,z,r,h,handle=false){
  m.lathe(x,y,z,[[.84*r,0],[r,h],[r-.048,h],[.84*r-.048,.07],[0,.07]],elm,'wood',16)
  for(const t of [.16,.8]){
    const a=r*(.84+.16*t)+.014
    m.lathe(x,y+h*t,z,[[a,-.033],[a,.034]],iron,'wood',16)
  }
  for(let j=0;j<16;j++){
    const a=Math.PI*j/8,u=Math.cos(a)*r,v=Math.sin(a)*r
    n.beam([x+.84*u,y,z+.84*v],[x+u,y+h,z+v],.015,.015,j%4?oak:cut)
  }
  if(handle){
    for(const t of both)m.box(x+t*(r-.03),y+h,z,.062,.61,.09,oak)
    m.box(x,y+h+.3,z,2*r+.09,.067,.081,cut)
  }
}
function rack(m,y,w,h,d){
  for(const t of both){
    const x=t*(w/2-.16)
    m.box(x,y+h/2,0,.12,h,.15,oak)
    m.box(x,y+.085,0,.34,.17,d,elm)
    m.beam([x,y+h-.48,0],[x-.44*t,y+h,0],.083,.086,cut)
  }
  m.box(0,y+h,0,w,.14,.18,elm)
}
function table(m,x,y,w,d,h,col=elm){
  m.box(x,y+h-.048,0,w,.096,d,col)
  for(const s of both){
    const a=x+s*(w/2-.12)
    for(const t of both)m.box(a,y+h/2,t*(d/2-.1),.106,h,.106,oak)
    m.box(a,y+.17,0,.082,.067,d-.14,col)
    m.box(x,y+h-.15,s*(d/2-.1),w-.15,.13,.076,col)
  }
}

// Stock on two transverse bearers, with the long material running through
// the gables. A full beam can pass down the empty centre of either shed.
function timber(m,n,y,use){
  if(use==='logs'){
    for(const t of both)m.box(t*2.9,y+.11,0,.31,.22,1.45,oak)
    for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
      const z=(k-1+.5*j)*.45,h=y+.44+j*.379,len=4.68-.51*j+.16*k
      // Twelve flats leave the bark distinct from squared-off sawn stock.
      const p=(i,x,r=.22)=>[x,h+r*Math.sin(i*Math.PI/6),z+r*Math.cos(i*Math.PI/6)]
      for(let i=0;i<12;i++){
        m.quad('wood',i%3?oak:elm,p(i,-len),p(i,len),p(i+1,len),p(i+1,-len))
        for(const t of both){
          const c=[len*t,h,z]
          m.quad('wood',cut,p(i,t*len),p(i-t,t*len),c,c)
        }
      }
    }
    return [10,1.45,1.42]
  }
  if(use==='saw'){
    for(const t of both){
      for(const s of both)m.beam([t*2.25,y,.54*s],[t*2.25,y+1.02,-.15*s],.16,.14,oak)
      m.box(t*2.25,y+.92,0,.22,.18,1.07,elm)
    }
    m.box(0,y+1.21,0,7.8,.4,.54,cut)
    for(const t of both)m.box(t*.91,y+1.46,0,.1,2.12,.11,elm)
    m.box(0,y+2.41,0,2,.09,.11,oak)
    m.box(0,y+1.45,0,1.92,.14,.041,iron)
    for(let j=-10;j<=10;j++)n.box(j*.083,y+1.393,0,.032,.07,.05,iron)
    return [7.8,1.1,2.52]
  }
  if(use==='frame'){
    for(const t of both){
      m.box(t*2.6,y+1.74,0,.29,3.48,.32,elm)
      m.box(t*2.6,y+.17,0,.46,.34,1.21,oak)
      m.beam([t*2.6,y+2.27,0],[t*1.61,y+3.09,0],.17,.19,cut)
      m.beam([t*3.42,y+3.33,0],[0,y+4.47,0],.21,.17,oak)
    }
    m.box(0,y+3.19,0,6.3,.27,.25,elm)
    m.box(0,y+3.89,0,.21,1.2,.23,cut)
    return [6.9,1.21,4.57]
  }
  table(m,0,y,3.52,.59,.46)
  return [3.52,.59,.46]
}

function joiner(m,n,y,use){
  if(use==='boards'||use==='slats'||use==='bottom'){
    const length=use==='slats'?3.64:4.72
    for(let i=0;i<5;i++){
      const h=y+i*(use==='bottom'?.3:.34)
      if(use==='bottom')m.box(0,h+.06,0,length,.12,1.24,oak)
      else for(const t of both)m.box(t*length*.33,h+.06,0,.18,.12,1.24,oak)
      if(use==='bottom'){
        for(const x of [-1.51,0,1.51])m.lathe(x,h+.12,0,[[.64,0],[.64,.18],[0,.18]],cut,'wood',12)
      }else for(let j=-1;j<=1;j++)m.box(0,h+.23,j*.39,length-i*.09,.22,.33,(j+i)%2?elm:cut)
    }
    return [length,1.31,use==='bottom'?1.5:1.7]
  }
  if(use==='rule'||use==='staves'||use==='pegs'){
    rack(m,y,2.34,1.99,.89)
    if(use==='pegs'){
      for(let i=0;i<3;i++){
        m.box(0,y+.22+i*.52,0,2.2,.09,.73,elm)
        for(let k=-3;k<=3;k++)n.box(.26*k,y+.43+i*.52,.16,.14,.38,.14,k%2?cut:red)
      }
    }else for(let j=-3;j<=3;j++){
      const x=j*.265
      if(use==='rule'){
        m.box(x,y+1.27,.17,.105,1.55,.087,cut)
        m.box(x+.061,y+1.92,.22,.26,.085,.08,oak)
        for(let k=0;k<7;k++)n.box(x,y+.57+k*.17,.22,.06,.014,.023,iron)
      }else m.beam([x,y,.46],[x*.85,y+2.26,.11],.082,.191,j%2?elm:cut)
    }
    return [2.34,1,2.3]
  }
  table(m,0,y,2.87,1,.79)
  if(use==='plane'||use==='tenon'){
    m.box(0,y+.91,0,2.57,.24,.33,cut)
    if(use==='plane'){
      m.box(0,y+1.14,0,.67,.22,.24,oak)
      m.box(0,y+1.19,0,.067,.066,.71,elm)
      m.beam([-.04,y+1.1,0],[.21,y+1.49,0],.128,.069,iron)
    }else{
      m.box(.7,y+1.5,0,.25,.95,.28,elm)
      m.box(.7,y+2.04,0,.13,.17,.13,cut)
      for(const x of [-.62,-.32,0])n.box(x,y+1.24,0,.061,.6,.059,iron)
    }
    return [2.87,1,use==='plane'?1.48:2.12]
  }
  if(use==='model'){
    for(const t of both){
      for(const s of both)m.box(t*.76,y+1.25,s*.32,.082,.92,.09,red)
      m.beam([0,y+1.58,.58*t],[0,y+2.1,0],2.24,.09,blue)
      m.box(0,y+1.43,t*.32,1.89,.096,.09,cut)
    }
    m.box(0,y+2.12,0,2.45,.094,.096,oak)
  }else{
    m.box(0,y+1.01,0,.48,.44,.49,oak)
    for(let i=0;i<3;i++){
      const h=y+1.29+i*.32,w=.49+i*.25
      m.box(0,h,0,2*w,.18,.27,red)
      for(const t of both)m.box(t*(w-.1),h+.15,0,.19,.18,.48,cut)
    }
  }
  return [2.87,1.2,2.2]
}

function cooper(m,n,y,use){
  if(use==='hoops'||use==='bend'){
    rack(m,y,3.26,2.23,.99)
    for(const t of both){
      m.box(t*.76,y+2.19,.27,.08,.088,.64,oak)
      for(let j=0;j<3;j++)hoop(m,t*.76,y+1.56+j*.09,.19+j*.105,.59-j*.09,j%2?oak:cut)
    }
    if(use==='bend'){
      m.lathe(0,y,.56,[[.37,0],[.37,.64],[.32,.72],[0,.72]],iron,'stone',12)
      n.lathe(0,y+.72,.56,[[.26,0],[.26,.05],[0,.05]],elm,'wood',12)
    }
    return [3.26,use==='bend'?1.87:1.04,2.34]
  }
  if(use==='pail'||use==='basin'){
    for(let j=-1;j<=1;j++)tub(m,n,j*.97,y,0,.431,use==='pail'?.69:.36,use==='pail')
    return [2.84,.89,use==='pail'?1:.36]
  }
  const vat=use==='vat',r=vat?.87:use==='bath'?.91:.67,h=vat?1.88:use==='bath'?.92:1.1
  tub(m,n,0,y,0,r,h)
  if(use==='tub')for(let i=0;i<7;i++)m.beam([-.45+.15*i,y,-.56],[-.49+.16*i,y+1.57,-.68],.074,.136,cut)
  return [2*r,2*r,h]
}

function furniture(m,n,y,use){
  if(use==='chairs'){
    for(const x of [-.92,0,.92]){
      m.box(x,y+.43,0,.76,.08,.68,red)
      for(const t of both){
        for(const s of both)m.beam([x+t*.28,y,s*.29],[x+t*.28,y+.41,-s*.25],.066,.07,oak)
        n.box(x+t*.32,y+.22,0,.046,.077,.081,gold)
      }
      for(const t of both){
        m.box(x+.29*t,y+.8,-.26,.068,.77,.077,oak)
        m.box(x+.29*t,y+.72,0,.083,.071,.58,red)
        m.box(x+.29*t,y+.59,.21,.054,.28,.063,oak)
      }
      m.box(x,y+1.17,-.26,.84,.116,.109,red)
      n.box(x,y+.81,-.26,.19,.66,.057,cut)
    }
    return [2.7,.68,1.24]
  }
  if(use==='bed'){
    table(m,0,y,2.42,1.62,.5,red)
    m.box(0,y+.57,0,2.09,.14,1.32,linen)
    m.box(-.72,y+.72,0,.33,.16,.77,blue)
    for(const t of both){
      for(const s of both)m.box(t*1.12,y+1.12,s*.73,.09,2.24,.09,red)
      m.box(0,y+2.18,t*.73,2.42,.19,.13,oak)
      m.box(t*1.12,y+2.18,0,.12,.19,1.51,oak)
      n.box(t*1.12,y+1.37,0,.05,1.46,1.35,blue,'paper')
    }
    m.box(0,y+2.26,0,2.36,.05,1.46,linen,'paper')
    return [2.42,1.62,2.29]
  }
  if(use==='cupboard'||use==='chest'){
    const tall=use==='cupboard',h=tall?2.17:.93,w=tall?1.97:2.49
    m.box(0,y+h/2,0,w,h,.82,oak)
    for(const t of both){
      for(let i=0;i<(tall?2:1);i++){
        const v=y+(i+.5)*(tall?h/2:h)
        m.box(t*w/4,v,.42,w/2-.09,(tall?h/2:h)-.09,.063,elm)
        n.box(t*.11,v,.47,.12,.18,.047,gold)
      }
      m.box(t*(w/2-.19),y+h/2,0,.092,h+.025,.87,iron)
    }
    m.box(0,y+h+.036,0,w+.13,.074,.93,elm)
    return [w+.13,1,h+.08]
  }
  if(use==='screen'||use==='lacquer'){
    for(let i=-1;i<=1;i++){
      const x=i*1.04,h=2.23-.27*Math.abs(i),z=.21*Math.abs(i)
      m.box(x,y+h/2,z,.98,h,.089,use==='screen'?linen:red,'paper')
      for(const t of both){
        m.box(x+t*.49,y+h/2,z,.068,h+.1,.16,oak)
        m.box(x,y+(t===1?h:.23),z,1.04,.11,.16,oak)
      }
      m.box(x,y+.09,z,.28,.18,.83,red)
      if(use==='screen')screen(n,x,y+h/2+.1,z+.05,.96,h-.32,4,2)
      else hoop(n,x,y+1.18,z+.068,.32,gold)
    }
    return [3.15,1.26,2.32]
  }
  if(use==='stand'){
    rack(m,y,2.83,1.97,.87)
    m.box(0,y+1.18,0,1.39,1.71,.21,blue,'paper')
    for(const t of both)n.box(t*.62,y+1.18,.11,.068,1.7,.02,cut)
    return [2.83,.9,2.06]
  }
  if(use==='stove'){
    m.box(0,y+.42,0,2.42,.84,1.12,0x978372,'stone')
    m.box(0,y+.28,.568,.52,.43,.032,iron)
    for(const t of both)m.lathe(t*.54,y+.84,0,[[.29,0],[.45,.22],[.48,.27],[.39,.28],[0,.11]],iron,'stone',12)
    return [2.42,1.18,1.12]
  }
  const bench=use==='bench',h=bench?.46:.83,w=bench?2.75:2.45
  table(m,0,y,w,bench?.58:1.04,h,red)
  if(use==='mirror'){
    rack(m,y+h,1.35,1.29,.81)
    hoop(m,0,y+1.52,.14,.5,gold)
    for(let j=0;j<16;j++){
      const p=i=>[.49*Math.cos(i*Math.PI/8),y+1.52+.49*Math.sin(i*Math.PI/8),.14]
      const c=[0,y+1.52,.14]
      m.quad('stone',0xb1ac8b,p(j),p(j+1),c,c)
    }
  }
  if(use==='desk'){
    m.box(0,y+.85,0,1.23,.034,.67,linen,'paper')
    m.lathe(.87,y+.83,0,[[.12,0],[.12,.38],[0,.38]],oak,'wood',8)
    for(let i=-1;i<=1;i++)n.beam([.87,y+1.14,0],[.87+i*.14,y+1.49,0],.031,.031,cut)
  }
  return [w,bench?.58:1.04,use==='mirror'?2.22:use==='desk'?1.5:h]
}

export function timberGoods(m,n,block,l){
  for(const [i,use] of l.goods.entries()){
    const y=l.deck[i],[x,z]=timberDisplay(l,i),side=l.ends||use==='frame'?0:1
    for(const out of [m,n])out.face(side,x,z)
    const draw=!side?timber:
      ['bend','hoops','pail','basin','bath','tub','vat'].includes(use)?cooper:
      ['boards','slats','rule','tenon','plane','pegs','staves','model','bracket','bottom'].includes(use)?joiner:furniture
    const [w,d,h]=draw(m,n,y,use)
    if(use==='frame'){
      for(const t of both)block(x+t*2.6,z,.46,d,y+3.48,y)
      block(x,z,w,.33,y+h,y+3.05)
    }else block(x,z,side?d:w,side?w:d,y+h,y)
    for(const out of [m,n])out.face(0)
    // Leave the long gable passages and the wide loading bays open.
    if(!side||l.front.includes('DD')||l.w<8)continue
    const u=l.w/2-1.02
    for(const out of [m,n])out.face(3,u,0)
    if(l.use==='well'){
      m.lathe(0,y,0,[[.78,0],[.78,.67],[.82,.69],[.82,.79],[.62,.79],[.62,.16],[0,.16]],0x918775,'stone',12)
      rack(m,y,2.17,2.43,1.05)
      m.beam([-.95,y+1.81,0],[1.13,y+1.81,0],.16,.19,oak)
      m.box(1.09,y+1.63,0,.09,.43,.09,elm)
      for(let j=-3;j<=3;j++)n.box(j*.053,y+1.81,0,.05,.23,.23,cut)
      n.box(0,y+1.05,.12,.037,1.57,.037,cut)
      block(u,0,1.65,2.25,y+2.5,y)
    }else if(draw===cooper){
      tub(m,n,0,y,0,.5,.66,true)
      block(u,0,1,1,y+.96,y)
    }else if(draw===joiner){
      rack(m,y,2.24,1.54,1.19)
      for(let k=-2;k<=2;k++)m.box(k*.31,y+.825,.19,.245,1.65,.22,k%2?elm:cut)
      block(u,0,1.19,2.24,y+1.65,y)
    }else{
      table(m,0,y,2.18,.63,.46)
      block(u,0,.63,2.18,y+.46,y)
    }
    for(const out of [m,n])out.face(0)
  }
}
