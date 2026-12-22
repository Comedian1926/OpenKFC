import {shopBack,rearOpening} from '../capital/shopBacks.js'
import {split} from './storeyLining.js'
import {flight,stairs} from '../capital/vermilionRooms.js'
import {silkLamp} from './silkLamp.js'
import {porcelain,teaService,table,branch} from './shops.js'
import {earthenPot} from './fireside.js'
import {scroll} from '../capital/zhouPaper.js'

const dark=0x4e3125,elm=0x915d34,jade=0x76958d,ivory=0xdcc592
const high=4.2335,span=11*.885,sides=[-1,1]
function furnish(m,block){
  const put=(x,z,w,d,h,y,draw)=>block?block(x,z,w,d,y+h,y):draw()
  // Behind the painted screen, brew the tea before it goes upstairs.
  put(.04,-.935,3.36,.95,1.58,.25,()=>{
    const y=table(m,.04,.25,-.935,3.36,.95)
    for(const s of sides)earthenPot(m,s*1.18,y,-.935,.302)
    for(let j=0;j<5;j++)porcelain(m,-.56+j*.264,y,-.911,.112,.098,j%2?jade:ivory)
  })
  for(const s of sides){
    const x=2.47*s,z=s<0?.16:2.49
    put(x,z,2.48,.986,1.49,high,()=>{
      const top=table(m,x,high,z,2.48,.986,true)
      teaService(m,x,top+.006,z)
      porcelain(m,x+.856,top,z,.179,.396,jade)
      if(s>0)branch(m,x+.856,top+.371,z,.67,321)
      else m.box(x-.846,top+.046,z,.541,.086,.358,0x504446)
    })
    for(const a of sides)for(const b of sides){
      const u=x+a*.64,v=z+b*.966
      put(u,v,.581,.581,.487,high,()=>m.lathe(u,high,v,[[.249,0],[.181,.146],[.214,.406],[.29,.436],[.29,.486],[0,.486]],elm,'wood',12))
    }
  }
  put(-2.63,3.72,3.12,.39,2.27,high,()=>{
    m.box(-2.63,high+1.153,3.72,3.12,2.232,.22,dark)
    m.face(2,-2.63,3.597)
    for(let i=-1;i<=1;i++)scroll(m,i,0,high+1.21,.871,1.975,i+1)
    m.face(0)
  })
}
export function pineDeck(m){
  m.face(0)
  for(let i=0;i<18;i++)m.box(0,.24,.31-(i+.5)*.319,10.74,.02,.314,i%2?elm:0x835637)
  split(11,11,stairs[0],(x,z,w,d)=>m.box(x,3.41,z,w,.16,d,dark))
  split(span+1.72,span+1.72,stairs[0],(x,z,w,d)=>{
    m.box(x,4.085,z,w,.22,d,dark)
    const n=Math.ceil(d/.31)
    for(let j=0;j<n;j++)m.box(x,high-.039,z+d*((j+.5)/n-.5),w,.078,d/n-.004,j%3?elm:0x78432e)
  })
  flight(0,m)
  m.box(0,7.514,0,span,.214,span,dark)
  for(const s of sides){
    for(const z of [-1.49,1.87]){
      m.box(0,7.25,z+s*.25,span,.197,.133,dark)
      silkLamp(m,s*2.38,7.154,z+s*.25,.79)
    }
    m.box(5.286*s,1.772,-2.6,.133,3.18,5.52,ivory,'lime')
    m.box(4.662*s,5.801,0,.119,3.23,span,ivory,'lime')
    for(const z of [-3.96,-1.98,0,1.98,3.96]){
      m.box(4.52*s,5.801,z,.173,3.214,.179,dark)
      m.beam([4.52*s,6.58,z],[3.91*s,7.242,z],.106,.137,elm)
    }
  }
  m.face(0,0,5.5)
  shopBack({w:11,d:11},rearOpening('pine'),m,null,true)
  m.face(0)
  for(let i=-1;i<=4;i++){
    m.box(i*1.16,1.65,-5.186,1.062,2.18,.054,ivory,'lime')
    if(i%2===0)scroll(m,i*1.16,-5.123,1.712,.892,1.863,(i+4)%3)
  }
  silkLamp(m,-3.48,3.319,-1.49,.78)
  furnish(m)
}

// Enter from the original central sill, pass the left seating bay and
// walk through the side of the painted partition, not through its table.
export function pineContacts(x,z,roof,obstacle){
  const block=(a,b,...v)=>obstacle(x+a,z+b,...v)
  block(0,0,span,span,roof.eave+roof.rise,7.39,roof)
  split(span+1.72,span+1.72,stairs[0],(a,b,w,d)=>block(a,b,w,d,high,3.33))
  block(0,0,11.515,11.515,.25)
  block(0,6.042,5.25,.52,.11)
  block(0,2.92,11,5.16,3.33,2.65)
  shopBack({w:11,d:11},rearOpening('pine'),null,(a,b,...v)=>block(a,5.5+b,...v),true)
  block(1.67,.34,7.66,.193,2.95)
  block(-5.045,.34,.91,.193,2.95)
  block(0,1.01,3.71,.86,1.02)
  for(const s of sides){
    block(s*5.34,0,.4,11,3.33)
    block(s*3.383,5.37,4.24,.73,2.74)
    block(s*1.47,4.897,.13,1.18,2.65)
    block(s*3.07,2.97,2.12,1,1.02)
    block(s*3.07,3.854,.59,.59,.74)
    if(s===1){
      block(3.07,2.086,.59,.59,.74)
      block(3.51,1.07,2.45,.53,2.52)
    }else block(-4.58,2.97,.59,.59,.74)
    block(s*4.641,0,.347,span,7.61,high)
    block(0,s*4.69,span,.384,7.61,high)
  }
  flight(0,null,block)
  furnish(null,block)
}
