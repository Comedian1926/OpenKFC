import {split} from '../architecture/storeyLining.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {volumes} from '../architecture/sanctuary.js'

const red=0x923421,ox=0x712f22,ink=0x40251f,cedar=0x875335
const pine=0x31554a,brass=0xb68b47,stone=0xb6a899,bronze=0x72704d,blue=0x375866
const sides=[-1,1]

// The main aisle under the two galleries is open to the rear court.
// At either end the bells descend in two ranks towards the conductor.
export function musicHall(m,n,block,{w,d,bays},platform,colonnade){
  const y=1.08,h=7.63
  platform(m,n,block,w,d,y,5.21,true)
  colonnade(m,n,block,w,d,y,h,bays)
  for(const s of sides){
    const x=w*.268*s,v=-1.63,span=w*.34
    m.box(x,y+.19,v,span+1.14,.38,3.26,cedar)
    block(x,v,span+1.14,3.26,y+.38,y)
    for(const t of sides){
      const a=x+t*span/2
      m.box(a,y+2.26,v,.28,4.04,.37,ox)
      m.box(a,y+.51,v,.6,.32,2.31,ink)
      n.beam([a,y+3.13,v],[a-t*.91,y+4.23,v],.17,.19,brass,'gilt')
    }
    block(x,v,span+.79,.94,y+4.46,y+.37)
    for(let r=0;r<2;r++){
      const top=y+2.39+r*1.82
      m.box(x,top,v,span+1.11,.28,.34,red)
      m.box(x,top+.14,v,span+1.32,.07,.43,pine)
      const count=r?9:7
      for(let k=0;k<count;k++){
        const f=(k+.5)/count,u=x+(f-.5)*s*(span-.41),a=(r?.197:.28)+.142*f
        const b=top-.53-a*2.37
        m.lathe(u,b,v,[[a,0],[a,.089],[a*.82,a*1.31],[a*.71,a*2.08],[a*.22,a*2.26],[a*.21,a*2.39],[0,a*2.39]],bronze,'gilt',12)
        m.box(u,top-.34,v,.068,.5,.071,brass,'gilt')
        n.lathe(u,b+.17,v,[[a,.01],[a,.06]],brass,'gilt',12)
      }
    }
    for(let i=0;i<3;i++){
      const a=x+(i-1)*span*.29
      m.box(a,y+.19,2.41,1.63,.38,.95,ox)
      m.box(a,y+.42,2.41,1.58,.09,.92,blue,'loom')
      block(a,2.41,1.64,.96,y+.47,y)
    }
    for(const t of sides){
      silkLamp(n,x+t*span*.33,h-.62,d/2+.51,1.57)
      m.box(s*w/2,y+1.23,t*d*.24,.18,2.46,d*.47,ox)
      block(s*w/2,t*d*.24,.18,d*.47,y+2.46,y)
    }
  }
  const roof={eave:h,hw:w/2+1.98,hd:d/2+1.86,rise:5.4,hip:.81,wing:1.11,tint:0x58766d,crown:true}
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'jade',h,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.47,roof)
}

// Two opposed straight flights have different wells. No full-width beam
// or ceiling cuts the high half of either flight.
function landing(m,n,block,w,d,y,sign){
  const z=-sign*2.89,x=-sign*4.5
  const f={x,z,steps:30,dx:sign,dz:0,half:1.09,run:.3}
  split(w,d,f,(a,b,width,depth)=>{
    m.box(a,y-.19,b,width,.38,depth,cedar)
    block(a,b,width,depth,y,y-.38)
  })
  for(let i=0;i<30;i++){
    const u=x+sign*(i+.5)*.3,top=y-6+(i+1)*.2
    m.box(u,top-.118,z,.3,.236,2.18,cedar)
    n.box(u-sign*.126,top-.042,z,.048,.083,2.19,ox)
    block(u,z,.3,2.18,top,top-.24)
  }
  for(const s of sides){
    const v=z+s*1.09
    for(const h of [-.24,.96])m.beam([x,y-6+h,v],[-x,y+h,v],.16,h<0?.33:.14,ox)
    for(let i=0;i<=30;i++){
      const u=x+sign*i*.3
      n.box(u,y-5.53+i*.2,v,.093,1.1,.088,red)
      n.box(u,y+.54,v,.088,1.06,.093,red)
    }
    for(const h of [.17,1.03])m.box(0,y+h,v,9.12,.14,.17,red)
    block(0,v,9,.16,y+1.14,y-6)
  }
  m.box(x,y+.53,z,.15,1.06,2.18,red)
  block(x,z,.15,2.18,y+1.06,y)
}

