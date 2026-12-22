import {coverMarket} from './marketRoofs.js'
import {hanging,table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {books} from './wares.js'
import {scroll} from './zhouPaper.js'
import {scrollPress} from './panScrolls.js'

const wood=0x895434,ink=0x4d3025,red=0x843422,gold=0xba8c4a,pine=0x355553
const sides=[-1,1],stone=0x938676,lime=0xd9c8aa
// Open at both ends. A merchant's long table and the browsing rail
// are offset so the side aisle opens directly into the printing court.
function bookHall(m,n,far,block,a,b,h,pitch,edition){
  for(const s of sides){
    const x=s*a
    m.box(x,1.01,0,.16,2,b*2,wood)
    block(x,0,.17,2*b,h)
    for(let i=-4;i<=4;i++)m.box(x,2.39,i*.716,.14,4.52,.082,ink)
    for(const out of [m,far]){
      out.box(x,h-.38,0,.28,.46,2*b+.58,red)
      out.box(x*.63,1.71,-b,a*.74,3.44,.19,lime,'lime')
    }
    block(x*.63,-b,a*.74,.2,3.44)
    for(let k=0;k<3;k++){
      const u=s*a*(.387+k*.242)
      scroll(n,u,-b+.164,2.35,a*.16,1.82,(k+edition)%3)
      m.box(u,.86,-b+.115,a*.236,1.46,.057,ink)
    }
    const u=s*pitch
    silkLamp(n,u*.55,h-.5,b+.44,1.07)
    hanging(n,u,h-.52,b+.28,pitch-.13,.84,(edition+(s>0?1:2))%4,.085,true)
    if(s<0){
      table(m,u,.02,1.53,pitch-.5,1.21,true)
      for(let i=-1;i<=1;i++)books(n,u+i*(pitch-.79)*.327,1.62,3+(i+edition+3)%4,.78)
      block(u,1.53,pitch-.5,1.21,1.18)
      scrollPress(m,block,u,.02,-b+.52)
    }else{
      table(m,u,.02,-.69,1.54,3.84,true)
      block(u,-.69,1.54,3.84,1.08)
      for(let i=0;i<4;i++)books(n,u-.24,i*.72-1.64,3+(edition+i)%3,.78)
      m.box(u+.35,.791,-1.13,.518,.027,2.31,0xead6b1,'fibrePaper')
      for(let i=0;i<4;i++)n.box(u+.5-.102*i,.81,-1.13,.029,.009,1.956,ink)
    }
  }
  m.box(0,h-.79,-b,2*a,.33,.29,red)
  block(0,-b,2*a,.29,h,h-.955)
}

// The spectators enter through the central aisle or at the two open
// ends. The rear crossover runs behind a free-standing painted screen.
function theatre(m,n,far,block,a,b,h){
  const level=1.1,depth=b-2,edge=a-2.88
  for(const out of [m,far]){
    out.box(0,.557,-2-depth/2,2*a,1.085,depth,wood)
    out.box(0,level-.102,-2-depth/2,2*a+.06,.21,depth+.07,red)
    out.box(0,3.82,-b,2*a,7.61,.21,lime,'lime')
    out.box(0,3.2,-4.74,11.2,4.27,.2,pine)
    out.box(0,h-.67,-1.85,2*a+1,.53,.39,red)
    out.box(0,h-1.1,-1.85,2*a+1,.12,.42,gold)
    for(const s of sides){
      out.box(edge*s,h/2,-1.85,.44,h,.44,red)
      out.box(a*s,h-.28,0,.42,.45,b*2+.73,ink)
      out.box(s*(a-1.02),2.5,-4.8,2,3,.24,wood)
    }
  }
  block(0,-b,2*a,.22,h)
  block(0,-2-depth/2,2*a,depth,level)
  block(0,-4.74,11.2,.22,5.33,level)
  for(let i=0;i<5;i++){
    const y=.2+i*.18,z=-.38-.36*i
    m.box(0,y/2,z,3.46,y,.36,wood)
    n.box(0,y-.038,z+.17,3.5,.07,.067,gold)
    block(0,z,3.46,.36,y)
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.52
    scroll(n,x,-4.59,3.18,1.38,3.73,(i+3)%3)
    m.box(x,5.29,-4.62,1.54,.19,.32,gold)
  }
  for(let i=-6;i<=6;i++){
    const x=1.38*i
    hanging(n,x,h-1.12,-1.71,1.39,.96+.35*(1-Math.abs(i)/6),i%3?1:3,.082,true)
  }
  for(const s of sides){
    block(a*s,0,.28,b*2,h,h-.53)
    block(edge*s,-1.85,.44,.44,h)
    block(s*(a-1.02),-4.8,2,.24,4,level)
    for(const z of [-4.97,-1.85,2.1]){
      m.box(a*s,h/2,z,.322,h,.322,ink)
      block(a*s,z,.33,.33,h)
      m.beam([s*a,h-1.95,z],[s*(a-1.74),h-.47,z],.263,.31,red)
      m.box(s*a,h-.64,z,1.01,.31,.82,red)
    }
    for(const t of [-2.53,-1.23,.19,1.6])m.box(s*(edge+t*.16),h-.63+t*.17,-1.85,1.31+.34*t,.22,.94,pine)
    hanging(n,s*edge,h-1.12,-1.59,1.5,4.87,1,.139,true)
    for(let i=0;i<3;i++)silkLamp(n,s*(3.39+2.04*i),h-1.03,-1.12,1.55)
    // Bench tiers terminate before both side exits. Leave a transverse
    // passage between the front row and the stage.
    const width=a-5.12,x=s*(2.18+width/2)
    for(let j=0;j<4;j++){
      const z=1.64+j*1.17,y=.02+j*.19
      m.box(x,y/2,z,width,y,1.17,ink)
      block(x,z,width,1.17,y)
      m.box(x,y+.29,z,width-.17,.43,.42,wood)
      m.box(x,y+.52,z,width,.069,.48,j%2?pine:red,'loom')
      block(x,z,width,.48,y+.56,y)
      for(const t of sides)m.box(x+t*(width/2-.19),y+.151,z,.18,.3,.37,ink)
    }
    // Drum and gong boxes face the actors' return aisle.
    const u=s*6.81
    m.box(u,1.24,-4.04,1.43,.28,1.54,ink)
    m.lathe(u,1.38,-4.04,[[.47,0],[.55,.36],[.47,.72],[0,.72]],s>0?red:gold,'wood',16)
    n.lathe(u,2.102,-4.04,[[.47,0],[0,0]],0xc9b37b,'paper',16)
    block(u,-4.04,1.43,1.54,2.12,level)
  }
}
export function fairHall(m,n,far,block,lot){
  const {x,z,w,d,dir,eave:h,use}=lot,stage=use==='stage',bays=stage?7:3
  const a=w/2-.2,b=d/2-.2,pitch=2*a/bays
  coverMarket(m,far,block,lot,stage?
    {hip:.89,wing:1.19,crown:true,sweep:.4,tint:0x5f716b}:
    {hip:.39,wing:.49,tint:0x6a7371})
  n.face(dir>0?0:2,x,z)
  m.box(0,-.082,0,w+.47,.204,d+.48,stone,'stone')
  block(0,0,w+.47,d+.48,.02)
  for(const s of sides){
    const v=s*b
    for(const out of [m,far])out.box(0,h-.31,v,w+.53,.43,.38,red)
    for(let i=0;i<=bays;i++){
      const u=i*pitch-a
      for(const out of [m,far])out.box(u,h/2,v,.26,h,.26,ink)
      block(u,v,.28,.28,h)
      m.box(u,.22,v,.412,.439,.412,stone,'stone')
      m.box(u,h-.57,v,.57,.28,.65,pine)
      m.box(u,h-.24,v,.89,.29,1.04,wood)
      if(s>0){
        m.box(u,h-.24,0,.26,.39,d+1.57,wood)
        if(stage&&i<bays)silkLamp(n,u+pitch/2,h-.53,v+.35,1.52)
      }
    }
  }
  if(stage)theatre(m,n,far,block,a,b,h)
  else bookHall(m,n,far,block,a,b,h,pitch,Math.abs(Math.round(x+z))%3)
}

// Suspend lanterns from facing beams without posts in the cartway.
// The short end pieces pass through the fascia at the beam rather
// than anchoring the cable to a floating screen at the shop front.
export function fairLights(m,n,name){
  const lines=name==='相国寺北书市'?[
    [12.4,-111.2,13.1,-107.3,4.24,4.19,3],
    [24.7,-111.2,25.4,-107.3,4.14,3.48,3],
    [35.1,-112.7,35.1,-107.3,4.15,3.46,3],
    [42.8,-112.7,44.23,-106.3,4.21,4.27,5],
    [54.67,-112.65,55.3,-106.3,3.48,4.22,4],
    [28.52,-125,31.21,-119.3,4.79,4.15,5]
  ]:name==='潘楼西勾栏'?[
    [-57.8,-150.2,-56.64,-144.3,5.36,3.86,5],
    [-54.43,-150.2,-53.41,-144.3,5.16,3.86,5],
    [-51.06,-150.2,-50.19,-144.3,5.06,3.86,5],
    [-47.69,-150.2,-47,-144.3,5.36,3.86,5]
  ]:[]
  m.face(0);n.face(0)
  for(const [x,z,u,v,start,end,count] of lines){
    const point=f=>[x+(u-x)*f,start+(end-start)*f-.96*f*(1-f),z+(v-z)*f]
    for(let i=0;i<count;i++){
      const p=point((i+.5)/count)
      m.beam(point(i/count),p,.033,.033,ink)
      m.beam(p,point((i+1)/count),.033,.033,ink)
      silkLamp(n,...p,i%2?.72:.91)
    }
  }
}
