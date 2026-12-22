import {table,teaService,porcelain} from '../architecture/shops.js'
import {leaf} from './gardenKits.js'

const wood=0x78472f,oak=0x4f3024,bamboo=0xc39659,soil=0x64432e,ink=0x303a37
const celadon=0x619184,rust=0xa64b2f,silk=0xddd0a7,blue=0x456178,both=[-1,1]
const greens=[0x496443,0x889b4b,0x627c46,0x34574b]

function sprig(m,x,y,z,r,seed){
  for(let i=0;i<9;i++)leaf(m,x,y,z,seed+i*2.4,r*(.58+.16*(i%3)),r*(.25+i*.093),
    r*.159,greens[(seed+i)%4],.38,.52)
}
function pot(m,x,y,z,r,color){
  m.lathe(x,y,z,[[r*.64,0],[r*.92,r],[r,r],[r,r*1.22],[r*.84,r*1.22],[r*.79,r*.89]],color,'glaze',12)
  m.lathe(x,y+r*.91,z,[[r*.83,0],[0,.012]],soil,'wood',12)
}
function tray(m,x,y,z,w,d){
  m.box(x,y+.033,z,w,.066,d,wood)
  for(const s of both){
    m.box(x,y+.098,z+s*(d/2-.022),w,.087,.044,bamboo)
    m.box(x+s*(w/2-.022),y+.098,z,.044,.087,d-.088,bamboo)
  }
}
function rack({m,n,block},x,cloak){
  for(const s of both){
    m.box(x+s*.93,1.18,0,.1,2.04,.1,oak)
    m.box(x+s*.93,.24,0,.19,.16,.74,wood)
  }
  m.box(x,2.08,0,2.19,.1,.12,wood)
  if(cloak){
    for(const s of both){
      const a=x+.44*s,color=s<0?blue:rust
      m.box(a,1.36,0,.6,1.37,.22,color)
      m.box(a,1.69,0,.82,.59,.24,color)
      for(const t of both){
        n.beam([a-.27,2.04,t*.123],[a+.22,1.38,t*.123],.057,.026,silk)
        n.box(a,1.29,t*.119,.63,.103,.033,bamboo)
      }
    }
  }else{
    m.box(x,.99,0,1.92,.132,.18,wood)
    for(let j=-1;j<=1;j++){
      const u=x+j*.55
      m.beam([u-.11,.16,.23],[u,1.99,.08],.058,.061,bamboo)
      if(j===0){
        n.box(u,1.89,.14,.45,.067,.12,ink)
        for(let k=-2;k<=2;k++)n.box(u+k*.1,1.81,.21,.033,.16,.052,ink)
      }else{
        const a=[u+j*.32,1.93,.12],b=[u+j*.43,1.73,.12]
        n.beam([u,1.93,.12],a,.063,.116,ink)
        n.beam(a,b,.057,.097,ink)
      }
    }
  }
  block(x,0,2.19,.74,2.2,.16)
}
function couch({m,n,block},x){
  m.box(x,.52,0,2.33,.22,1.23,wood)
  for(const s of both)for(const t of both)m.box(x+s*1.02,.31,t*.48,.13,.3,.14,oak)
  m.box(x,.69,0,2.21,.12,1.12,silk)
  m.box(x+.68,.85,0,.49,.2,1.09,blue)
  n.box(x-.81,.86,0,.32,.22,.86,celadon,'glaze')
  block(x,0,2.33,1.23,.97,.16)
}
function cistern({m,n,block},x){
  m.lathe(x,.16,0,[[.42,0],[.61,.29],[.64,.77],[.57,.99],[.61,1.05],[.53,1.05],[.49,.74]],celadon,'glaze',18)
  m.lathe(x,1.08,0,[[.55,0],[0,0]],0x355053,'glaze',18)
  n.beam([x-.31,1.14,0],[x+.88,1.28,.12],.052,.043,bamboo)
  n.lathe(x-.33,1.08,0,[[.08,0],[.15,.09],[.14,.12],[0,.057]],bamboo,'wood',12)
  block(x,0,1.29,1.29,1.24,.16)
}
function kettle({m,n,block},x){
  m.lathe(x,.16,0,[[.48,0],[.48,.1],[.4,.13],[.34,.56],[.42,.71],[.38,.77],[.28,.76],[0,.62]],rust,'stone',14)
  m.box(x,.55,.35,.33,.24,.068,ink)
  m.lathe(x,.91,0,[[.25,0],[.35,.12],[.37,.34],[.29,.45],[.18,.47],[.19,.51],[.05,.56],[.05,.61],[0,.61]],ink,'glaze',14)
  m.beam([x-.26,1.13,0],[x-.54,1.34,0],.092,.104,ink)
  const handle=i=>[x+.31*Math.cos(i*Math.PI/10),1.26+.44*Math.sin(i*Math.PI/10),0]
  for(let j=0;j<10;j++)n.beam(handle(j),handle(j+1),.036,.036,oak)
  block(x,0,1.09,.96,1.72,.16)
}
function drying({m,n,block},x){
  for(const s of both)for(const t of both)m.box(x+s*.92,1.09,t*.47,.079,1.86,.079,wood)
  for(let j=0;j<3;j++){
    const y=.48+j*.63
    tray(m,x,y,0,1.92,1.02)
    for(let k=-3;k<=3;k++){
      const a=x+k*.248
      n.beam([a-.09,y+.085,-.38],[a+.11,y+.087,.36],.032,.029,wood)
      sprig(n,a,y+.1,.15,.16,k+j+4)
    }
  }
  block(x,0,1.93,1.03,2.02,.16)
}
function desk({m,n,block},x,base,z,kind){
  const d=z<0?.86:1.12,y=table(m,x,base,z,2.12,d)
  let height=.32
  if(kind==='pass'||kind==='view'){
    m.box(x,y+.015,z,1.28,.03,.76,silk)
    for(let i=-2;i<=2;i++)n.box(x+i*.18,y+.035,z,.023,.009,.6,ink)
    for(const s of both)n.box(x+s*.65,y+.048,z,.066,.096,.89,bamboo)
    m.box(x+.83,y+.093,z+.17,.21,.186,.22,rust)
    n.box(x+.83,y+.211,z+.17,.1,.057,.1,oak)
    n.box(x-.32,y+.047,z-.11,.157,.022,.3,rust)
  }else if(kind==='tea'){
    teaService(n,x,y,z)
    porcelain(m,x-.72,y,z,.21,.45,blue)
    height=.53
  }else if(kind==='sun'||kind==='seed'){
    for(const s of both){
      const u=x+s*.49
      tray(m,u,y,z,.89,.77)
      m.box(u,y+.087,z,.79,.06,.67,s<0?soil:0xb6883d)
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
        n.lathe(u+.143*j,y+.11,z+.112*k,[[.059,0],[.04,.054],[0,.07]],s<0?wood:bamboo,'wood',5)
    }
    if(kind==='seed')for(let j=-2;j<=2;j++)m.box(x+j*.31,y+.21,z-.27,.222,.23,.19,silk)
  }else{
    const graft=kind==='graft'
    for(let i=-1;i<=1;i++){
      const a=x+i*.65
      pot(m,a,y,z,.25,kind==='pots'?rust:celadon)
      if(graft){
        m.beam([a,y+.21,z],[a,y+1.03,z],.046,.046,wood)
        n.beam([a,y+.63,z],[a+.16,y+.86,z],.037,.044,wood)
        for(let j=0;j<4;j++)n.box(a,y+.61+j*.032,z,.075,.022,.075,bamboo)
        sprig(n,a+.16,y+.86,z,.21,i+3)
      }else if(kind==='shade'||i===0)sprig(m,a,y+.25,z,.36,i+2)
    }
    height=graft?1.09:.67
  }
  block(x,z,2.12,d,y+height,base)
}
export function furnish(work,{use,deck:[base,upper,top],pitch}){
  if(use==='tools'||use==='cloak')rack(work,-pitch,use==='cloak')
  else if(use==='rest')couch(work,-pitch)
  else if(use==='water')cistern(work,-pitch)
  else if(use==='graft')desk(work,-3,base,-1.18,use)
  else desk(work,use==='pots'?-3.67:-pitch,base,0,use)
  if(use==='view'){
    desk(work,-3,upper,0,'graft')
    desk(work,-3,top,3.35,'tea')
  }else if(use==='graft')desk(work,3,base,-1.18,'shade')
  else if(use==='tea')kettle(work,pitch)
  else if(use==='sun')drying(work,pitch)
  else if(use==='rest'||use==='water'||use==='cloak')desk(work,pitch,base,0,'tea')
  else desk(work,use==='pots'?3.67:pitch,base,0,use==='seed'?'pass':'pots')
}

