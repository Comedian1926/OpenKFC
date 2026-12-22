import {table,porcelain} from '../architecture/shops.js'
import {offering,volumes} from '../architecture/sanctuary.js'
import {taoExhibit} from './taoCourtPlan.js'

const bronze=0x68735c,gold=0xc79a51,red=0x873222,jade=0x36574c,ink=0x273746
const elm=0x945839,oak=0x512e22,paper=0xe4cfa3,stone=0xa59a89,clay=0x975c3e
const both=[-1,1]

function ring(m,y,r,tilt){
  const point=j=>{
    const a=Math.PI*j/12,x=Math.sin(a)*r
    return [x*Math.cos(tilt),y+Math.cos(a)*r,x*Math.sin(tilt)]
  }
  for(let j=0;j<24;j++)m.beam(point(j),point(j+1),.059,.062,j%3?bronze:gold)
}
function constellation(m,x,y,z,i){
  m.box(x,y,z,1.44,1.5,.092,ink)
  for(const s of both)m.box(x,y+s*.762,z,1.55,.071,.14,elm)
  let prev
  for(let j=0;j<5+i%3;j++){
    const p=[x-.53+.154*j,y+.47*Math.sin(j*(.5+i%4*.25)+i),z+.059]
    if(prev)m.beam(prev,p,.026,.024,gold)
    m.box(...p,.079,.081,.037,paper)
    prev=p
  }
}
function vessel(m,y,r,h,color){
  m.lathe(0,y,0,[[r*.51,0],[r*.55,h*.18],[r,h*.45],[r*.92,h*.86],[r,h],[r*.84,h],[r*.73,h*.69],[0,h*.67]],color,'stone',12)
}
function rack(m,y,width,h){
  for(const s of both){
    m.box(s*width/2,y+h/2,0,.12,h,.16,oak)
    m.box(s*width/2,y+.09,0,.31,.18,.85,red)
    m.beam([s*width/2,y+h-.46,0],[s*(width/2-.42),y+h,0],.086,.088,elm)
  }
  m.box(0,y+h,0,width+.34,.13,.17,elm)
}
function cabinet(m,n,y,use){
  const herbs=use==='herbs',books=use==='books'
  const rows=herbs?6:3,cols=herbs?5:3,h=herbs?.35:.69
  m.box(0,y+1.14,-.3,2.51,2.26,.1,oak)
  for(const s of both)m.box(s*1.21,y+1.14,0,.12,2.28,.63,oak)
  for(let i=0;i<=rows;i++){
    const v=y+.12+i*h
    m.box(0,v,0,2.54,.08,.72,elm)
    if(i===rows)break
    for(let j=0;j<cols;j++){
      const x=(j-(cols-1)/2)*2.31/cols
      if(herbs){
        const z=i===2&&j===3?.34:.12
        m.box(x,v+.17,z,.43,.29,.49,(i+j)%2?red:elm)
        n.box(x,v+.19,z+.26,.12,.048,.061,gold)
      }else if(books)volumes(n,x,v+.04,0,2+(i+j)%4,j===1?red:jade)
      else porcelain(n,x,v+.04,0,.144,.36+.054*((j+i)%4),[jade,paper,clay][(j+i)%3])
    }
  }
}

