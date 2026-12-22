import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {sluices,landing as z,deck as y,towTurns,turnDepth,turnHeight} from './sluicePlan.js'

const elm=0xa4744c,oak=0x73422f,tar=0x412d26,red=0x923d2a,green=0x375953
const ash=0x918878,stone=0xb5a88f,rope=0xbb935a,sides=[-1,1]

// Hang the towpath from piles instead of filling in the edge of the canal.
// It turns inland beyond the full footprint of the old switchback stair.
function towpath({r,lane},s,m,n,hit){
  const a=s*lane,edge=a-s*.79
  m.box(a,-.044,1,1.71,.27,22.52,oak)
  hit(a,1,1.71,22.52,.11,-1.47)
  for(let i=0;i<68;i++)n.box(a,.089,-10.085+i*22.52/68,1.72,.043,.32,i%3?elm:oak)
  for(const h of [.34,1.07])m.box(edge,h,1,.103,.103,22.52,tar)
  hit(edge,1,.105,22.52,1.13)
  for(let i=0;i<=8;i++){
    const b=1+(i-4)*2.789
    m.box(edge,-.26,b,.193,2.88,.196,tar)
    n.box(edge,1.15,b,.243,.074,.24,elm)
    m.beam([edge,-1.18,b],[a+s*.79,-.146,b],.16,.17,oak)
    if(i%2===0)for(let j=0;j<3;j++)n.box(edge,.91-.04*j,b,.222,.033,.222,rope)
  }
  for(const [b,h] of towTurns){
    const start=lane+.855,l=r+1.85-start,mid=s*(start+l*.5)
    m.box(mid,-.049,b,l,.302,turnDepth,oak)
    hit(mid,b,l,turnDepth,turnHeight,-1.47)
    for(let j=0;j<7;j++)n.box(mid,.092,b+(j-3)*.344,l,.034,.331,elm)
    const end=h<0?-24:15,depth=Math.abs(h-end)
    m.box((r+3.235)*s,-.079,(h+end)/2,2.95,.189,depth,ash,'stone')
  }
  m.box(s*(r+7.64),-.081,15,10.98,.19,2.17,ash,'stone')
  m.box(s*(r+13.86),-.078,z-1.28,1.97,.19,5.06,stone,'stone')
}

function trestle({r,span,foot},s,m,n,hit){
  const landing=s*span
  for(const v of sides){
    const b=z+v*1.46
    for(const a of [s*(r+.59),s*(span-.386)]){
      m.box(a,1.58,b,.456,3.68,.451,tar)
      m.box(a,.295,b,.729,.63,.76,ash,'stone')
      hit(a,b,.73,.76,3.54)
      n.box(a,3.245,b,.567,.235,.596,elm)
    }
    for(const h of [-.24,.97]){
      m.beam([landing,y+h,b],[s*foot,h,b],.174,h<0?.41:.146,oak,'wood',true)
    }
    for(let j=0;j<=20;j++){
      const a=s*(span+j*.33)
      m.box(a,y-j*.19+.465,b,.113,1.16,.12,oak)
      if(j%5===0)m.box(a,y-j*.19+1.06,b,.17,.16,.17,elm)
    }
    hit(s*(span+3.3),b,6.72,.16,y+1.14)
    // The tow road passes between the two bents. All low braces run
    // transverse to the water underneath the span, never into that road.
    m.beam([s*(r+.59),.61,b],[s*(r-2.56),3.29,b],.244,.28,oak)
    m.box(s*(r+3.53),3.306,b,6.22,.35,.327,oak)
  }
  for(let j=0;j<20;j++){
    const a=s*(span+.33*(j+.5)),h=y-.19*j
    m.box(a,h-.105,z,.331,.21,2.89,elm)
    n.box(a+s*.141,h-.036,z,.047,.072,2.874,tar)
    hit(a,z,.33,2.89,h,h-.21)
  }
  for(const d of [1.65,3.3,4.95]){
    const h=(6.6-d)*y/6.6
    m.box(s*(span+d),h*.5-.125,z,.253,h-.25,2.88,tar)
    hit(s*(span+d),z,.253,2.88,h-.25)
  }
}

function shelter(m,n,hit,x,half,depth,columns,eave,rise,kind){
  const c=kind==='office'?red:green
  for(const side of sides){
    const b=z+side*(depth-.34)
    m.box(x,eave-.198,b,half*2,.393,.28,c)
    m.box(x,eave-.541,b,half*2,.192,.21,oak)
    n.panel('beamPaint',x,eave-.174,b+side*.151,half*2-.32,.281,0xf5e6c7,[0,0,half/1.47,1])
    for(let i=0;i<=columns;i++){
      const a=x+(i/columns*2-1)*(half-.25)
      m.lathe(a,y,b,[[.221,0],[.221,.33],[.159,.426],[.136,eave-y-.17]],c,'wood',10)
      hit(a,b,.4,.4,eave,y)
      for(const u of sides)m.beam([a,eave-1.21,b],[a+.73*u,eave-.361,b],.131,.114,oak)
      if(i===0||i===columns)silkLamp(n,a+Math.sign(x-a)*.58,eave-.63,b+side*.44,1.13)
    }
    m.box(x+side*(half-.25),eave-.22,z,.31,.409,depth*2+.25,tar)
  }
  const roof={hw:half+.81,hd:depth+.85,hip:kind==='office'?.57:.83,
    eave,rise,wing:kind==='office'?.67:.56,sweep:.146,tint:kind==='office'?0x697879:0x797971}
  tiledRoof(m,roof.hw*2,roof.hd*2,rise,'slate',eave,x,null,false,z,0,false,0,roof)
  m.face(0)
  hit(x,z,roof.hw*2,roof.hd*2,eave+rise,eave-.56,roof)
}