// Evergreen cuttings, bent pine and tied stakes. Keep foliage on its own
// bed so clearing the old street verges cannot delete an existing tree.
export function plant({m,n,far,block},{key,w,d}){
  for(const out of [m,far]){
    out.box(0,.095,0,w,.35,d,0x8d8776,'stone')
    out.box(0,.29,0,w-.15,.064,d-.15,soil)
    for(const s of both)out.box(0,.275,s*(d/2-.046),w,.112,.096,bamboo)
  }
  const tall=key==='pine'||key==='bamboo',count=Math.ceil(Math.max(w,d)/.58)
  for(let j=0;j<count;j++){
    const u=(j+.5)/count-.5,x=w>d?u*w:0,z=w>d?0:u*d
    sprig(m,x,.32,z,.29+.055*(j%3),j)
    if(tall){
      const pine=key==='pine',h=pine?2.02+Math.sin(j*.97)*.51:1.61+(j%3)*.46
      if(pine&&j%3!==1)continue
      const bend=pine?.34:.07
      for(const out of [m,far]){
        out.beam([x,.32,z],[x-bend,h*.63,z],pine?.147:.055,pine?.138:.056,pine?oak:0x77833e)
        out.beam([x-bend,h*.63,z],[x,h,z],pine?.101:.05,pine?.113:.048,pine?wood:0x84944f)
        sprig(out,x,h,z,.43,j+2)
      }
      for(const s of both){
        m.beam([x-bend,h*.63,z],[x+s*.37,h-.21,z],.043,.045,wood)
        sprig(m,x+s*.37,h-.21,z,.39,j+1)
      }
      block(x-bend/2,z,bend+.15,.15,h,.32)
    }else{
      n.beam([x,.32,z],[x+.098,.87,z+.13],.038,.037,bamboo)
      n.box(x+.086,.81,z+.13,.132,.192,.023,silk)
    }
  }
  block(0,0,w,d,.73)
}
