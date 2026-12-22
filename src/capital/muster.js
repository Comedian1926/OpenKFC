import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

const cedar=0x81472e,oak=0xa56c43,red=0x883524,ash=0x938981
const pine=0x435555,dark=0x482b21,linen=0xb7b29a,wall=0xc9b79c
const signs=[-1,1]
function standard(m,n,x,z,y,flip){
  m.box(x,y+2.05,z,.13,4.1,.13,dark)
  m.box(x+.32*flip,y+3.87,z,1.21,.081,.087,oak)
  for(let i=0;i<4;i++){
    const k=i/4,u=x+.13*flip+.21*i*flip,v=z+.09*Math.sin(i*1.67)
    const length=2.07-.41*k
    m.box(u,y+3.79-length/2,v,.219,length,.032,flip>0?red:pine,'loom')
    n.box(u,y+3.44,v,.222,.114,.046,0xc18b44,'loom')
    n.box(u,y+3.79-length,v,.218,.085,.042,0xb99559,'loom')
  }
}

// A through hall under an open reviewing balcony. The stair wells are
// cut out of both the boards and collision deck. Keep the outer gallery
// continuous in front of both bottom steps.
export function muster(m,n,block){
  const y=4.32,h=10.17
  const box=(x,z,w,d,lo,hi,color,mat='wood')=>{
    m.box(x,(lo+hi)/2,z,w,hi-lo,d,color,mat)
    block(x,z,w,d,hi,lo)
  }
  const board=(x,z,w,d)=>{
    box(x,z,w,d,y-.37,y,cedar)
    const count=Math.ceil(w/.47)
    for(let i=0;i<count;i++)n.box(x+w*((i+.5)/count-.5),y-.013,z,w/count-.019,.042,d,oak)
  }
  board(0,0,15.4,12)
  for(const s of signs){
    board(s*12.15,0,3.7,12)
    board(s*9,-4.5,2.6,3)
    board(s*9,5.1,2.6,1.8)
    const step=.3
    for(let i=0;i<24;i++){
      const z=4.2-step*(i+.5),top=(i+1)*.18
      box(s*9,z,2.6,step,0,top,i%2?cedar:oak)
      n.box(s*9,top-.024,z,2.61,.052,.32,oak)
    }
    for(const t of signs){
      const x=s*9+t*1.3
      m.beam([x,1.01,4.2],[x,y+1.01,-3],.129,.118,dark)
      block(x,.6,.145,7.2,y+1.04)
      for(let i=0;i<=24;i++)m.box(x,.51+i*.18,4.2-i*step,.073,1.02,.076,red)
      box(x,.6,.089,7.2,y+.94,y+1.045,red)
      for(let i=0;i<=12;i++)m.box(x,y+.5,4.2-i*.6,.067,1,.078,cedar)
    }
    box(s*9,4.2,2.6,.117,y+.91,y+1.04,red)
    block(s*9,4.2,2.6,.12,y+1.04,y)
    for(let i=-4;i<=4;i++)m.box(s*9+i*.29,y+.5,4.2,.065,1,.072,cedar)
    for(const z of [-5.71,5.71]){
      for(const a of [2.46,6.91,11.42,13.74]){
        const u=s*a
        m.lathe(u,0,z,[[.46,0],[.46,.21],[.34,.31],[.311,.44],[0,.44]],ash,'stone',12)
        m.lathe(u,.38,z,[[.298,0],[.255,3.64],[.236,h-.52]],red,'wood',12)
        block(u,z,.59,.59,h)
        corbel(n,u,h-.22,z,true,false)
        if(a<12)silkLamp(n,u,3.64,z+(z>0?.58:-.58),1.16)
      }
      if(s===1){
        m.box(0,y-.41,z,28.46,.48,.43,dark)
        m.box(0,h-.51,z,28.86,.64,.49,pine)
        m.box(0,h-.83,z,28.86,.118,.52,red)
      }
    }
    for(const z of [-2.08,2.08]){
      box(s*13.74,z,.51,.51,0,h,red)
      corbel(n,s*13.74,h-.26,z,true,false)
    }
    for(const t of signs){
      const length=t>0?28:12,x=t>0?0:s*13.88,z=t>0?s*5.87:0
      const edge=(a,b)=>t>0?[a,b]:[b,a]
      for(const level of [.25,.99])m.box(x,y+level,z,t>0?length:.14,.125,t>0?.14:length,dark)
      block(x,z,...edge(length,.154),y+1.07,y)
      const count=Math.ceil(length/.43)
      for(let i=0;i<=count;i++){
        const [u,v]=edge(length*(i/count-.5),0)
        m.box(x+u,y+.51,z+v,.083,1.03,.083,i%4?cedar:red)
      }
    }
    m.box(s*13.74,h-.49,0,.47,.62,12.51,pine)
    for(const z of [-3.04,3.04])m.box(s*13.78,y-.36,z,.41,.43,6.14,dark)
    // Staff desks face the ground, leaving the cross passage at z=0.
    const x=s*4.2,z=-1.89
    const top=table(m,x,y,z,3.27,1.04,true)
    block(x,z,3.27,1.04,top+.38,y)
    volumes(n,x,top,z,4,pine)
    standard(m,n,s*6.95,4.62,y,-s)
    block(s*6.95,4.62,.22,.22,y+4.1,y)
    // Low granite plinths hold the standards beside the open tunnel.
    for(const a of [3.42,4.78,6.14]){
      m.box(s*a,.34,3.73,.75,.68,.75,ash,'stone')
      standard(m,n,s*a,3.73,-.13,s)
    }
    block(s*4.78,3.73,3.52,.8,3.97)
  }
  const form={hw:15.48,hd:7.21,hip:.78,wing:1.14,eave:h,rise:5.21,crown:true,tint:0x586c70}
  tiledRoof(m,30.96,14.42,form.rise,'jade',h,0,null,false,0,0,false,0,form)
  block(0,0,30.96,14.42,h+form.rise,h-.55,form)
}

