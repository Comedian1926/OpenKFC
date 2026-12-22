import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {escortTowers} from './escortPlan.js'
import {courtOffset} from './scale.js'

const pine=0x365552,red=0x963922,ox=0x63291f,ink=0x40261e,elm=0xa56d3e
const gold=0xbc9452,ash=0x9c9080,stone=0xc3b495
const sides=[-1,1],base=1.08,floor=6.48,run=.315

// Independent stone end terraces. The long flights meet a timber
// bridge above the transverse street. No platform seals the passage.
function stair(m,n,block,t){
  const z=t*19.35
  m.box(0,.49,z,16.04,.98,7.94,ash,'stone')
  m.box(0,.16,z,16.31,.32,8.13,0x766e67,'stone')
  m.box(0,base-.102,z,16.4,.204,8.2,stone,'stone')
  block(0,z,16.4,8.2,base)
  for(const s of sides){
    for(let i=0;i<5;i++){
      const h=.18*(5-i),u=s*(8.2+.35*(i+.5))
      m.box(u,h/2,z,.35,h,3.52,stone,'stone')
      block(u,z,.35,3.52,h)
    }
    for(const v of [-1.94,1.94]){
      const a=[8.19*s,1.16,z+v],b=[9.95*s,.238,z+v]
      m.beam(a,b,.37,.26,ash,'stone',true)
      block(9.07*s,z+v,1.76,.39,base+.09)
    }
    const a=s*1.56
    for(const h of [-.36,.18,1.05])m.beam([a,floor+h,t*5.8],[a,base+h,t*15.25],.19,h<0?.67:.146,h<0?ox:red,'wood',true)
    for(let i=0;i<=30;i++){
      const v=5.8+i*run,y=floor-.18*i
      m.box(a,y+.47,t*v,.125,1.16,.125,ox)
      if(i%5===0){
        m.box(a,y+1.05,t*v,.223,.36,.223,red)
        n.lathe(a,y+1.22,t*v,[[.125,0],[.099,.085],[0,.153]],gold,'gilt',8)
      }
      if(i<30)block(a,t*(v+run/2),.208,run,y+1.04,y-.74)
    }
    for(const j of [7,15,24]){
      const v=5.8+j*run,h=floor-j*.18
      m.box(a,h/2,t*v,.303,h,.29,red)
      m.box(a,.23,t*v,.57,.46,.54,ash,'stone')
      block(a,t*v,.37,.37,h)
    }
    for(const v of [15.54,23.07]){
      const span=v<18?6.38:8.01,x=s*(8.01-span*.5)
      m.box(x,base+.82,t*v,span,.133,.143,red)
      m.box(x,base+.24,t*v,span,.117,.13,ox)
      const count=Math.round(span/.42)
      for(let i=0;i<=count;i++)m.box(x+(i/count-.5)*span,base+.45,t*v,.096,.94,.1,ox)
      block(x,t*v,span,.164,base+.92,base)
    }
  }
  for(let i=0;i<30;i++){
    const v=t*(5.8+(i+.5)*run),y=floor-.18*i
    m.box(0,y-.123,v,3.11,.246,run,i%4?ox:ink)
    n.box(0,y-.037,v,3.16,.075,run+.012,elm)
    block(0,v,3.11,run,y,y-.26)
  }
}

// A folded silk field with a gold border and three long streamers.
// Use the street fabric solver for both the colour and shadow passes.
function standard(m,n,block,x,z,y,height,colour){
  m.lathe(x,y,z,[[.39,0],[.39,.17],[.29,.31],[.27,.46],[.1,.55],[.09,height],[0,height]],ox,'wood',10)
  m.box(x,y+height-.18,z,1.96,.11,.103,gold,'gilt')
  n.lathe(x,y+height,z,[[.06,0],[.199,.15],[.148,.3],[0,.54]],gold,'gilt',10)
  block(x,z,.46,.46,y+height+.45,y)
  const top=y+height-.24,l=height*.54
  const pt=(i,j)=>[x+(i-6)*.138,top-j*.1*l*(j>7&&[3,4,8,9].includes(i)?.79:1),z+.14+Math.cos(i*1.43)*j*.013]
  m.hanging(top,l)
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
    if(j>=8&&(i===3||i===8))continue
    const dye=i===0||i===11||j===0||j===7?0xd3a957:colour
    m.quad('windCloth',dye,pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),
      [.256+i*.02,.98-(j+1)*.096,.256+(i+1)*.02,.98-j*.096])
  }
  m.hanging()
}

