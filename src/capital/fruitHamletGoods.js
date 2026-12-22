import {table,teaService} from '../architecture/shops.js'

const oak=0x4c3024,elm=0x96653c,cane=0xc59b59,iron=0x4c4740,sides=[-1,1]
const hues=[0xdf7928,0xbe4f21,0xe09835,0xd2652b]

function fruit(n,x,y,z,i){
  n.lathe(x,y,z,[[.023,-.09],[.108,-.04],[.114,.043],[.061,.083],[0,.078]],hues[i%4],'wood',6)
  n.lathe(x,y+.073,z,[[.061,0],[.02,.032],[0,.041]],0x635321,'wood',4)
}
function hamper(m,n,x,y,z,full=true){
  m.lathe(x,y,z,[[.31,0],[.49,.56],[.46,.71],[.406,.71],[.395,.56],[0,.08]],cane,'reed',12)
  for(const [h,r] of [[.08,.35],[.53,.493],[.68,.48]])n.lathe(x,y+h,z,[[r,0],[r,.04]],elm,'wood',12)
  for(const s of sides)n.beam([x+s*.436,y+.68,z],[x,y+1.04,z],.042,.044,oak)
  if(!full)return
  m.lathe(x,y+.53,z,[[.413,0],[.39,.143],[0,.236]],0xb94f1f,'wood',9)
  for(let i=0;i<9;i++)fruit(n,x+.306*Math.sin(i*.698),y+.723,z+.306*Math.cos(i*.698),i)
  for(const s of sides)fruit(n,x+s*.072,y+.811,z+s*.096,s+2)
}

export function hall(m,n,block){
  const y=table(m,3.47,.16,0,2.2,1.18,true)
  teaService(n,3.41,y,0)
  block(3.47,0,2.2,1.18,y+.29,.16)
  for(const s of sides){
    m.box(3.47,.63,s*1.13,1.83,.11,.4,elm)
    for(const t of sides)m.box(3.47+t*.69,.38,s*1.13,.14,.47,.34,oak)
    block(3.47,s*1.13,1.83,.4,.69,.16)
  }
  m.box(-3.79,.46,-.69,2.72,.6,1.95,oak)
  m.box(-3.79,.84,-.69,2.67,.17,1.86,0x506865,'loom')
  m.box(-4.69,1.03,-.69,.46,.23,1.27,0xb4996e,'reed')
  for(let i=0;i<3;i++)n.box(-2.91,.97+i*.087,-.69,.69,.088,1.74,i===1?0xcdb288:0x87442f,'loom')
  block(-3.79,-.69,2.72,1.95,1.2,.16)
  hamper(m,n,-4.62,.16,1.55,false)
  block(-4.62,1.55,1,1,1.2,.16)
}

// The upper stone turns around the pin. Keep the feed eye off-centre,
// the lever under its collar and a receiving jar below the runnel.
export function mill(m,n,block){
  const x=-3.38,z=-.35
  m.lathe(x,.16,z,[[.87,0],[.73,.51],[1.17,.66],[1.17,.83],[1.06,.83],[1.06,.74],[0,.74]],0x948577,'stone',20)
  m.lathe(x,.9,z,[[.9,0],[.93,.29],[.92,.35],[0,.35]],0x716965,'stone',20)
  m.lathe(x,1.25,z,[[.87,0],[.9,.05],[.9,.34],[.85,.39],[0,.39]],0xa59c8c,'stone',20)
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10,c=Math.cos(a),s=Math.sin(a)
    n.beam([x+c*.91,1.38,z+s*.91],[x+c*.91,1.52,z+s*.91],.018,.021,0x615953,'stone')
  }
  n.lathe(x-.39,1.642,z+.28,[[.135,0],[0,.008]],0x322821,'wood',10)
  m.box(x,1.72,z,.16,.31,.16,oak)
  m.beam([x,1.65,z],[x+1.18,1.65,z+1.2],.12,.12,elm)
  m.lathe(x+1.18,1.59,z+1.2,[[.077,0],[.078,.53],[0,.53]],oak)
  for(const t of [-1,0,1])m.box(x+t*.119,.92+Math.abs(t)*.043,z+1.32,.115,.081,.59,0x928377,'stone')
  m.lathe(x,.16,z+1.65,[[.24,0],[.39,.33],[.28,.56],[.29,.61],[.21,.61],[.22,.49],[0,.33]],0x634330,'glaze',12)
  block(x,z,2.37,2.37,1.85,.16)
  block(x+1.05,z+1.08,.47,.48,2.14,.16)
  block(x,z+1.65,.8,.8,.94,.16)
  const y=table(m,3.67,.16,-.7,2.88,1.54)
  block(3.67,-.7,2.88,1.54,1.99,.16)
  hamper(m,n,4.38,y,-.7)
  m.lathe(3,y,-.7,[[.46,0],[.56,.18],[.51,.21],[.43,.104],[0,.06]],cane,'reed',12)
  for(const s of sides){
    hamper(m,n,3.63+s*.67,.16,1.38,s>0)
    block(3.63+s*.67,1.38,1,1,1.21,.16)
  }
}

