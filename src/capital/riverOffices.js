import {finishBankSteps} from './bankFinish.js'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {corbel} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {place} from '../craft.js'
import {riverPosts} from './riverPosts.js'
import {buildTowGates} from './towGates.js'

const oak=0x785036,elm=0xa57a4d,ink=0x442b21,red=0x823524,green=0x415d50,ash=0x988a71
const sides=[-1,1]
function station(m,n,hit){
  const form={hw:4.98,hd:3.04,hip:.68,wing:.67,eave:3.78,rise:1.76,tint:0x66695f}
  tiledRoof(m,form.hw*2,form.hd*2,form.rise,'slate',form.eave,0,null,false,0,0,false,0,form)
  hit(0,0,9.96,6.08,form.eave+form.rise,3.48,form)
  for(const s of sides){
    m.box(0,3.58,s*1.8,8.48,.32,.22,red)
    m.box(0,3.31,s*1.8,8.15,.18,.22,green)
    n.panel('beamPaint',0,3.57,s*1.916,8.01,.272,0xeedda2,[0,0,3,1])
    for(const a of [-3.88,-1.59,1.59,3.88]){
      m.lathe(a,.12,s*1.8,[[.221,0],[.221,.128],[.169,.27],[0,.27]],ash,'stone',10)
      m.lathe(a,.37,s*1.8,[[.148,0],[.126,3.14]],red,'wood',10)
      hit(a,s*1.8,.36,.36,3.58)
      corbel(n,a,3.38,s*1.8,false,false)
    }
    m.box(s*3.88,3.54,0,.252,.32,4.5,red)
    m.box(s*3.88,.56,0,.168,.87,3.56,ink)
    m.box(s*3.88,1.02,0,.23,.144,3.73,red)
    hit(s*3.88,0,.23,3.73,1.1)
    for(const t of sides){
      silkLamp(n,s*2.69,3.27,t*1.86,1.06)
      m.box(s*2.73,.529,t*1.78,2.12,.812,.144,oak)
      hit(s*2.73,t*1.78,2.12,.156,.947)
      for(let k=0;k<6;k++)n.box(s*(1.79+.377*k),.55,t*1.86,.053,.84,.06,ink)
    }
    for(let k=-7;k<=7;k++)n.box(s*3.88,2.17,k*.225,.062,2.24,.071,oak)
  }
  // A clerk's counter and weighing station flank the waterside opening.
  m.box(-2.38,.595,0,1.12,.95,2.69,oak)
  m.box(-2.38,1.107,0,1.24,.096,2.84,ink)
  hit(-2.38,0,1.24,2.84,1.16)
  for(let i=0;i<5;i++)n.box(-2.53,1.18+i*.065,.67,.59,.064,.47,i%2?0xcfba90:green,'loom')
  for(const t of sides){
    m.box(2.69,1.26,t*.92,.16,2.34,.18,ink)
    m.box(2.69,.215,t*.92,.77,.18,.356,oak)
  }
  m.box(2.69,2.456,0,.19,.17,2.29,oak)
  m.beam([2.69,2.37,0],[2.69,1.98,0],.062,.062,ink)
  m.beam([2.69,1.93,-.79],[2.69,2.02,.73],.093,.103,elm)
  for(const s of sides){
    for(const t of sides)n.beam([2.69,1.98,s*.65],[2.69+t*.29,1.18,s*.65],.029,.029,elm,'reed')
    m.lathe(2.69,1.11,s*.65,[[0,0],[.235,0],[.349,.129],[0,.101]],0xa27b46,'gilt',12)
  }
  hit(2.69,0,1.09,2.32,2.55)
  for(const s of sides){
    m.box(s*2.19,.98,2.28,4.46,.12,.16,red)
    hit(s*2.19,2.28,4.46,.16,1.04)
    for(let i=0;i<7;i++)n.box(s*(i*.659+.24),.526,2.28,.12,.91,.123,ink)
  }
}
function capstan(m,n,hit){
  for(const s of sides){
    // Winding drum on one cheek, stepped water access down the centre.
    const a=2.91*s
    m.box(a,.37,.9,2.18,.52,1.96,oak)
    m.lathe(a,.63,.9,[[.86,0],[.86,.123],[.51,.18],[.51,.94],[.78,1.03],[.78,1.19],[0,1.19]],ink,'wood',16)
    for(let i=0;i<7;i++)n.lathe(a,.86+.097*i,.9,[[.5,0],[.548,.029],[.548,.063],[.49,.091]],elm,'reed',16)
    m.box(a,1.71,.9,2.71,.142,.157,oak)
    m.box(a,1.71,.9,.153,.147,2.71,oak)
    hit(a,.9,2.64,2.64,1.8)
    m.box(a,2.84,-1.37,.2,5.62,.2,ink)
    m.box(a,5.39,-1.37,1.75,.11,.1,elm)
    for(let i=-1;i<=1;i++)m.box(a+i*.43,4.16,-1.37,.424,i?2.11:2.4,.042,i?green:0xb78d47,'loom')
    hit(a,-1.37,.24,.24,5.67)
  }
  for(let j=0;j<5;j++){
    const z=2.58+j*.37,h=.12-.172*(j+1)
    m.box(0,h-.111,z,2.32,.222,.378,j%2?ash:0x716759,'stone')
    hit(0,z,2.32,.378,h,-1.46)
    for(const k of sides)m.box(k*.94,(h-1.54)/2,z,.23,1.54+h,.226,ink)
  }
}

export function buildRiverOffices(root,props,art,solid){
  for(const {x,z,id,point,u,v,yaw,hall,start,stop} of riverPosts){
    const m=meshWriter(art),n=meshWriter(art),axis=[u,v]
    function hit(a,b,w,d,h,min=-1.48,roof){
      const [x,z]=point(a,b)
      solid.push({x,z,axis,w:w/2,d:d/2,h,min,roof})
    }
    const width=Math.abs(start-stop)
    for(let row=0;row<5;row++){
      const count=Math.round(width/(row%2?1.42:1.18)),w=width/count
      for(let i=0;i<count;i++){
        const a=Math.min(start,stop)+w*(i+.5),b=-6.24+.82*row
        m.box(a,-.051,b,w-.016,.121,.804,i%3?0x9f9381:0xb9ae99,'stone')
      }
    }
    for(let i=0;i<3;i++)m.box(0,.018,-2.95-.346*i,2.65,.096,.332,ash,'stone')
    m.box(0,-.079,0,8.91,.372,4.8,ink)
    hit(0,0,8.91,4.8,.12)
    for(let i=0;i<25;i++)m.box((i-12)*.356,.083,0,.344,.074,4.83,i%4?oak:elm)
    for(const s of sides)for(const a of [-4.21,-1.59,1.59,4.21]){
      m.box(a,-.92,s*2.04,.319,1.58,.32,ink)
      m.beam([a,-1.04,s*2.04],[a-Math.sign(a)*.87,-.18,s*2.04],.165,.186,oak)
    }
    if(hall)station(m,n,hit)
    else capstan(m,n,hit)
    const main=place(root,m.finish(id),x,0,z,yaw)
    if(!hall)finishBankSteps(main,art.stone)
    place(props,n.finish(id+'·悬件'),x,0,z,yaw)
  }
  buildTowGates(root,props,art,solid)
}
