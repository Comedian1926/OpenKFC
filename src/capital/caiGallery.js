import {tiledRoof} from '../architecture/roof.js'
import {split} from '../architecture/storeyLining.js'
import {hanging,teaService,table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {screen} from '../architecture/joinery.js'

const oak=0x845132,wood=0x542d20,red=0x963d27,ink=0x41302a,paper=0xdec096
const jade=0x36554c,slate=0x626b6d,stone=0x9b8674,gold=0xbc904b,sides=[-1,1]
const floor=4.02,crossing=1.26

// Two separate timber frames share a covered high passage. The landing
// on the outer gable of each building remains open all the way to the stair.
export function banquet(m,n,far,block,{x,z,w,d,eave:h,rise,link}){
  const a=w/2-.16,b=d/2-.16,edge=link>0?jade:red
  const profile={hw:w/2+1,hd:d/2+1,eave:h,rise,hip:link>0?.84:.33,
    wing:link>0?1.09:.71,tint:link>0?0x627373:0x84776a,sweep:.18}
  block(0,0,w+2,d+2,h+rise,h-.47,profile)
  for(const out of [m,far]){
    tiledRoof(out,w+2,d+2,rise,'slate',h,x,null,false,z,0,false,0,profile)
    out.face(0,x,z)
    out.box(0,h-.31,0,w,.28,d,wood)
    out.box(0,h/2,-b,w,h,.21,paper,'lime')
    out.box(0,floor-.16,b+.46,w+.31,.32,.34,red)
    out.box(0,floor+.96,b+.51,w+.1,.14,.17,red)
    out.box(0,floor+.17,b+.51,w+.1,.11,.11,wood)
    out.box(0,h-.47,b,w+.41,.61,.41,edge)
    out.box(0,h-.81,b,w+.4,.085,.43,gold)
    for(const s of sides){
      out.box(a*s,1.98,0,.21,3.96,d,paper,'lime')
      const back=s===link?crossing-1.46:b
      out.box(s*a,(h+floor)/2,(back-b)/2,.21,h-floor,b+back,paper,'lime')
      if(s===link)out.box(s*a,(h+floor)/2,(crossing+1.46+b)/2,.21,h-floor,b-crossing-1.46,paper,'lime')
      for(let j=0;j<3;j++){
        const u=s*a*(2*j+1)/5
        out.box(u,h/2,b,.26,h,.27,red)
        out.box(u,.23,b,.43,.46,.43,stone,'stone')
        out.box(u,h-.79,b,.59,.37,.82,wood)
        out.box(u,h-.43,b,.88,.33,1.71,edge)
        out.box(u,h-.25,0,.23,.46,d+1.7,wood)
        out.beam([u,2.85,b],[u,3.64,b+.97],.14,.16,wood)
      }
      for(const k of [1,2]){
        const u=s*a*k*.4
        out.box(u,1.36,b-1.06,a*.4,2.7,.17,oak)
        out.box(u,1.63,b-.96,a*.4-.21,1.68,.06,paper,'paper')
      }
    }
    // The flat part behind the lean-to is a real balcony.
    out.box(0,floor-.15,b+.26,w,.3,.56,oak)
    out.beam([0,3.76,b+.21],[0,3.39,b+1.27],w+.64,.156,slate,'tiles')
    out.box(0,3.29,b+1.24,w+.75,.15,.12,wood)
  }
  n.face(0,x,z)
  m.box(0,-.08,0,w+.37,.2,d+.37,stone,'stone')
  block(0,0,w+.37,d+.37,.02)
  block(0,-b,w,.21,h)
  block(0,b+.51,w,.14,floor+1.02,floor)
  block(0,b+.26,w,.56,floor,floor-.3)
  block(0,b+.88,w+.64,.92,3.84,3.27)
  for(const s of sides){
    block(s*a,0,.21,d,floor)
    if(s!==link)block(s*a,0,.21,d,h,floor)
    else for(const t of sides){
      const end=crossing+1.46*t
      block(s*a,(t*b+end)/2,.21,b-t*end,h,floor)
    }
    for(let j=0;j<3;j++){
      const u=s*a*(2*j+1)/5
      block(u,b,.26,.27,h)
      n.beam([u,h-1.61,b],[u,h-.62,b-1.11],.16,.17,wood)
      silkLamp(n,u,3.27,b+.82,1.02)
      if(j===1)hanging(n,u,h-.71,b+.51,1.21,2.14,link>0?1:0,.078,true)
    }
    for(const k of [1,2]){
      const u=s*a*k*.4
      block(u,b-1.06,a*.4,.19,2.71)
      screen(n,u,1.63,b-.92,a*.4-.26,1.68,7,1)
    }
    for(const y of [.02,floor]){
      const u=s*3.28,v=y===floor?-.55:1.33
      const top=table(m,u,y,v,2.51,.89,true)
      block(u,v,2.51,.89,top+.22,y)
      teaService(n,u,top,v)
      silkLamp(n,u,y===floor?6.91:3.69,v,1.14)
      for(const t of sides){
        m.box(u,y+.23,v+t*.86,2.29,.46,.39,oak)
        block(u,v+t*.86,2.29,.39,y+.46,y)
      }
    }
  }
  for(let i=0;i<37;i++)n.box(w*(i/36-.5),floor+.55,b+.51,.09,.98,.09,red)
  for(let j=0;j<35;j++)n.box((j-17)*.414,3.36,b+1.29,.21,.13,.17,slate,'tiles')
  const stair={x:-3.2,z:-3.05,half:1.1,run:.32,steps:20,dx:1,dz:0}
  split(w,d,stair,(u,v,l,r)=>{
    m.box(u,floor-.16,v,l,.32,r,oak)
    block(u,v,l,r,floor,floor-.32)
  })
  for(let j=0;j<20;j++){
    const u=-3.04+j*.32,y=.02+(j+1)*.2
    m.box(u,y/2,-3.05,.32,y,2.2,oak)
    n.box(u-.14,y-.04,-3.05,.055,.08,2.21,wood)
    block(u,-3.05,.32,2.2,y)
  }
  for(const s of sides){
    const v=-3.05+s*1.1
    m.beam([-3.2,1.06,v],[3.2,5.06,v],.13,.13,wood)
    for(let i=0;i<=20;i++){
      const u=-3.2+i*.32
      n.box(u,.59+i*.2,v,.11,1.06,.11,oak)
      n.box(u,4.54,v,.08,1.03,.08,red)
    }
    m.box(0,5.02,v,6.4,.12,.16,red)
    block(0,v,6.4,.15,5.11)
  }
  m.box(-3.2,4.55,-3.05,.19,1.07,2.21,wood)
  block(-3.2,-3.05,.19,2.21,5.09,floor)
  if(link>0){
    const u=a+2.16,v=crossing
    const cap={eave:6.94,rise:.86,hip:0,wing:0,hw:2.38,hd:1.91,tint:slate}
    for(const out of [m,far]){
      tiledRoof(out,4.76,3.82,.86,'house',6.94,x+u,null,false,z+v,0,false,0,cap)
      out.face(0,x,z)
      out.box(u,floor-.19,v,4.36,.38,2.96,oak)
      for(const s of sides){
        const b=v+1.39*s
        out.box(u,3.53,b,4.39,.63,.32,red)
        out.box(u,floor+.95,b,4.36,.17,.19,red)
        out.box(u,6.68,b,4.36,.36,.23,jade)
        for(const t of sides){
          out.box(u+t*1.94,5.41,b,.19,2.81,.19,oak)
          out.beam([u+t*1.98,2.52,b],[u+t*.94,3.41,b],.19,.21,wood)
        }
      }
    }
    block(u,v,4.36,2.96,floor,3.21)
    block(u,v,4.76,3.82,7.8,6.48,cap)
    for(const s of sides){
      silkLamp(n,u,6.57,v+s*1.21,.87)
      block(u,v+s*1.39,4.41,.21,5.04,floor)
      for(let k=-6;k<=6;k++)n.box(u+k*.31,4.48,v+s*1.39,.096,.88,.1,oak)
    }
  }
  for(const out of [m,n,far])out.face(0)
}