// A single local display frame faces the visitor. The cabinet, hanging
// instrument or workbench owns one contact; small goods rest inside it.
function display(m,n,y,use){
  const bench=()=>table(m,0,y,0,2.42,1.04)
  switch(use){
    case 'armillary': {
      m.lathe(0,y,0,[[.61,0],[.64,.18],[.38,.32],[.31,.64],[.49,.76],[0,.76]],stone,'stone',10)
      for(const s of both)m.beam([s*.31,y+.37,0],[s*.82,y+1.51,0],.093,.091,bronze)
      for(const [r,a] of [[.86,0],[.74,1.22],[.61,-.82]])ring(m,y+1.55,r,a)
      m.beam([-.61,y+.84,0],[.61,y+2.26,0],.07,.07,gold)
      m.lathe(0,y+1.39,0,[[0,0],[.18,.09],[.18,.23],[0,.33]],gold,'stone',12)
      break
    }
    case 'clock':
      for(let j=0;j<3;j++){
        const h=.32+j*.53,x=(j-1)*.73
        m.box(x,y+h/2,0,.69,h,.68,red)
        m.lathe(x,y+h,0,[[.32,0],[.37,.44],[.38,.51],[.31,.51],[0,.43]],bronze,'stone',12)
        if(j)m.beam([x-.27,y+h+.21,0],[x-.52,y+h+.16,0],.068,.068,gold)
      }
      n.box(-.73,y+1.36,0,.047,1.36,.043,paper)
      for(let j=0;j<13;j++)n.box(-.73,y+.93+j*.08,.024,.05,.023,.012,red)
      break
    case 'chart':
      rack(m,y,2.42,2.64)
      constellation(m,0,y+1.52,0,7)
      for(const s of both)m.box(.63*s,y+2.38,0,.046,.47,.046,gold)
      ring(n,y+1.52,.63,.08)
      break
    case 'dial':
      m.lathe(0,y,0,[[.64,0],[.58,.15],[.26,.26],[.26,.72],[.78,.84],[.78,.96],[0,.96]],stone,'stone',16)
      for(let j=0;j<24;j++){
        const x=Math.cos(Math.PI*j/12),z=Math.sin(Math.PI*j/12)
        n.beam([x*.53,y+.966,z*.53],[x*.74,y+.966,z*.74],.034,.026,j%6?ink:red)
      }
      m.beam([0,y+.96,0],[0,y+2,-.49],.069,.066,bronze)
      break
    case 'kiln':
      m.lathe(0,y,0,[[.67,0],[.7,.25],[.48,.42],[.64,.89],[.67,1.61],[.36,1.94],[.4,2],[.27,2.22],[.19,2.71],[0,2.71]],bronze,'stone',16)
      for(const h of [.26,1.12,1.54,2])m.lathe(0,y+h,0,[[h<2?.66:.4,0],[h<2?.69:.42,.071]],gold,'stone',16)
      m.box(0,y+.88,.59,.52,.39,.1,ink)
      for(const s of both)m.box(s*.81,y+1.39,0,.39,.09,.12,gold)
      break
    case 'drums':
      rack(m,y,2.68,2.69)
      for(const s of both){
        m.box(s*.39,y+2.33,0,.064,.76,.062,red)
        m.beam([s*.27,y+1.64,.065],[s*.97,y+.92,.067],.17,.085,bronze)
      }
      m.box(0,y+1.42,0,1.67,.89,.11,bronze)
      m.box(0,y+1.93,0,1.16,.26,.13,bronze)
      for(let j=-3;j<=3;j++)n.box(j*.17,y+1.44,.065,.047,.34-j*j*.02,.033,gold)
      break
    case 'flute':
      rack(m,y,2.11,2.31)
      for(let j=-3;j<=3;j++){
        const x=j*.25,h=1.52-j*.135
        m.lathe(x,y+2.28-h,0,[[.067,0],[.057,h],[0,h]],gold,'wood',7)
        for(let k=0;k<6;k++)n.box(x,y+2.16-h*.4-k*.076,.057,.028,.031,.017,oak)
      }
      break
    case 'strings': case 'quiet': {
      const v=bench()
      m.box(0,v+.071,0,1.84,.14,.47,use==='quiet'?ink:red)
      for(const s of both)m.box(s*.81,v+.16,0,.072,.09,.48,elm)
      for(let j=-3;j<=3;j++)n.box(0,v+.214,j*.058,1.72,.014,.012,paper)
      if(use==='strings')for(let j=0;j<3;j++)n.box(.25+j*.17,v+.027,.38,.072,.054,.22,bronze)
      else offering(n,-.81,v+.15,-.02)
      break
    }
    case 'dry': case 'banner': case 'lamps': {
      rack(m,y,2.48,2.5)
      for(let j=-1;j<=1;j++){
        const x=j*.67,h=1.49+.4*Math.cos(3*j)
        if(use==='dry'){
          for(let k=-2;k<=2;k++)m.beam([x,y+2.41,0],[x+.112*k,y+1.09+.1*k*k,.08],.113,.093,k%2?jade:bronze)
          m.box(x,y+2.04,0,.24,.105,.18,elm)
        }else if(use==='banner'){
          m.box(x,y+2.43-h/2,0,.56,h,.043,j?red:jade)
          n.box(x,y+2.43-h,0,.61,.084,.079,gold)
          for(let k=0;k<4;k++)n.box(x,y+2.24-k*.217,.028,k%2?.24:.35,.043,.027,paper)
        }else{
          m.box(x,y+2.45-h*.21,0,.034,h*.42,.031,oak)
          m.lathe(x,y+1.71-h*.42,0,[[.14,0],[.27,.17],[.27,.53],[.14,.74],[0,.74]],j?red:paper,'paper',8)
          for(const s of both)n.box(x,y+2.08-h*.42+s*.37,0,.34,.064,.32,gold)
        }
      }
      break
    }
    case 'herbs': case 'books': case 'pharmacy':
      cabinet(m,n,y,use)
      break
    case 'weights': {
      const v=bench()
      m.box(0,v+.66,0,.094,1.32,.092,oak)
      m.beam([-.96,v+1.4,0],[.96,v+1.2,0],.081,.081,gold)
      for(const s of both){
        const h=v+.44-.1*s
        m.lathe(s*.78,h,0,[[0,0],[.29,.069],[.31,.094]],bronze,'stone',10)
        for(const t of both)n.beam([s*.78,v+1.3-.08*s,0],[s*.78+t*.27,h+.096,0],.023,.023,elm)
      }
      break
    }
    case 'water': case 'dew': case 'press':
      m.lathe(0,y,0,[[.55,0],[.57,.16],[.34,.37],[.42,.52],[0,.54]],stone,'stone',10)
      vessel(m,y+.54,use==='press'?.49:.75,use==='dew'?.64:.45,use==='water'?jade:stone)
      if(use==='press')m.beam([0,y+.85,0],[.56,y+2.18,0],.16,.16,elm)
      if(use==='dew')for(const s of both)m.box(s*.77,y+1.25,0,.12,.52,.099,bronze)
      break
    case 'pots': case 'cups': {
      const v=bench()
      for(let j=-1;j<=1;j++){
        const r=use==='pots'?.3:.18
        porcelain(n,j*.73,v,0,r,(j===0?2.33:1.71)*r,j?jade:paper)
      }
      break
    }
    case 'incense': {
      const v=bench()
      offering(m,0,v,0)
      for(const s of both)for(let j=0;j<6;j++)n.box(s*.75,v+.034,j*.071-.18,.67,.068,.058,j%2?clay:elm)
      break
    }
    case 'parcel': {
      const v=bench()
      for(let j=0;j<5;j++){
        const x=j<3?(j-1)*.71:(j-3.5)*.71,h=v+.17+(j>=3?.34:0)
        m.box(x,h,0,.68,.34,.66,paper)
        n.box(x,h,0,.048,.35,.67,red)
      }
      break
    }
    case 'guest': case 'register': case 'seals': case 'brush': case 'wash': {
      const v=bench()
      if(use==='guest'||use==='register')volumes(n,-.74,v,0,use==='guest'?4:2,red)
      if(use==='wash')porcelain(n,-.69,v,0,.31,.32,jade)
      if(use==='seals')for(let j=-2;j<=2;j++){
        m.box(j*.38,v+.122,.13,.25,.244,.24,j%2?jade:red)
        n.box(j*.38,v+.32,.13,.095,.17,.091,gold)
      }
      else{
        m.box(0,v+.017,0,.86,.034,.67,paper,'fibrePaper')
        for(let j=-2;j<=2;j++)n.box(.1*j,v+.037,0,.021,.009,.48-.029*j*j,ink)
        porcelain(n,.74,v,0,.154,.31,ink)
        for(let j=-2;j<=2;j++)n.beam([.74,v+.23,0],[.74+.085*j,v+(use==='brush'?1.04:.68),.09],.037,.037,elm)
      }
      break
    }
    default: throw Error('Unknown Shangqing room '+use)
  }
}

