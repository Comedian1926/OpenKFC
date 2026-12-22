import {coverMarket} from './marketRoofs.js'
import {columnBase,corbel} from '../architecture/joinery.js'
import {hanging,porcelain,table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scroll} from './zhouPaper.js'

const sides=[-1,1],oak=0x523127,wood=0x925738,red=0x903925,pine=0x325955
const gold=0xc5934a,stone=0x8d8173,lime=0xd8c39f,bamboo=0xcf9c59
const roofs={
  ribs:{hip:.09,wing:.16,tint:0x77736a},
  paint:{hip:.51,wing:.63,tint:0x697978},
  show:{hip:.93,wing:.94,sweep:.28,tint:0x536a70},
  stands:{hip:.16,wing:.24,tint:0x84796c},
  wheel:{hip:.74,wing:1.18,crown:true,sweep:.41,tint:0x516568}
}

// Each roof has its own walkable slopes, including the two flanking sheds.
// Return all three writers to the lot frame after each offset roof.
export function southFairHall(m,n,far,block,lot){
  const {x,z,w,d,dir,use,eave:h,rise}=lot
  function roof(u,width,depth,height,lift,style){
    const part={...lot,x:x+dir*u,w:width,d:depth,eave:height,rise:lift}
    coverMarket(m,far,(a,...args)=>block(u+a,...args),part,roofs[style])
    for(const out of [m,n,far])out.face(dir>0?0:2,x,z)
  }
  function post(u,v,top,heavy=false){
    const size=heavy?.44:.23
    for(const out of [m,far])out.box(u,top/2,v,size,top,size,heavy?red:oak)
    block(u,v,size+.15,size+.15,.296)
    block(u,v,size,size,top)
    m.box(u,.158,v,size+.15,.276,size+.15,stone,'stone')
    columnBase(n,u,.02,v,heavy)
    m.box(u,top-.42,v,size+.31,.24,size+.45,pine)
    m.box(u,top-.2,v,size+.59,.21,size+.86,wood)
  }
  const a=w/2-.2,b=d/2-.2
  if(use==='wheel'){
    roof(0,9.6,d,h,rise,use)
    for(const s of sides)roof(s*7.35,3.3,d-.6,4.42,1.72,'stands')
    lanternHall(m,n,far,block,post,h,b)
  }else if(use==='stands'){
    // An open strip of sky separates the two lamp-stand ranges.
    const span=(w-4.6)/2
    for(const s of sides){
      const u=s*(w-span)/2
      roof(u,span,d,h,rise,use)
      for(const t of sides){
        const v=t*b
        for(const k of sides)post(u+k*(span/2-.2),v,h)
        for(const out of [m,far])out.box(u,h-.28,v,span+.35,.32,.26,oak)
      }
      for(const out of [m,far])out.box(s*a,h*.5,0,.16,h,d,lime,'lime')
      block(s*a,0,.16,d,h)
      m.box(u,h-.27,0,.2,.32,d+.84,red)
      for(const t of sides){
        const v=t*b*.5,top=t>0?2.54:2.12
        m.box(u,.14,v,1.32,.24,.87,stone,'stone')
        m.box(u,top/2,v,.13,top,.15,oak)
        m.box(u,top,v,1.62,.13,.15,red)
        for(const k of sides){
          n.beam([u,top-.65,v],[u+k*.45,top,v],.085,.09,wood)
          silkLamp(n,u+k*.62,top-.06,v+.21,t>0?1.05:.81)
        }
        block(u,v,1.62,1,top+.065)
      }
    }
  }else{
    roof(0,w,d,h,rise,use)
    const bays=use==='paint'?4:3,pitch=2*a/bays
    for(let j=0;j<=bays;j++){
      const u=j*pitch-a
      for(const s of sides)post(u,s*b,h)
      m.box(u,h-.18,0,.23,.29,d+1.34,wood)
      corbel(n,u,h-.34,b,use==='show',j===0||j===bays)
    }
    for(const s of sides){
      for(const out of [m,far]){
        out.box(0,h-.31,s*b,w+.53,.38,.27,use==='show'?red:oak)
        if(use!=='show')out.box(s*a,h/2,0,.16,h,2*b,lime,'lime')
      }
      if(use!=='show')block(s*a,0,.16,2*b,h)
    }
    if(use==='paint')paintRoom(m,n,far,block,pitch,b,h)
    else if(use==='ribs')ribBench(m,n,block,pitch,b)
    else display(m,n,block,pitch,b,h)
  }
  m.box(0,-.08,0,w+.46,.2,d+.46,stone,'stone')
  block(0,0,w+.46,d+.46,.02)
  for(const out of [m,n,far])out.face(0)
}