export function buildEscort(root,props,art,obstacle,colonnade){
  for(const {name,x,z,w,d,s} of escortTowers){
    const m=meshWriter(art),n=meshWriter(art),v=z+courtOffset
    const block=(u,b,...rest)=>obstacle(x+u,v+b,...rest)
    const colour=s>0?0x925034:0x416b64
    for(const t of sides){
      stair(m,n,block,t)
      for(const a of sides)standard(m,n,block,a*5.94,t*21.91,base,6.74,colour)
    }
    colonnade(m,n,block,15.84,9.84,0,floor-.2,5)
    m.box(0,floor-.241,0,w,.482,d,ox)
    block(0,0,w,d,floor,floor-.96)
    for(let k=0;k<44;k++)n.box((k-21.5)*.4,floor-.016,0,.394,.045,d,0xa06b40)
    colonnade(m,n,block,15.84,9.84,floor,12.4,5)
    for(const t of sides){
      for(const a of sides){
        for(const h of [.21,1.08])m.box(a*5.18,floor+h,t*5.48,7.16,.138,.16,red)
        for(let i=0;i<=16;i++)m.box(a*(1.6+i*.445),floor+.53,t*5.48,.096,1.12,.107,ox)
        block(a*5.18,t*5.48,7.16,.174,floor+1.15,floor)
        silkLamp(n,a*4.75,11.58,t*5.63,1.77)
        silkLamp(n,a*6.42,5.41,t*4.91,1.21)
      }
      for(const h of [.21,1.08])m.box(t*8.62,floor+h,0,.162,.127,11.24,red)
      for(let j=-12;j<=12;j++)m.box(t*8.62,floor+.56,j*.455,.11,1.17,.106,ox)
      block(t*8.62,0,.17,11.24,floor+1.14,floor)
      // Pairs of ceremonial shields in one lodge, bundles of staffs in the other.
      for(const a of sides){
        const u=6.54*a,b=3.69*t
        m.box(u,floor+.19,b,2.27,.38,.71,ox)
        m.box(u,floor+1.33,b,2.21,.122,.18,elm)
        for(const j of [-1,1])m.box(u+j*.92,floor+.87,b,.12,1.28,.124,red)
        const count=s>0?3:7
        for(let j=0;j<count;j++){
          const q=u+(j-(count-1)/2)*(s>0?.696:.288)
          if(s>0){
            for(const [h,width] of [[.544,.412],[.79,.632],[1.14,.67],[1.49,.623],[1.735,.494]])
              n.box(q,floor+h,b-t*.185,width,width>.54?.35:.23,.079,colour)
            n.box(q,floor+1.15,b-t*.24,.054,1.35,.05,gold,'gilt')
          }else{
            n.box(q,floor+1.81,b-t*.18,.061,2.97,.064,red)
            n.lathe(q,floor+3.24,b-t*.18,[[.052,0],[.112,.13],[.05,.25],[0,.419]],gold,'gilt',8)
          }
        }
        block(u,b,2.27,.71,floor+(s>0?1.86:3.68),floor)
      }
    }
    const roof={hw:10.02,hd:7.34,eave:12.4,rise:4.87,hip:.7,wing:1.29,sweep:.34,crown:true,tint:0x698077}
    tiledRoof(m,20.04,14.68,roof.rise,'jade',roof.eave,0,null,false,0,0,false,0,roof)
    block(0,0,20.04,14.68,17.27,11.82,roof)
    place(root,m.finish(name),x,0,v)
    place(props,n.finish(name+'·仪仗'),x,0,v)
  }
}