// Eight suspended silk panels inside the lantern. Each set of three
// bars has its own pattern of split and unbroken strokes.
function canopy(m,n,l){
  for(const s of both){
    for(const out of [m,n])out.face(s===1?0:2)
    const z=3.35,y=l.roof.eave
    m.box(0,y,z,10.1,.25,.27,red)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.38,code=j+(s===1?0:4)
      m.box(x,y-.85,z,1.02,1.67,.054,j%2?ink:jade,'loom')
      m.box(x,y-1.69,z,1.14,.08,.096,gold)
      for(let k=0;k<3;k++){
        const h=y-.53-k*.31
        if(code&(1<<k))n.box(x,h,z-.04,.79,.105,.03,paper)
        else for(const t of both)n.box(x+t*.239,h,z-.04,.304,.105,.03,paper)
      }
    }
    for(const out of [m,n])out.face(0)
  }
}

// Keep the path from the door to the stair free. Stage the second work
// area in the opposite bay or against the back wall in the wider halls.
function workBays(m,n,block,l){
  const y=l.deck[0],x=l.w/2-1.16
  if(l.use==='sky'){
    canopy(m,n,l)
    for(const t of both){
      const z=-l.d/2+.83
      const top=table(m,3.34*t,y,z,3.75,1.08)
      for(let j=-1;j<=1;j++){
        if(j===t)offering(n,3.34*t+j*1.29,top,z)
        else volumes(n,3.34*t+j*1.29,top,z,3+j,ink)
      }
      block(3.34*t,z,3.75,1.08,y+1.86,y)
    }
  }else if(['pots','kiln','herbs','parcel','press'].includes(l.use)){
    // Stagger lidded baskets, leaving space beside the shop counter.
    const count=l.use==='pots'?4:3
    for(let i=0;i<count;i++){
      const z=(i-(count-1)/2)*.96,h=.54+.13*((i+count)%3)
      m.lathe(x,y,z,[[.32,0],[.44,h-.16],[.45,h],[0,h]],i%2?elm:clay,'wood',10)
      for(const k of [.25,.87])n.lathe(x,y+h*k,z,[[.365+k*.1,0],[.375+k*.1,.054]],oak,'wood',10)
      n.box(x,y+h+.045,z,.32,.09,.087,oak)
      block(x,z,.89,.89,y+h+.09,y)
    }
  }else if(['flute','strings','drums'].includes(l.use)){
    // Hung chimes step down in length across a second pegged rack.
    for(const out of [m,n])out.face(3,x,0)
    rack(m,y,2.64,2.52)
    for(let i=-3;i<=3;i++){
      const u=i*.32,h=y+1.38-.135*i
      m.box(u,(h+y+2.46)/2,0,.026,y+2.46-h,.026,elm)
      m.lathe(u,h,0,[[.055,0],[.12,-.16],[.148,-.38],[.114,-.38],[0,-.25]],bronze,'stone',8)
      n.box(u,h-.42,0,.054,.12,.058,gold)
    }
    block(x,0,1,3,y+2.59,y)
    for(const out of [m,n])out.face(0)
  }else if(l.use==='lamps'||l.use==='register'||l.use==='dry'){
    const z=-l.d/2+.61
    for(const u of [l.pitch,2*l.pitch]){
      if(l.use==='register'&&u>l.w/2-2)continue
      m.box(u,y+.28,z,2.14,.12,.58,elm)
      for(const t of both)m.box(u+t*.86,y+.13,z,.19,.26,.47,oak)
      block(u,z,2.14,.58,y+.34,y)
    }
  }
}

