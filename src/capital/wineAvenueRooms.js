import {table,teaService} from '../architecture/shops.js'
import {wineService} from '../architecture/wineService.js'
import {silkLamp} from '../architecture/silkLamp.js'

const plum=0x943728,oak=0x563222,honey=0xa56d40,linen=0xf3d9ae,blue=0x456275
const celadon=0x7d9f90,iron=0x453b35,gold=0xd5a751,both=[-1,1]

function fitting(m,n,block,x,y,z,kind){
  const stop=(w,d,h)=>block(x,z,w,d,y+h,y)
  function stand(h,w,d){
    m.box(x,y+h-.075,z,w,.15,d,honey)
    for(const s of both)for(const t of both)m.box(x+s*(w/2-.13),y+h/2,z+t*(d/2-.13),.12,h,.12,oak)
  }
  if(kind==='wine'||kind==='tea'){
    const wine=kind==='wine',w=wine?2.32:1.7,d=wine?1.06:.7
    const top=table(m,x,y,z,w,d,wine)
    if(wine)wineService(n,x,top,z)
    else teaService(n,x,top,z)
    stop(w,d,1.18)
  }else if(kind==='cellar'||kind==='cask'||kind==='malt'){
    const sealed=kind==='cellar',malt=kind==='malt'
    stand(.19,2.22,.78)
    for(let j=-1;j<=1;j++){
      const a=x+j*.714,h=malt?.49:.87-.13*j
      m.lathe(a,y+.19,z,[[.22,0],[.31,.19],[.345,h*.67],[.27,h],[.28,h+.06],
        [.215,h+.06],[.21,h-.12],[0,h-.12]],sealed?iron:celadon,'detail:glaze',10)
      if(malt)n.lathe(a,y+.19+h,z,[[.22,-.07],[.174,.01],[0,.078]],0xe6b974,'detail:dough',10)
      else{
        const top=y+.25+h
        n.lathe(a,top,z,[[.29,-.088],[.236,.059],[0,.091]],sealed?plum:linen,'loom',10)
        n.lathe(a,top,z,[[.28,-.052],[.28,-.022]],gold,'detail:wood',10)
      }
    }
    stop(2.22,.78,malt?.81:1.34)
  }else if(kind==='stage'||kind==='puppet'){
    const tiny=kind==='puppet',w=tiny?2.25:3.05,h=tiny?1.14:.36
    stand(h,w,1.13)
    m.box(x,y+h/2,z-.52,w,h,.074,plum)
    for(const t of both){
      const a=x+t*(w/2-.1)
      m.box(a,y+1.25,z+.42,.116,2.5,.12,oak)
      for(let j=0;j<4;j++)n.box(a-t*j*.095,y+1.52+j*.05,z+.31,.106,1.94-j*.1,.09,j%2?plum:0x772c28,'loom')
    }
    m.box(x,y+2.48,z+.42,w,.16,.19,oak)
    n.box(x,y+2.28,z+.39,w,.25,.075,gold,'loom')
    n.box(x,y+1.47,z+.49,w-.22,1.76,.057,tiny?linen:blue,'paper')
    if(tiny){
      for(const t of both){
        const a=x+t*.4
        n.lathe(a,y+h,z,[[.17,0],[.076,.28],[.106,.32],[.07,.43],[0,.46]],t>0?plum:blue,'wood',8)
        n.box(a,y+h+.45,z,.27,.036,.19,oak)
      }
    }else{
      m.box(x,y+h+.45,z,1.12,.08,.52,honey)
      for(const s of both)m.box(x+s*.43,y+h+.21,z,.11,.42,.45,oak)
      n.box(x,y+h+.518,z,.28,.06,.09,iron)
    }
    stop(w,1.13,2.56)
  }else if(kind==='drum'){
    stand(.43,1.61,.97)
    m.lathe(x,y+.43,z,[[.36,0],[.46,.35],[.362,.76],[0,.76]],plum,'wood',16)
    for(const h of [.45,1.13]){
      n.lathe(x,y+h,z,[[.397,0],[.388,.053]],gold,'wood',16)
      for(let j=0;j<14;j++)n.box(x+.39*Math.cos(j*.449),y+h+.024,z+.39*Math.sin(j*.449),.04,.04,.04,iron)
    }
    n.lathe(x,y+1.19,z,[[.35,0],[0,.01]],linen,'loom',16)
    for(const t of both)n.beam([x+t*.58,y+1.21,z-.18],[x-t*.23,y+1.23,z+.13],.041,.042,honey)
    stop(1.61,.97,1.26)
  }else if(kind==='lute'){
    stand(.38,1.92,.75)
    for(const t of both){
      const a=x+t*.39
      m.box(a,y+1,z+.21,.094,1.4,.11,oak)
      m.lathe(a,y+.38,z,[[.08,0],[.249,.095],[.282,.335],[.093,.74],[.044,.78]],honey,'wood',10)
      m.box(a,y+1.4,z,.122,.67,.087,oak)
      n.beam([a,y+1.65,z],[a,y+1.86,z+.155],.135,.104,oak)
      for(let j=0;j<4;j++){
        const u=a+(j-1.5)*.022
        n.beam([u,y+.59,z-.27],[u,y+1.68,z-.052],.008,.009,linen)
        n.box(a,y+1.25+j*.084,z-.096,.15,.014,.046,gold)
      }
    }
    stop(1.92,.75,1.86)
  }else if(kind==='lamps'||kind==='silk'){
    for(const t of both){
      m.box(x+t*.91,y+.09,z,.23,.18,.64,oak)
      m.box(x+t*.91,y+1.12,z,.092,2.24,.12,honey)
    }
    m.box(x,y+2.24,z,2.06,.12,.13,oak)
    for(let i=-1;i<=1;i++){
      const u=x+i*.55
      if(kind==='lamps')silkLamp(n,u,y+2.19,z+.16,i?.7:.98)
      else{
        m.box(u,y+1.55-.17*i,z,.46,1.34+.34*i,.089,[blue,linen,plum][i+1],'loom')
        n.box(u,y+.94-.34*i,z-.05,.466,.054,.02,gold)
      }
    }
    stop(2.06,.71,2.32)
  }else if(kind==='stove'||kind==='meat'){
    m.box(x,y+.43,z,1.8,.86,.88,0x867467,'stone')
    m.box(x,y+.34,z-.45,.52,.44,.035,iron)
    m.box(x,y+.275,z-.48,.42,.12,.035,0xc45025,'lantern')
    if(kind==='stove')m.lathe(x,y+.86,z,[[.31,0],[.43,.29],[.43,.34],[.23,.41],[.064,.45],[0,.53]],iron,'stone',12)
    else for(let j=-2;j<=2;j++){
      n.box(x+.27*j,y+.89,z,.027,.04,1.05,honey)
      for(const t of both)n.box(x+.27*j,y+.92,z+.14*t,.167,.097,.209,0xbb5c28,'detail:dough')
    }
    stop(1.8,1.04,1.4)
  }else if(kind==='cash'||kind==='cake'||kind==='mirror'){
    const top=table(m,x,y,z,1.79,.71)
    if(kind==='mirror'){
      m.box(x,top+.42,z,.1,.84,.17,oak)
      for(let j=0;j<16;j++){
        const pt=i=>[x+.36*Math.cos(i*Math.PI/8),top+.48+.36*Math.sin(i*Math.PI/8),z-.12]
        const p=[x,top+.48,z-.12]
        n.quad('detail:gilt',gold,pt(j+1),pt(j),p,p)
        n.beam(pt(j),pt(j+1),.055,.05,honey)
      }
    }else if(kind==='cake'){
      for(let j=-2;j<=2;j++)for(const s of both)n.lathe(x+j*.31,top,z+s*.15,[[.13,0],[.14,.078],[.11,.13],[0,.13]],0xe5ae55,'detail:dough',8)
    }else{
      n.box(x-.42,top+.025,z,.63,.05,.52,linen,'paper')
      for(let j=0;j<7;j++)n.box(x-.66+j*.081,top+.053,z,.016,.008,.36,oak)
      for(let j=0;j<3;j++)n.lathe(x+.13+j*.26,top,z,[[.09,0],[.09,.12+.062*j],[0,.12+.062*j]],gold,'detail:gilt',10)
    }
    stop(1.79,.71,kind==='mirror'?1.65:1.04)
  }else if(kind==='chest'){
    m.box(x,y+.43,z,1.61,.86,.74,oak)
    m.box(x,y+.89,z,1.66,.12,.78,honey)
    for(const t of both)n.box(x+t*.55,y+.51,z,.058,.91,.8,gold)
    n.box(x,y+.69,z-.39,.13,.25,.036,gold)
    stop(1.66,.8,.96)
  }else{
    const bed=kind==='bed'
    stand(.41,2.22,bed?1.13:.58)
    if(bed){
      m.box(x,y+.49,z,2.19,.16,1.09,blue,'loom')
      n.box(x-.79,y+.65,z,.37,.16,.92,linen,'loom')
      n.box(x+.54,y+.67,z,.82,.2,1.07,plum,'loom')
    }
    stop(2.22,bed?1.13:.58,bed?.77:.41)
  }
}

export function wineRooms(m,n,block,l){
  for(const [i,pair] of l.rooms.entries())for(const [j,kind] of pair.entries()){
    fitting(m,n,block,(j*2-1)*(l.w/2-(kind==='stage'?1.97:1.6)),l.deck[i],l.d/2-.89,kind)
  }
}
