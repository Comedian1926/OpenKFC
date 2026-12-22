import {fitLocust} from './locustRoom.js'
// Zhou shops are 9 by 8 m, lane shops are 10 by 9 m. Front edge z=0 faces
// the customer. The rear flight sits entirely inside the old foundation.
import {quayLoft,fitQuay} from './quayRooms.js'
import {southUp,fitSouth} from './southFittings.js'
import {laneUp,fitLane} from './laneRooms.js'
import {lineStoreys,split} from '../architecture/storeyLining.js'
import {table,teaService,porcelain} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {stock,crock} from './zhouFood.js'
import {scroll} from './zhouPaper.js'
import {basket} from '../architecture/fruitReturn.js'

export const hasLoft=shop=>!!quayLoft(shop)||laneUp(shop)||['brew','fruit','gallery','locust'].includes(shop)
const y=4.2335,low=.258,oak=0x855133,dark=0x462b20,elm=0xa67549
const signs=[-1,1]
const flight={x:-2.4,z:-2.61,dx:1,dz:0,run:.24,steps:20,half:.61}
const {run,steps,half}=flight,rear=flight.z-4,rise=(y-low)/steps

export function loftOpening(shop,sign,side){
  const {cut}=dimensions(shop)
  const centre=sign*cut.z
  const shaft=[centre-half,centre+half],span=[flight.x,flight.x+run*steps]
  return ['y',1,...(side?[...shaft,...span]:[...span,...shaft])]
}
function dimensions(shop){
  const extra=shop==='locust'?-1.4:laneUp(shop)||southUp(shop)?1:0
  const span=shop==='locust'?9.8:quayLoft(shop)||9+extra
  return {span,extra,cut:extra?{...flight,z:flight.z-extra/2}:flight,width:span*.885,depth:(8+extra)*.885}
}
// A separate upper liner is required. The lower floor is open to the
// street, while upstairs only the stair shaft connects to the outside.
export function lineLoft(group,materials,shop,north,side){
  const {width:w,depth:d,cut}=dimensions(shop)
  return lineStoreys(group,materials,[{floor:y,eave:7.85,w,d,flight:cut,shaftBottom:3.33}],shop,0,0,north,side)
}
export function loftCeiling(m,shop){
  const {span,extra,cut}=dimensions(shop)
  split(span,8+extra,cut,(a,b,w,d)=>m.box(a,3.41,b-4-extra/2,w,.16,d,dark))
}

function furnish(shop,m,block){
  if(shop==='locust')return fitLocust(m,block,true)
  if(quayLoft(shop))return fitQuay(shop,m,block,true)
  if(southUp(shop))return fitSouth(shop,m,block,true)
  if(laneUp(shop))return fitLane(shop,m,block,true)
  function put(a,b,w,d,h,draw){
    if(block)block(a,b,w,d,y+h,y)
    else draw()
  }
  if(shop==='gallery'){
    put(-1.72,-4.85,3.23,.18,2.52,()=>{
      m.box(-1.72,y+1.34,-4.85,3.22,2.36,.083,dark)
      for(let j=0;j<3;j++)scroll(m,-2.74+j*1.02,-4.774,y+1.36,.915,j===1?2.08:1.79,j)
      for(const s of signs)m.box(-1.72+s*1.46,y+.14,-4.85,.12,.28,.18,oak)
    })
    put(-1.76,-2.55,2.48,.98,1.09,()=>{
      const top=table(m,-1.76,y,-2.55,2.48,.98)
      m.box(-1.88,top+.012,-2.55,1.66,.024,.71,0xe6ce9e,'fibrePaper')
      for(let j=0;j<3;j++)m.beam([-.99,top+.037,-2.8+j*.083],[-.72,top+.037,-2.58+j*.083],.019,.019,dark)
      porcelain(m,-.741,top,-2.83,.105,.22,0x698a7c)
    })
  }else{
    put(-1.81,-5.04,2.9,.82,2.65,()=>stock(m,-1.81,-5.04,shop,y-low))
    put(-1.73,-2.39,2.47,1.01,1.27,()=>{
      const top=table(m,-1.73,y,-2.39,2.47,1.01,shop==='brew')
      if(shop==='brew'){
        teaService(m,-1.8,top+.009,-2.39)
        crock(m,-2.52,top,-2.39,.22,false)
        porcelain(m,-.89,top,-2.39,.132,.33,0x67847d)
      }else for(let j=0;j<3;j++)basket(m,-2.52+j*.79,-2.39,.35,.14,j,top)
    })
    if(shop==='brew')for(const s of signs){
      const b=-2.39+s*.96
      put(-1.73,b,1.91,.33,.485,()=>{
        m.box(-1.73,y+.44,b,1.91,.09,.33,elm)
        for(const t of signs)m.box(-1.73+t*.73,y+.201,b,.112,.402,.29,dark)
      })
    }
  }
  for(let j=0;j<3;j++){
    const z=-1.69-j*1.09
    put(2.86,z,.93,.93,1.06,()=>{
      if(shop==='brew')crock(m,2.86,y,z,.448,true)
      else if(shop==='fruit'){
        for(const s of signs){
          for(const t of signs)m.box(2.86+s*.412,y+.38,z+t*.412,.09,.76,.09,dark)
          for(let k=0;k<4;k++){
            m.box(2.86+s*.421,y+.106+k*.181,z,.05,.152,.81,oak)
            m.box(2.86,y+.106+k*.181,z+s*.421,.81,.152,.05,elm)
          }
        }
        m.box(2.86,y+.643,z,.83,.044,.83,dark)
        basket(m,2.86,z,.356,.117,j,.665)
      }else{
        m.box(2.86,y+.417,z,.91,.834,.861,oak)
        for(let k=0;k<=j;k++){
          m.box(2.86,y+.867+k*.071,z,.68,.064,.72,0xd3b785,'fibrePaper')
          m.box(2.86,y+.899+k*.071,z,.69,.012,.73,0x485858)
        }
      }
    })
  }
}