// Split bamboo strips on the long bench, bare cages in progressive sizes
// at the counter, with the same collars that accept the finished shades.
function ribBench(m,n,block,p,b){
  const top=table(m,-p,.02,0,1.24,2*b-.64)
  block(-p,0,1.24,2*b-.64,.94)
  for(let j=-5;j<=5;j++)n.box(-p+j*.091,top+.035,0,.07,.07,2*b-.94-.1*Math.cos(j),bamboo)
  table(m,p,.02,b-1,p-.37,1.25)
  block(p,b-1,p-.37,1.25,1.62)
  for(const j of [-1,0,1]){
    const x=p+j*p*.26,z=b-1,r=.241+j*.029
    for(const [t,radius] of [.14,r,.14].entries())n.lathe(x,top+t*r,z,[[radius,0],[radius,.034]],wood,'wood',10)
    for(let k=0;k<10;k++){
      const angle=k*Math.PI/5
      const pt=(radius,t)=>[x+radius*Math.cos(angle),top+t*r+.016,z+radius*Math.sin(angle)]
      for(const s of sides)n.beam(pt(.14,1+s),pt(r,1),.022,.025,bamboo)
    }
  }
}

function paintRoom(m,n,far,block,p,b,h){
  for(const [i,j] of [-1.5,-.5,1.5].entries()){
    const x=j*p
    for(const out of [m,far])out.box(x,h/2,-b,p-.13,h,.17,lime,'lime')
    block(x,-b,p,.17,h)
    scroll(n,x,-b+.12,2.02,1.18,1.87,i)
    hanging(n,x,h-.42,b+.12,p-.2,1.1,i,.06,true)
  }
  const top=table(m,-p,.02,.6,p*1.72,1.51,true)
  block(-p,.6,p*1.72,1.51,1.12)
  m.box(-p,top+.021,.59,p,.026,1.02,0xe8c99d,'fibrePaper')
  for(const j of [-1,0,1]){
    porcelain(n,-p*1.68,top,.6+j*.412,.149,.226,[red,pine,gold][j+1])
    n.box(-p+j*.15,top+.054,.53,.037,.04,.63,oak)
  }
  table(m,1.5*p,.02,0,1.18,2*b-1)
  block(1.5*p,0,1.18,2*b-1,1.13)
  for(let j=-3;j<=3;j++)n.box(1.5*p,top+.083,j*.43,1.1,.166,.36,j%2?pine:red,'loom')
}

// A corner shop has no side walls. The hanging samples descend over
// two bench plinths, leaving the aisle and both street returns clear.
function display(m,n,block,p,b,h){
  for(const s of sides){
    const u=s*p
    m.box(u,h-.9,0,.12,.18,2*b,red)
    for(const v of [-b,b])m.box(u,h-.6,v,.12,.68,.13,oak)
    m.box(u,.27,0,.84,.5,b*1.7,wood)
    block(u,0,.84,b*1.7,.52)
    for(let j=-1;j<=1;j++){
      const v=j*b*.61,y=h-1.5-.43*(j+1)
      m.box(u,(y+h-.9)/2,v,.038,h-.9-y,.038,oak)
      const size=1.22+.19*j
      silkLamp(m,u,y,v,size)
      block(u,v,.46*size,.46*size,y,y-1.12*size)
    }
  }
}