// A raised comb in its guides and a geared windlass. The comb stays at
// the deck in this open position. Nothing swings across the swim channel.
function hoist(m,n,hit,r){
  for(const s of sides){
    const a=s*(r-.79),b=z+1.89
    m.box(a,3.447,b,.337,9.69,.336,tar)
    hit(a,b,.351,.347,8.31,-1.43)
    m.beam([a,7.34,b],[a+s*1.94,4.04,b],.217,.248,red)
    m.box(a,7.74,b,.66,.211,.56,red)
    m.box(a,8.32,b,.584,.155,.55,elm)
    const axle=s*2.04
    for(const x of [axle-.77,axle+.77]){
      m.box(x,y+.49,z+1.31,.161,.981,.31,tar)
      n.box(x,y+.92,z+1.31,.25,.283,.414,elm)
    }
    m.beam([axle-1.24,y+.99,z+1.31],[axle+1.24,y+.99,z+1.31],.26,.26,oak)
    for(let j=0;j<13;j++){
      const x=axle+.087*(j-6)
      n.beam([x-.039,y+.99,z+1.31],[x+.039,y+.99,z+1.31],.431,.43,rope)
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,x=axle+s*1.114
      n.beam([x,y+.99,z+1.31],[x,y+.99+.651*Math.sin(a),z+1.31+.651*Math.cos(a)],.087,.072,oak)
    }
    hit(axle,z+1.27,2.52,1.21,y+1.74,y)
    for(const [a,b] of [[[axle,y+1.17,z+1.31],[axle,7.68,z+2.22]],[[axle,7.68,z+2.22],[axle,6.63,z+2.34]]])
      n.beam(a,b,.083,.081,rope,'reed')
    m.box(axle,7.57,z+2.07,.346,.432,.633,tar)
  }
  m.box(0,7.58,z+1.89,2*r,.465,.35,red)
  for(let j=-10;j<=10;j++){
    const x=j*.378
    m.box(x,5.342,z+2.174,.159,2.89,.164,tar)
  }
  for(const h of [4.44,6.464])m.box(0,h,z+2.174,2*r-1.61,.222,.23,oak)
}

export function buildSluices(root,props,art,solid){
  for(const lot of sluices){
    const {x,z:b,title,kind,yaw,r,point,span,u,v}=lot
    const m=meshWriter(art),n=meshWriter(art),axis=[u,v]
    function hit(a,b,w,d,h,min=0,roof){
      const [x,z]=point(a,b)
      solid.push({x,z,w:w/2,d:d/2,h,min,axis,roof})
    }
    m.box(0,y-.197,z,2*span,.394,3.94,oak)
    hit(0,z,2*span,3.94,y,3.1)
    const count=Math.ceil(2*span/.319),step=2*span/count
    for(let i=0;i<count;i++)n.box(-span+step*(i+.5),y-.013,z,step-.012,.042,3.91,i%4?elm:oak)
    for(const s of sides){
      towpath(lot,s,m,n,hit)
      trestle(lot,s,m,n,hit)
      m.box(0,y-.493,z+s*1.816,span*2,.339,.215,tar)
      m.box(0,y+.991,z+s*1.86,span*2,.14,.16,red)
      m.box(0,y+.254,z+s*1.86,span*2,.13,.124,oak)
      hit(0,z+s*1.86,span*2,.171,y+1.08,y)
      for(let j=-17;j<=17;j++){
        m.box(j*(span-.124)/17,y+.528,z+s*1.86,.091,1.096,.092,oak)
      }
      if(kind==='office'){
        m.box(s*6.44,y+.47,z-s*1.274,2.88,.94,.628,oak)
        m.box(s*6.44,y+.99,z-s*1.274,3.03,.126,.81,elm)
        hit(s*6.44,z-s*1.274,3.03,.83,y+1.06,y)
        for(let j=0;j<8;j++)n.box(s*6.72,y+1.1+j*.081,z-s*1.274,.632,.079,.425,j%3?green:rope,'loom')
      }
      if(kind==='sill'){
        const a=s*(r-.22)
        m.box(a,.79,z-2.09,.374,4.481,.344,stone,'stone')
        hit(a,z-2.09,.38,.35,3.03,-1.468)
        for(let i=0;i<19;i++)n.box(a,-.968+i*.2,z-2.277,i%5?.161:.332,.054,.044,tar)
        for(const t of sides)for(const h of [1.01,1.28,1.55])
          m.box(s*7.21,y+h,z+t*1.49,3.43,.159,.154,green)
      }
    }
    if(kind==='hoist')hoist(m,n,hit,r)
    else if(kind==='office')shelter(m,n,hit,0,10.89,1.94,7,7.84,2.26,kind)
    else shelter(m,n,hit,0,4.453,1.94,3,7.19,1.98,kind)
    place(root,m.finish(title),x,0,b,yaw)
    place(props,n.finish(title+'·守具'),x,0,b,yaw)
  }
}