export function rack(m,n,block){
  for(const s of sides){
    const x=s*3.57
    for(const t of sides){
      m.box(x+t*1.31,1.51,-.33,.12,2.7,.13,elm)
      m.beam([x+t*1.31,.17,1.33],[x+t*1.31,1.32,-.33],.1,.1,oak)
    }
    m.box(x,2.8,-.33,3.15,.16,.17,oak)
    for(let i=0;i<6;i++){
      const u=x+(i-2.5)*.408,count=4+(i+(s+1))%3
      m.box(u,2.76-count*.132,-.33,.028,count*.264,.032,cane)
      for(let j=0;j<count;j++)fruit(n,u,2.52-j*.25,-.33,i+j)
    }
    m.box(x,.98,.51,3.07,.101,1.35,cane,'reed')
    for(const t of sides){
      m.box(x+t*1.39,.56,.95,.097,.81,.11,oak)
      m.box(x,1.066,.51+t*.658,3.11,.091,.047,elm)
    }
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.987
      m.lathe(u,1.031,.49,[[.39,0],[.441,.094],[.415,.141],[.36,.064],[0,.054]],elm,'reed',10)
      n.lathe(u,1.087,.49,[[.36,0],[.29,.059],[0,.065]],0xd48639,'wood',10)
      for(let j=0;j<7;j++)fruit(n,u+.235*Math.sin(j*.898),1.18,.49+.235*Math.cos(j*.898),i+j)
    }
    block(x,.49,3.14,1.68,1.32,.16)
    block(x,-.33,3.14,.24,2.89,.16)
  }
}

// Axle across the bed, twin shafts toward the road. Build the wheels in
// their vertical plane, including the iron tyre, hub and mortised spokes.
export function cart(m,n,block){
  const x=-4.12,z=-.82
  m.box(x,.94,z,1.64,.17,2.28,elm)
  m.box(x,.78,z,2.53,.17,.18,oak)
  for(const s of sides){
    const u=x+s*1.02
    const spoke=(r,i)=>[u,.79+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)]
    for(let i=0;i<16;i++){
      m.beam(spoke(.58,i),spoke(.58,i+1),.113,.125,oak)
      n.beam(spoke(.64,i),spoke(.64,i+1),.134,.033,iron)
      if(i%2===0)m.beam([u,.79,z],spoke(.57,i),.068,.075,elm)
    }
    for(const t of sides)m.box(x+s*.78,1.27,z+t*1.05,.094,.68,.1,oak)
    m.box(x+s*.78,1.46,z,.094,.118,2.35,elm)
    m.beam([x+s*.53,.86,z],[x+s*.57,.39,2.84],.116,.133,oak)
    m.box(x+s*.56,.355,1.88,.138,.39,.13,elm)
    hamper(m,n,x,1.026,z+s*.532)
  }
  block(x,z,2.5,2.34,2.07,.16)
  block(x,1.61,1.3,2.56,.95,.16)
  for(let i=-1;i<=1;i++){
    const v=i*1.43
    hamper(m,n,4.41,.16,v,i===0)
    block(4.41,v,1,1,1.2,.16)
  }
  for(const s of sides)m.box(3.18,1.52,s*2.16,.16,2.72,.17,oak)
  for(let i=0;i<5;i++)m.box(3.18,1.2+i*.19,0,.093,.115,4.69,elm)
  block(3.18,0,.17,4.68,2.9,.16)
}

export function stock(m,n,block){
  for(const [x,y,z] of [[-3.67,.16,1.93],[4.19,.16,.04],[-4.39,3.56,.48],[4.39,3.56,.48]]){
    for(const s of sides)for(const t of sides)m.box(x+1.46*s,y+1.16,z+.52*t,.118,2.32,.13,oak)
    for(const h of [.29,1.38,2.31])m.box(x,y+h,z,3.17,.13,1.23,elm)
    for(const t of [-1,0,1]){
      hamper(m,n,x+t,y+.36,z,t===0)
      n.box(x+t,y+1.79,z,.89,.68,.89,cane,'reed')
      for(const s of sides)n.box(x+t+.25*s,y+1.79,z,.065,.703,.91,oak)
    }
    block(x,z,3.17,1.23,y+2.38,y)
  }
}