export function taoRooms(m,n,block,l){
  if(l.use==='stars'){
    // Keep all 28 panels in order. The second bay is a cross passage, so
    // its lintel continues overhead while both the pictures and stops part.
    m.box(0,3.37,-1.24,52,.18,.25,oak)
    for(let i=0;i<28;i++){
      const x=i===0?-25:-19.65+(i-1)*44.65/26
      constellation(m,x,1.79,-1.24,i)
      for(const s of both)n.box(x+.55*s,2.93,-1.24,.036,.81,.044,elm)
    }
    block(-25,-1.24,1.55,.17,2.64,.99)
    block(2.675,-1.24,46.2,.17,2.64,.99)
    return
  }
  workBays(m,n,block,l)
  const rooms={
    sky:['clock','chart','dial','armillary'],guest:['guest','register'],library:['books','chart'],
    quiet:['quiet','books'],pharmacy:['pharmacy','weights'],banner:['banner','seals']
  }
  for(const [i,y] of l.deck.entries()){
    const [x,z]=taoExhibit(l,i),side=l.ends?0:x<0?1:3,use=rooms[l.use]?.[i]??l.use
    for(const out of [m,n])out.face(side,x,z)
    display(m,n,y,use)
    block(x,z,l.ends?2.94:1.64,l.ends?(['dry','lamps'].includes(use)?1:1.64):2.94,y+(['drums','banner','dry','lamps','chart','kiln'].includes(use)?2.77:
      ['herbs','pharmacy','books','flute','armillary'].includes(use)?2.4:
      ['press','weights','clock','dial'].includes(use)?2.18:1.64),y)
    for(const out of [m,n])out.face(0)
  }
}
