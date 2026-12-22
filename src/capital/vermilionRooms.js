import {plumBoxes} from './plumBoxes.js'
import {split} from '../architecture/storeyLining.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService,porcelain} from '../architecture/shops.js'
import {earthenPot,steamer} from '../architecture/fireside.js'
import {bowl} from '../architecture/autumnFair.js'
import {basket} from '../architecture/fruitReturn.js'
import {scroll} from './zhouPaper.js'

const lots=new Map([
  [3088191881,['湯餅','soupHouse']],[2021321690,['蒸餅','flourMill']],[1748458388,['蒸餅','roadOven']],
  [1206775401,['花果','orchard']],[2273645626,['茶坊','moonTea']],[2546508916,['茶坊','bridgeTea']]
])
export function vermilionRoom(p){
  if(p?.ward!=='朱雀门外'||!p.shop)return
  const lot=lots.get(p.id)
  if(lot&&lot[0]===p.trade)return lot[1]
}
const dark=0x4a2d20,elm=0x995f35,cedar=0x764028,straw=0xd6a766,jade=0x598277
const sides=[-1,1],levels=[.258,4.2335,8.2335]
export const stairs=[{x:-2.5,z:-2.96,run:.25,steps:20,dx:1,dz:0,half:.66},
  {x:2.5,z:2.58,run:.25,steps:20,dx:-1,dz:0,half:.66}]

// One flight at the rear. The tea house and flour loft continue up a
// second, returning flight on the window side. Coordinates relative to plot centre.
export function flight(i,m,block){
  const {x,z,dx,half,run,steps}=stairs[i]
  const y=levels[i],high=levels[i+1],rise=(high-y)/steps
  for(let j=0;j<steps;j++){
    const u=x+dx*(j+.5)*run,h=y+rise*(j+1)
    if(block)block(u,z,run,half*2,h,y)
    else{
      m.box(u,h-rise/2,z,run,rise,half*2,cedar)
      m.box(u-dx*.013,h-.026,z,run+.026,.052,half*2,elm)
    }
  }
  for(const s of sides){
    const v=z+s*half
    if(block){block(0,v,5,.118,high+.97,y);continue}
    for(const h of [0,.94])m.beam([x,y+h,v],[-x,high+h,v],.12,.124,elm,'wood',true)
    for(const h of [.12,.94])m.box(0,high+h,v,5,.098,.116,cedar)
    for(let j=0;j<=steps;j++){
      const u=x+dx*run*j,w=j%4?.045:.099
      m.box(u,y+rise*j+.47,v,w,.94,w,elm)
      if(j<steps)m.box(u,high+.47,v,w,.94,w,dark)
    }
  }
  if(block)return block(x,z,.119,half*2,high+.97,high)
  m.box(x,high+.94,z,.122,.108,2*half,cedar)
  for(const t of [-.45,-.15,.15,.45])m.box(x,high+.47,z+t,.054,.94,.054,elm)
}

// Use the same pendant positions when loading the archived meshes,
// whose individual child transforms have already been merged.
const pendants=levels.map((_,i)=>sides.map(s=>i===0?
  [3.78*s,3.05,1.84,.918]:[s*2.77,3.41+4*i-.321,0,.783]))
