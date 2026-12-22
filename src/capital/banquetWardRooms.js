import {setting} from './banquetWardVisits.js'
import {porcelain,table,teaService} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {wineService} from '../architecture/wineService.js'

const elm=0xa3673c,oak=0x553025,gilt=0xc79e58,lacquer=0x923a28,iron=0x383638
const linen=0xf0d9ab,jade=0x668e84,stone=0x887b6b,both=[-1,1]

function furnish(m,n,block,l,i,j){
  const {x,z,kind,side}=setting(l,i,j),y=l.deck[i]
  for(const out of [m,n])out.face(side,x,z)
  const stop=(w,d,h)=>block(x,z,side?d:w,side?w:d,y+h,y)
  if(kind==='bed'||kind==='bench'){
    const bed=kind==='bed',d=bed?1.38:.52
    m.box(0,y+.41,0,2.26,.14,d,elm)
    for(const s of both)m.box(s*.93,y+.18,0,.15,.36,d-.09,oak)
    if(bed){
      m.box(0,y+.54,0,2.23,.12,d-.05,linen,'loom')
      n.box(-.78,y+.69,0,.42,.18,.91,jade,'loom')
      for(let k=0;k<3;k++)m.box(.7,y+.64+k*.08,0,.65,.08,1.21,k%2?linen:lacquer,'loom')
      for(const s of both)for(const t of both)m.box(s*1.11,y+1.17,t*.67,.08,2.34,.08,oak)
      m.box(0,y+2.33,0,2.32,.1,1.44,oak)
      for(const t of both)n.box(t*1.11,y+1.46,0,.06,1.68,1.27,jade,'loom')
    }
    return stop(2.32,d,bed?2.38:.48)
  }
  if(kind==='logs'||kind==='chest'){
    const log=kind==='logs'
    m.box(0,y+.1,0,1.82,.2,.81,oak)
    if(log){
      for(let k=0;k<4;k++)for(let t=0;t<5-k;t++){
        const v=(t-(4-k)/2)*.155,h=y+.277+k*.14
        m.beam([-.86,h,v],[.87-.03*k,h,v],.15,.14,k%2?elm:oak)
        n.box(.878-.03*k,h,v,.016,.12,.13,gilt)
      }
    }else for(const t of both){
      m.box(t*.446,y+.49,0,.85,.61,.78,lacquer)
      n.box(t*.446,y+.68,.392,.19,.15,.035,gilt)
      n.box(t*.446,y+.81,0,.87,.06,.8,oak)
    }
    return stop(1.82,.81,.86)
  }
  if(['steam','wok','pot'].includes(kind)){
    m.box(0,y+.41,0,1.84,.82,.87,stone,'stone')
    m.box(0,y+.38,.441,.63,.46,.026,iron)
    n.box(0,y+.29,.46,.47,.108,.025,0xef782c,'lantern')
    m.lathe(0,y+.82,0,[[.21,0],[.415,.18],[.424,.23],[.37,.23],[0,.05]],iron,'stone',14)
    if(kind==='steam'){
      for(let k=0;k<3;k++){
        const a=y+1.05+k*.196
        m.lathe(0,a,0,[[.35,0],[.37,.02],[.36,.18],[.35,.196],[0,.196]],elm,'wood',14)
        n.lathe(0,a+.13,0,[[.361,0],[.362,.035]],gilt,'wood',14)
      }
      for(let k=0;k<6;k++)n.lathe(.21*Math.sin(k*1.047),y+1.64,.21*Math.cos(k*1.047),
        [[.1,0],[.11,.05],[.047,.12],[0,.13]],linen,'detail:dough',8)
    }else if(kind==='pot'){
      m.lathe(0,y+1.05,0,[[.39,0],[.17,.163],[.074,.17],[.071,.25],[0,.25]],iron,'stone',12)
    }else{
      n.beam([.21,y+1,.02],[.84,y+1.39,.16],.06,.056,elm)
      for(let k=0;k<7;k++)n.box(.24*Math.sin(k*2),y+1,.13*Math.cos(k),.14,.079,.15,k%2?0x647e41:0xdf8638)
    }
    for(const s of both)porcelain(n,s*.66,y+.82,0,.123,.21,jade)
    return stop(1.84,.88,kind==='steam'?1.78:1.4)
  }
  if(['jars','basket','cool','wash'].includes(kind)){
    const jars=kind==='jars',basket=kind==='basket',r=jars?.31:.42
    m.box(0,y+.1,0,2.13,.2,.91,elm)
    for(const t of jars?[-1,0,1]:both){
      const u=t*(jars?.68:.51),col=basket?elm:jars?0x704737:jade
      m.lathe(u,y+.2,0,[[r*.7,0],[r,.42],[r*.93,.54],[r*.86,.54],[r*.79,.41],[0,.1]],col,basket?'wood':'glaze',12)
      for(const h of [.19,.42])n.lathe(u,y+.2+h,0,[[r*(h===.19?.87:1.01),0],[r*1.01,.034]],oak,'wood',12)
      if(jars)n.lathe(u,y+.736,0,[[.31,0],[.26,.05],[0,.05]],lacquer,'loom',12)
      else if(!basket)n.lathe(u,y+.65,0,[[.34,0],[0,0]],0x89aaa9,'glaze',12)
    }
    return stop(2.13,.91,.8)
  }
  if(kind==='lamps'){
    for(const s of both)m.box(s*.92,y+1.18,0,.14,2.36,.14,oak)
    m.box(0,y+2.31,0,2.17,.14,.16,elm)
    for(const t of [-1,0,1])silkLamp(n,t*.57,y+2.23,.23,.94)
    m.box(0,y+.32,0,2.04,.64,.78,lacquer)
    return stop(2.17,.93,2.38)
  }
  const feast=kind==='feast',w=feast?2.35:1.91,d=feast?1.09:.85
  const top=table(m,0,y,0,w,d,feast)
  if(feast){
    wineService(n,0,top,0)
    for(const t of both){
      // Side flights leave room for paired benches. In shallow lofts
      // place stools at the ends to preserve the cross-stair approach.
      const a=l.transverse?t*1.49:0,b=l.transverse?0:t*1.02
      const span=l.transverse?.38:1.87
      m.box(a,y+.426,b,span,.108,.36,lacquer)
      for(const s of both)m.box(a+s*(span/2-.093),y+.198,b,.123,.396,.28,oak)
      if(l.transverse)block(x+a,z,span,.36,y+.48,y)
      else block(x+b,z,.36,span,y+.48,y)
    }
  }else if(kind==='tea'||kind==='whisk'){
    teaService(n,0,top,0)
    for(const s of both)porcelain(n,s*.62,top,0,.151,kind==='tea'?.26:.42,jade)
  }else if(kind==='bill'){
    n.box(-.23,top+.017,0,.96,.034,.63,linen,'paper')
    for(let k=-3;k<=3;k++)n.box(-.23+.108*k,top+.036,0,.022,.006,.49,iron)
    n.box(.54,top+.06,0,.32,.12,.44,iron,'stone')
    n.beam([.09,top+.04,-.24],[.62,top+.125,.19],.034,.034,elm)
  }else if(kind==='cloth'){
    for(const s of both)for(let k=0;k<4;k++)m.box(s*.46,top+.06+k*.12,0,.8,.12,.64,
      [linen,jade,lacquer,gilt][(k+i+(s+1))%4],'loom')
  }else if(kind==='slice'||kind==='knead'){
    const dough=kind==='knead'
    m.box(0,top+.05,0,1.65,.1,.66,elm)
    for(let k=-3;k<=3;k++)n.box(.156*k,top+.15,-.05,.112,.1,.29,dough?linen:0xd7714c,'detail:dough')
    n.box(.18,top+.19,.23,.95,.093,.085,oak)
    if(!dough)n.box(.05,top+.27,.23,.53,.18,.04,0xa6997e,'detail:gilt')
  }else{
    for(let k=-1;k<=1;k++){
      const u=k*.59
      for(let p=0;p<(kind==='bowl'?4:1);p++)n.lathe(u,top+p*.059,0,
        [[.12,0],[.256,.123],[.239,.143],[.12,.043],[0,.043]],kind==='tray'?lacquer:jade,'glaze',12)
      if(kind!=='bowl')for(let t=-1;t<=1;t++)n.lathe(u+.111*t,top+.095,0,
        [[.07,0],[.076,.064],[0,.136]],kind==='fruit'?0xd05b29:linen,'detail:dough',8)
    }
  }
  stop(w,d,kind==='cloth'?1.25:1.19)
}

export function banquetRooms(m,n,block,l){
  for(const [i,row] of l.rooms.entries())for(let j=0;j<row.length;j++)furnish(m,n,block,l,i,j)
  for(const out of [m,n])out.face(0)
}