// Two ranks of raised plank beds face a full-width aisle. The central
// transverse passage opens on both sides onto the change-of-watch yard.
export function barracks(m,n,block,{w,d}){
  const a=w/2,b=d/2,h=4.65
  const box=(x,z,l,r,base,top,color,mat='wood')=>{
    m.box(x,(base+top)/2,z,l,top-base,r,color,mat)
    block(x,z,l,r,top,base)
  }
  box(0,0,w+.46,d+.46,0,.18,ash,'stone')
  for(const s of signs){
    box(s*a,0,.19,d,.18,h,wall,'lime')
    m.box(s*(a-.12),h-.19,0,.22,.41,d,cedar)
    for(const t of signs)m.box(s*(a-.12),h/2,2.27*t,.19,h,.21,dark)
    m.box(s*4.57,h-.19,0,.33,.42,d+.73,dark)
    silkLamp(n,s*4.57,h-.45,0,1.02)
    m.box(0,h-.38,s*b,w+.42,.48,.39,dark)
    for(const t of signs){
      const x=s*5.15,z=t*2.76
      box(x,t*b,7.72,.19,.18,1.29,wall,'lime')
      box(x,t*b,7.72,.167,1.29,h-.29,dark)
      m.box(x,2.56,t*b,7.49,1.91,.195,linen,'paper')
      for(let j=-10;j<=10;j++)m.box(x+.35*j,2.56,t*b,.056,1.98,.231,cedar)
      for(const u of [1.34,5.17,8.89])m.box(u*s,h/2,t*b,.26,h,.29,cedar)
      box(x,z,6.84,2.27,.18,.66,cedar)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*1.35
        m.box(u,.702,z,1.21,.084,2.13,(j+1)%3===0?pine:linen,'loom')
        n.box(u,.828,z+t*.72,.84,.19,.34,oak,'loom')
        n.box(u,.902,z-t*.71,1.05,.33,.52,j%2?0x526054:0x6f7667,'loom')
      }
      n.box(x,.577,t*1.61,6.95,.16,.13,dark)
    }
    silkLamp(n,s*1.65,3.85,b+.44,.95)
    m.box(0,3.92,s*b,2.64,.75,.22,cedar)
    block(0,s*b,2.65,.23,h,3.56)
  }
  const form={hw:a+1.16,hd:b+1.09,eave:h,rise:2.52,hip:0,gable:'loft',lined:true,wing:0,tint:0x736c60}
  tiledRoof(m,2*form.hw,2*form.hd,form.rise,'slate',h,0,null,false,0,0,false,0,form,1.16)
  block(0,0,2*form.hw,2*form.hd,h+form.rise,h-.44,form)
}

// Two bow ranges look south across the exercise ground. Leave the middle
// lane for horses and keep the transverse path behind the target stands.
export function archery(root,props,materials,obstacle){
  const x=260,z=-312,y=datum(x,z),m=meshWriter(materials),n=meshWriter(materials)
  for(const s of signs){
    const u=s*12.06
    standard(m,n,u,0,0,-s)
    obstacle(x+u,z,.19,.19,4.1)
    for(const offset of [4.77,7.57,10.37]){
      const a=s*offset
      for(const t of signs){
        const b=a+t*.62
        m.box(b,.97,0,.116,1.94,.121,dark)
        m.box(b,.06,.27,.16,.12,1.54,cedar)
        m.beam([b,.09,.94],[b,1.53,0],.098,.098,oak)
      }
      m.box(a,1.26,0,1.26,1.26,.138,linen,'loom')
      m.box(a,1.26,0,.86,.86,.15,pine,'loom')
      m.box(a,1.26,0,.53,.53,.16,linen,'loom')
      m.box(a,1.26,0,.27,.27,.18,red,'loom')
      for(const t of signs)n.box(a,1.26+t*.66,0,1.57,.088,.14,oak)
      obstacle(x+a,z,1.46,.27,1.94)
      obstacle(x+a,z+.48,1.38,.94,1.5)
    }
  }
  place(root,m.finish('校场·射侯'),x,y,z)
  place(props,n.finish('校场·射侯近景'),x,y,z)
}