export function vermilionLights(field,p){
  const s=Math.sign(p.yaw)
  for(let i=0;i<p.f;i++)for(const [u,y,v,r] of pendants[i])
    field.lamp(p.x+s*(v-5),p.z-s*u,y-.524*r,r)
}
function furnishings(k,i,m,block){
  const y=levels[i],tea=k==='moonTea'||k==='bridgeTea',bun=k==='flourMill'||k==='roadOven'
  const put=(x,z,w,d,h,draw)=>block?block(x,z,w,d,y+h,y):draw()
  const bench=(x,z,w)=>put(x,z,w,.32,.46,()=>{
    m.box(x,y+.414,z,w,.092,.32,elm)
    for(const s of sides)m.box(x+s*(w/2-.17),y+.184,z,.106,.368,.227,dark)
  })
  function counter(x,z,mode){
    const service=mode==='tea'||mode==='soup'
    put(x,z,2.47,1.024,1.56,()=>{
      const h=table(m,x,y,z,2.47,1.024,service)
      if(mode==='tea'){
        teaService(m,x,h+.01,z)
        for(const s of sides)porcelain(m,x+s*.816,h,z+s*.097,.121,.196,jade)
      }else if(mode==='soup'){
        for(const s of sides)for(const t of sides){
          const a=x+s*.74,b=z+t*.244
          bowl(m,a,h,b,'broth')
          for(const j of [0,.04])m.beam([a+.194+j,h+.014,b-.182],[a+.237+j,h+.012,b+.178],.015,.015,dark)
        }
      }else if(mode==='fruit'){
        if(x<0)plumBoxes(m,x,h,z,i>0)
        else for(let j=0;j<3;j++)basket(m,x+(j-1)*.793,z,.375,.153,(j+i)%3,h)
      }else if(mode==='dough'){
        m.box(x-.091,h+.032,z,1.94,.064,.86,straw)
        for(let j=0;j<10;j++)m.lathe(x-.878+j%5*.319,h+.064,z+(j<5?.193:-.193),
          [[.117,0],[.127,.061],[.086,.119],[0,.13]],0xf4d3a0,'stone',12)
        m.beam([x+.696,h+.132,z-.398],[x+.754,h+.132,z+.372],.091,.091,elm,'wood',true)
      }else{
        if(bun)steamer(m,x-.63,h,z)
        else earthenPot(m,x-.63,h,z,.34)
        earthenPot(m,x+.37,h,z,.293)
        porcelain(m,x+.89,h,z,.137,.324,jade)
      }
    })
    if(service)for(const s of sides)bench(x,z+s*.924,1.976)
  }
  function shelf(x,z){
    put(x,z,2.66,.79,2.41,()=>{
      // Keep the back against the wall, including the two front bays upstairs.
      m.box(x,y+1.22,z+Math.sign(z)*.367,2.66,2.36,.054,dark)
      for(const s of sides)m.box(x+s*1.286,y+1.22,z,.088,2.4,.784,elm)
      for(let j=0;j<4;j++){
        const h=y+.211+j*.702
        m.box(x,h,z,2.58,.068,.783,cedar)
        if(j===3)continue
        for(let t=-1;t<=1;t++){
          const a=x+t*.81
          if(k==='orchard')basket(m,a,z,.359,.152,(t+1+j)%3,h+.034)
          else if(bun)for(let l=0;l<3;l++)m.lathe(a,h+.034+l*.184,z,[[.33,0],[.341,.154],[.306,.18],[0,.173]],l%2?straw:elm,'wood',16)
          else porcelain(m,a,h+.034,z,.226,.316+((j+t+2)%3)*.129,[jade,0x793824,0xdcc297][t+1])
        }
      }
    })
  }
  if(!i){
    const side=k==='roadOven'||k==='bridgeTea'?-1:1
    counter(side*4.25,.62,k==='orchard'?'fruit':'fire')
    counter(-side*4.25,.56,tea?'tea':bun?'dough':k==='orchard'?'fruit':'soup')
    shelf(side*4.79,-3.24)
    if(m)for(const lamp of pendants[0])silkLamp(m,...lamp)
  }else if(i===1){
    const mode=tea?'tea':bun?'dough':k==='orchard'?'fruit':'soup'
    counter(-4.19,0,mode)
    if(k==='bridgeTea'||k==='soupHouse')counter(1.72,2.06,mode)
    else if(k==='orchard'||k==='roadOven')shelf(2.77,2.45)
    if(k==='moonTea'||k==='flourMill')shelf(-4.31,2.78)
  }else{
    counter(-2.79,-1.17,tea?'tea':'dough')
    if(tea){
      put(2.94,-2.94,2.63,.206,2.45,()=>{
        m.box(2.94,y+1.22,-2.94,2.63,2.44,.132,dark)
        for(let j=0;j<3;j++)scroll(m,2.13+.81*j,-2.854,y+1.25,.719,2.19,j)
      })
      bench(2.81,-1.39,2.46)
    }else shelf(2.76,-2.86)
  }
}

function storey(plot,i,m,block){
  const w=14*.885**i,d=10*.885**i,y=levels[i],h=3.41+4*i
  const above=i+1<plot.f
  if(i){
    split(w+1.72,d+1.72,stairs[i-1],(a,b,u,v)=>{
      if(block)block(a,b,u,v,y,y-.91)
      else{
        m.box(a,y-.15,b,u,.224,v,dark)
        const n=Math.ceil(v/.306)
        for(let j=0;j<n;j++)m.box(a,y-.039,b+v*((j+.5)/n-.5),u,.078,v/n-.002,j%3?elm:cedar)
      }
    })
    for(const s of sides){
      if(block){
        block(s*(w/2-.125),0,.34,d,h+.13,y)
        block(0,s*(d/2-.125),w,.34,h+.13,y)
      }else{
        m.box(s*(w/2-.203),y+1.56,0,.103,3.13,d,0xcbb291,'lime')
        m.box(0,y+.367,s*(d/2-.205),w,.734,.112,dark)
        for(let j=-2;j<=2;j++)m.box(j*w*.197,y+1.56,s*(d/2-.146),w*.198,3.13,.066,0xbc9975,'lime')
        for(const j of [-2,-1,0,1,2])m.box(j*w*.196,y+1.56,s*(d/2-.261),.136,3.13,.164,cedar)
        scroll(m,s*3.69,-d/2+.29,y+1.724,1.154,2.25,i)
      }
    }
    if(m)for(const s of sides){
      m.box(s*2.77,h-.19,0,.195,.262,d,cedar)
      silkLamp(m,...pendants[i][s>0?1:0])
    }
  }
  if(above){
    if(m)split(w,d,stairs[i],(a,b,u,v)=>m.box(a,h,b,u,.16,v,dark))
    flight(i,m,block)
  }else if(m)m.box(0,h,0,w,.16,d,dark)
  furnishings(vermilionRoom(plot),i,m,block)
}
export function vermilionDeck(m,plot,i){
  m.face(0)
  storey(plot,i,m)
}
export function vermilionContacts(plot,block,roof){
  const centre=(a,b,...rest)=>block(a,b-5,...rest)
  centre(0,0,14,10,roof.eave+roof.rise,roof.eave-.52,roof)
  for(let i=0;i<plot.f;i++)storey(plot,i,null,centre)
}