export function loftContacts(shop,emit,roof){
  const {width,depth,extra,cut}=dimensions(shop)
  const block=(a,b,...args)=>emit(a,b-extra,...args)
  const centre=-4+extra/2
  block(0,centre,width,depth,roof.eave+roof.rise,7.39,roof)
  split(width+1.72,depth+1.72,cut,(a,b,w,d)=>block(a,b+centre,w,d,y,3.33))
  for(const s of signs){
    block(s*(width/2-.14),centre,.34,depth,7.65,y)
    block(0,centre+s*(depth/2-.14),width,.34,7.65,y)
    block(0,rear+s*half,4.8,.111,y+.98,low)
  }
  block(-2.4,rear,.1,half*2,y+.98,y)
  for(let k=0;k<steps;k++)block(-2.4+(k+.5)*run,rear,run,half*2,low+(k+1)*rise,low)
  furnish(shop,null,block)
}

export function loftDeck(m,shop){
  const {width,depth,extra,cut}=dimensions(shop)
  m.face(0)
  split(width+1.72,depth+1.72,cut,(a,b,w,d)=>{
    m.box(a,4.082,b,w,.233,d,dark)
    const n=Math.ceil(d/.29)
    for(let j=0;j<n;j++)m.box(a,4.194,b+d*((j+.5)/n-.5),w,.079,d/n-.002,j%3?oak:0x80503b)
  })
  m.box(0,7.52,0,width,.19,depth,dark)
  m.face(0,0,4-extra/2)
  for(const z of [-2.38,-4.96]){
    m.box(0,7.31,z,width-.145,.23,.175,oak)
    silkLamp(m,z===-2.38?-1.73:1.25,7.195,z,.77)
  }
  for(let k=0;k<steps;k++){
    const x=-2.4+(k+.5)*run,h=low+(k+1)*rise
    m.box(x,h-rise/2,rear,run,rise,2*half,oak)
    m.box(x-.016,h-.024,rear,run+.032,.048,2*half,elm)
  }
  for(const s of signs){
    const z=rear+s*half
    m.beam([-2.4,low,z],[2.4,y,z],.146,.13,dark,'wood',true)
    m.beam([-2.4,low+.96,z],[2.4,y+.96,z],.105,.103,elm,'wood',true)
    m.box(0,y+.96,z,4.8,.094,.101,oak)
    m.box(0,y+.08,z,4.8,.092,.101,dark)
    for(let k=0;k<=steps;k++){
      const a=-2.4+k*run,w=k%5?.045:.097
      m.box(a,low+rise*k+.49,z,w,.98,w,oak)
      if(k<steps)m.box(a,y+.49,z,w,.98,w,oak)
    }
  }
  m.box(-2.4,y+.96,rear,.095,.096,2*half,oak)
  for(const s of [-.36,-.12,.12,.36])m.box(-2.4,y+.48,rear+s,.052,.96,.052,dark)
  furnish(shop,m)
  m.face(0)
}