// The high bay carries a sixteen-light sample wheel. A transverse axle
// support sits behind the rim so the whole wheel reads from the north.
// The tackle returns over the side beams to a winding drum in each wing.
function lanternHall(m,n,far,block,post,h,b){
  const y=7.41,z=2.25,r=3.22
  for(const s of sides){
    for(const v of [-b,0,b]){
      post(s*4.56,v,h,true)
      post(s*8.78,v*.92,4.42)
      for(const out of [m,far]){
        out.box(s*6.8,4.1,v*.92,4.83,.38,.26,red)
        out.box(s*4.56,4.3,v*.92,.85,.41,.85,pine)
      }
      m.beam([s*8.78,3.11,v*.92],[s*7.81,4.04,v*.92],.17,.16,wood)
    }
    for(const out of [m,far]){
      out.box(0,h-.41,s*b,10.57,.53,.4,red)
      out.box(s*4.56,h-.35,0,.44,.41,11.24,oak)
      out.box(s*4.56,y,0,.34,.39,2*b,pine)
      out.box(s*8.78,4.16,0,.24,.28,b*2,oak)
      out.box(s*8.78,1.06,0,.19,2.1,b*1.84,lime,'lime')
      for(const t of sides)out.beam([s*4.56,h-2.32,t*b],[s*2.71,h-.52,t*b],.27,.34,wood)
    }
    block(s*8.78,0,.2,b*1.84,2.11)
    block(s*4.56,0,.34,2*b,y+.2,y-.2)
    for(const t of sides){
      corbel(n,s*4.56,h-.49,t*b,true,true)
      m.box(s*4.56,h-.76,t*b,1.64,.16,.55,gold)
      hanging(n,s*4.56,h-.84,t*(b+.31),1.06,4.65,s>0?1:3,.09,true)
    }
    const x=s*6.65
    m.box(x,.21,0,2.47,.38,1.34,oak)
    for(const t of sides){
      m.box(x+t*.89,.92,0,.19,1.29,.37,wood)
      m.box(x+t*.75,1.19,0,.096,.86,.86,red)
      n.beam([x+t*.89,.44,.5],[x+t*.89,1.11,0],.11,.12,wood)
    }
    m.box(x,1.19,0,2.48,.42,.42,oak)
    for(let i=-6;i<=6;i++)n.box(x+.104*i,1.19,0,.092,.54,.54,bamboo,'reed')
    m.box(x+s*1.21,1.43,0,.11,.73,.14,gold)
    m.box(x+s*1.47,1.74,0,.6,.11,.11,wood)
    block(x+s*.27,0,3.01,1.34,1.81)
    m.beam([x,1.19,.24],[x,3.85,.24],.066,.066,bamboo,'reed')
    m.beam([x,3.85,.24],[s*4.17,3.85,.24],.066,.066,bamboo,'reed')
    m.beam([s*4.17,3.85,.24],[s*4.17,y+.31,.24],.066,.066,bamboo,'reed')
    m.beam([s*4.17,y+.31,.24],[0,y+.31,.24],.066,.066,bamboo,'reed')
    for(const u of [x,s*4.17])m.box(u,3.86,.24,.28,.25,.31,oak)
    m.box(s*4.17,y+.22,.24,.37,.32,.51,wood)
    for(const t of sides){
      silkLamp(n,x,3.96,t*b*.92+.14,1.34)
      block(x,t*b*.92,4.3,.26,4.3,3.91)
    }
  }
  for(const out of [m,far]){
    out.box(0,y,0,9.39,.5,.47,red)
    out.box(0,y,z/2,.44,.44,z+.53,oak)
    out.box(0,y,z,.84,.84,.56,gold)
  }
  m.box(0,y,.38,.72,.72,.36,wood)
  block(0,0,9.39,.5,y+.25,y-.25)
  block(0,z/2,.46,z+.53,y+.23,y-.23)
  const point=(i,radius,depth=z)=>{
    const angle=i*Math.PI/8
    return [radius*Math.sin(angle),y+radius*Math.cos(angle),depth]
  }
  for(let i=0;i<16;i++){
    const a=point(i,r),b=point(i+1,r),[u,v]=a
    for(const out of [m,far]){
      out.beam(a,b,.24,.173,red,'wood',true)
      out.beam(point(i,0),a,.14,.119,wood)
    }
    m.beam(point(i,1.65),point(i+2,1.65),.12,.11,gold)
    m.beam(a,point(i,r,z+.55),.113,.113,gold,'wood',true)
    const size=i%2?.92:1.17
    silkLamp(m,u,v,z+.5,size)
    far.lathe(u,v-.84*size,z+.5,[[.14,0],[.255,.16],[.255,.48],[.14,.63]],0xffefcc,'lantern',6)
    block(u,z+.5,.46*size,.46*size,v,v-1.12*size)
  }
  block(0,z,2*r+.16,.24,y+r+.09,y-r-.09)
}