function armillary(m,n,block,y){
  const z=-1.47
  m.lathe(0,y,z,[[1.94,0],[1.94,.22],[1.71,.36],[1.71,.53],[0,.53]],stone,'stone',24)
  for(const s of sides){
    m.box(s*1.34,y+1.56,z,.19,2.29,.26,bronze,'gilt')
    m.box(s*1.34,y+.63,z,.44,.29,1.08,brass,'gilt')
  }
  block(0,z,3.74,3.63,y+4.08,y)
  m.box(0,y+2.57,z,3.74,.124,.124,brass,'gilt')
  for(const [r,tilt,tone] of [[1.58,0,bronze],[1.44,.96,brass],[1.31,1.57,bronze],[1.17,-.72,brass]]){
    const pt=t=>[r*Math.cos(t),y+2.57+r*Math.sin(t)*Math.cos(tilt),z+r*Math.sin(t)*Math.sin(tilt)]
    for(let i=0;i<48;i++){
      const t=i*Math.PI/24
      m.beam(pt(t),pt(t+Math.PI/24),.074,.087,tone,'gilt')
      if(i%3===0)n.box(...pt(t),.116,.13,.116,brass,'gilt')
    }
  }
  m.lathe(0,y+2.25,z,[[.03,0],[.24,.08],[.32,.32],[.24,.56],[0,.64]],blue,'gilt',16)
}

export function skyTower(m,n,block,platform,railing){
  platform(m,n,block,25.2,17,1.62,6.2,true)
  for(const [i,[w,d,y,bays]] of [[25.2,17,1.62,7],[21.8,14.4,7.62,7],[18.4,12,13.62,5]].entries()){
    const a=w/2-(i?1.12:0),b=d/2-(i?.85:0),h=y+(i===2?5.82:4.81)
    if(i){
      landing(m,n,block,w,d,y,i===1?1:-1)
      railing(m,n,block,w-.22,d-.22,y)
    }
    for(const s of sides){
      m.box(0,h-.34,s*b,a*2+.81,.52,.42,pine)
      m.box(0,h-.62,s*b,a*2+.73,.11,.49,brass,'gilt')
      m.box(s*a,h-.38,0,.42,.51,b*2+.51,ox)
      n.face(s>0?0:2)
      n.panel('beamPaint',0,h-.34,b+.216,2*a,.41,0xe9bc7a,[0,0,bays,1])
      n.face(0)
      for(let j=0;j<=bays;j++){
        const x=(2*j/bays-1)*a
        m.lathe(x,y,s*b,[[.33,0],[.33,.19],[.23,.23],[.195,h-y-.47]],red,'wood',12)
        block(x,s*b,.48,.48,h,y)
        for(let k=0;k<3;k++)m.box(x,h-.62+k*.23,s*(b+.26*k),.57+k*.26,.22,.44,k===1?blue:ox)
        n.beam([x,h-1.36,s*b],[x,h-.31,s*(b-1.27)],.16,.16,cedar)
        if(j===1||j===bays-1)silkLamp(n,x,h-.54,s*(b+.52),1.31)
      }
      for(const v of [-.49,0,.49]){
        m.box(s*a,(h+y)/2,b*v,.38,h-y,.38,red)
        block(s*a,b*v,.38,.38,h,y)
      }
      if(i<2){
        const x=s*(a-1.33)
        m.box(x,y+.53,0,1.25,1.06,5.84,cedar)
        for(let k=-2;k<=2;k++)volumes(n,x,y+1.06,k*1.05,3,k%2?pine:ox)
        block(x,0,1.25,5.84,y+1.48,y)
      }
    }
    if(i<2){
      const innerW=i?18.4:21.8,innerD=i?12:14.4
      const width=w+3.8,depth=d+3.73
      tiledRoof(m,width,depth,1.19,'jade',h,0,[innerW,innerD])
      for(const s of sides){
        block(s*(width+innerW)/4,0,(width-innerW)/2,depth,y+6,h-.36)
        block(0,s*(depth+innerD)/4,innerW,(depth-innerD)/2,y+6,h-.36)
      }
    }else{
      const roof={eave:h,hw:10.43,hd:7.31,rise:5.84,hip:.94,wing:1.34,tint:0x52736b,crown:true}
      tiledRoof(m,2*roof.hw,2*roof.hd,roof.rise,'jade',h,0,null,false,0,0,false,0,roof)
      block(0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.51,roof)
    }
  }
  armillary(m,n,block,13.62)
}
