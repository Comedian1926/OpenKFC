import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

const ink=0x502b22,elm=0x915533,red=0xa33723,jade=0x2d5e59,blue=0x405777
const brass=0xbf944f,bronze=0x7f7047,paper=0xe3cea4,both=[-1,1]

// Nested lacquer cases with wrapped corners, clasps and hanging labels.
function casework({m,n,low},x,y,z,color){
  m.box(x,y+.185,z,1.08,.37,.63,color)
  m.box(x,y+.398,z,1.125,.08,.671,ink)
  for(const s of both)n.box(x+s*.434,y+.21,z,.058,.45,.68,brass)
  n.box(x,y+.34,z+.343,.16,.18,.033,brass)
  if(!low)n.box(x+.29,y+.216,z+.328,.13,.238,.014,paper,'paper')
}
function store(work,x,y,z,archive){
  const {m,n,block}=work
  for(const s of both)m.box(x+s*1.31,y+1.32,z,.12,2.64,.81,ink)
  for(let i=0;i<=4;i++){
    const h=y+.13+i*.61
    m.box(x,h,z,2.63,.089,.79,elm)
    if(i===4)break
    for(const s of both){
      const u=x+s*.62
      if(archive&&(i+s)%3)volumes(n,u,h+.045,z,3+i%2,i%2?blue:red)
      else casework(work,u,h+.045,z,(i+s+1)%3?red:jade)
    }
  }
  block(x,z,2.74,.81,y+2.64,y)
}
function rack({m,n,block,low},x,y,z,use){
  for(const s of both){
    m.box(x+s*1.34,y+1.23,z,.113,2.46,.15,ink)
    m.box(x+s*1.34,y+.09,z,.29,.18,.82,elm)
    n.beam([x+s*1.34,y+1.91,z],[x+s*.87,y+2.37,z],.086,.088,brass)
  }
  m.box(x,y+2.38,z,3,.16,.18,red)
  block(x,z,3,.82,y+2.47,y)
  if(use==='greatBell'){
    m.box(x,y+2.08,z,.12,.6,.12,ink)
    m.lathe(x,y+.37,z,[[.59,.11],[.65,0],[.66,.16],[.53,.37],[.49,1.14],[.31,1.41],[0,1.51]],bronze,'stone',18)
    for(const [v,r] of [[.52,.68],[1.25,.53],[1.41,.52]])
      n.lathe(x,y+v,z,[[r-.05,0],[r,.025],[r,.072],[r-.05,.085]],brass,'stone',18)
    for(const u of [-1.09,-.81])n.box(x+u,y+1.74,z,.03,1.14,.03,ink)
    m.box(x-.95,y+1.14,z,.68,.13,.14,elm)
    block(x,z,1.36,1.36,y+1.91,y+.37)
  }else if(use==='bells'){
    for(const i of [-1,0,1]){
      const u=x+i*.77,h=y+.68+i*.19,r=.31-i*.035
      m.box(u,(h+y+3.06)/2,z,.054,y+1.71-h,.051,ink)
      m.lathe(u,h,z,[[r*.86,.08],[r,0],[r,.09],[r*.79,.24],[r*.72,.58],[r*.44,.69],[0,.69]],bronze,'stone',12)
      for(const v of [.11,.47])n.lathe(u,h+v,z,[[r*(v<.2?.99:.79),0],[r*(v<.2?.95:.79),.043]],brass,'stone',12)
    }
  }else if(use==='chime'){
    for(let i=0;i<4;i++){
      const u=x-.91+i*.59,h=y+1.67-i*.14
      m.box(u,(h+y+2.31)/2,z,.027,y+2.31-h,.032,ink)
      m.beam([u-.2,h-.41,z],[u,h,z],.099,.16,0x6a8d76,'stone')
      m.beam([u,h,z],[u+.32,h-.23,z],.1,.18,0x6a8d76,'stone')
    }
  }else if(use==='rods'){
    for(let i=-2;i<=2;i++){
      const u=x+i*.46
      m.box(u,y+1.24,z+.133,.064,2.48,.064,red)
      m.lathe(u,y+2.31,z+.133,[[.073,0],[.13,.13],[.057,.21],[0,.34]],brass,'stone',8)
      n.box(u,y+1.94,z+.187,.11,.6,.085,i%2?red:brass,'loom')
    }
    m.box(x,y+.115,z,2.7,.23,.44,ink)
  }else for(const s of both){
    const u=x+s*.585,c=s>0?red:jade
    m.box(u,y+1.43,z,1.03,1.71,.047,c,'loom')
    n.panel('courtSilk',u,y+1.47,z+.026,.89,1.49,0xffdc9b)
    if(use==='robe'){
      for(const t of both){
        m.box(u+t*.36,y+1.89,z+.066,.31,.8,.072,c,'loom')
        n.beam([u+t*.28,y+2.28,z+.116],[u-t*.19,y+1.32,z+.116],.032,.086,paper)
      }
      m.box(u,y+1.25,z+.049,.81,.119,.119,brass)
    }else if(!low)for(let i=-3;i<=3;i++)n.box(u+i*.14,y+.46,z,.042,.28,.043,brass)
  }
}
function measureDesk(work,x,y,z,use){
  const {m,n,block}=work,top=table(m,x,y,z,2.72,1.14)
  block(x,z,2.72,1.14,top+(use==='vessel'?.84:.46),y)
  if(use==='vessel'){
    for(const i of [-1,0,1]){
      const u=x+.84*i,r=i?.25:.34
      m.lathe(u,top,z,[[r*.64,0],[r*.49,.15],[r,.36],[r,.47],[r*.4,.6],[r*.63,.79],[r*.52,.79],[r*.32,.61],[0,.4]],bronze,'stone',12)
      n.lathe(u,top+.397,z,[[r+.014,0],[r+.014,.059]],brass,'stone',12)
      for(const s of both)n.beam([u+r*s,top+.34,z],[u+r*.88*s,top+.61,z],.055,.061,brass)
    }
  }else if(use==='cut'){
    m.box(x,top+.019,z,2.46,.035,.92,red,'loom')
    n.box(x+.22,top+.063,z,1.82,.04,.102,elm)
    for(let i=0;i<16;i++)n.box(x-.6+i*.11,top+.088,z,.015,.012,i%5?.042:.088,ink)
    for(const s of both)m.box(x+s*1.05,top+.092,z,.14,.114,.62,jade,'stone')
  }else if(use==='casket'||use==='issue'){
    casework(work,x-.65,top,z,red)
    if(use==='casket'){
      m.lathe(x+.56,top,z,[[.16,0],[.189,.22],[.149,.24],[.128,.224],[0,.21]],ink,'glaze',10)
      n.beam([x+.93,top+.04,z-.18],[x+1.21,top+.04,z+.22],.065,.059,elm)
    }else volumes(n,x+.68,top,z,3,blue)
  }else{
    volumes(n,x-.77,top,z,4,jade)
    m.box(x+.219,top+.014,z,1.08,.028,.78,paper,'paper')
    for(let i=0;i<7;i++)n.box(x-.17+i*.12,top+.031,z,.019,.006,.51-.057*(i%3),ink)
    m.box(x+1,top+.069,z,.21,.138,.21,red)
  }
}
export function regaliaRooms(work,l){
  const {m,n,block}=work,{use,w,d,deck:[y,upper]}=l
  if(use==='audience'){
    // Bronze vessels flank the rehearsal dais. A brocade back screen
    // leaves the full centre bay clear up to the foot of the dais.
    m.box(0,y+.12,-2.5,6,.24,2.45,ink)
    block(0,-2.5,6,2.45,y+.24,y)
    m.box(0,y+2.45,-3.48,5.4,4.46,.2,red)
    block(0,-3.48,5.4,.2,y+4.68,y)
    for(let i=-2;i<=2;i++)n.panel('courtSilk',i*1.06,y+2.52,-3.371,.95,3.83,0xffe6af)
    measureDesk(work,0,y+.24,-2.32,'vessel')
    for(const s of both){
      rack(work,s*5.6,y,-2.24,'rods')
      measureDesk(work,s*9.8,y,-1.74,'vessel')
      for(let i=0;i<4;i++)m.box(s*(3.7+i*2.1),y+.019,1.54,1.49,.023,1.08,blue,'loom')
    }
    return
  }
  for(const s of both){
    const x=s*(w/2-2.06)
    if(use==='treasure'){
      for(const h of [y,upper]){
        for(let i=0;i<3;i++)store(work,s*(6.88+i*2.94),h,-3.85,h===y&&i===0)
        store(work,x,h,2.56,false)
        rack(work,s*7.3,h,2.86,h===y?'rods':'robe')
      }
      measureDesk(work,s*3.66,y,2.72,'tally')
      measureDesk(work,s*3.66,upper,2.72,'vessel')
    }else if(use==='bells'){
      rack(work,x,y,2.48,'bells')
      rack(work,x,upper,2.48,s>0?'greatBell':'bells')
    }else if(use==='chime'||use==='rods'){
      for(let i=0;i<(use==='chime'?3:1);i++)rack(work,x-s*i*3.09,y,-d/2+.73,use)
    }else if(use==='stretch'||use==='robe')rack(work,x,y,0,use)
    else{
      measureDesk(work,x,y,0,use)
      if(use==='tally'||use==='casket')store(work,x,y,-d/2+.68,use==='tally')
      if(use==='cut')rack(work,x,y,-2.23,'stretch')
      if(use==='vessel')rack(work,x,y,-2.89,'bells')
    }
  }
}
