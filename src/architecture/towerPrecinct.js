import {table,porcelain,teaService} from './shops.js'
import {lotus,offering,volumes} from './sanctuary.js'
import {scroll} from '../capital/zhouPaper.js'
import {silkLamp} from './silkLamp.js'

export const cells=['知客','灯房','抄经','藏卷']
const sides=[-1,1],dark=0x452920,elm=0xa26a41,red=0x8b3722,blue=0x355360
export function fitPrecinct(name,i,levels,m,block){
  const {floor:y,w,d}=levels[i]
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  function library(x,z){
    put(x,z,2.61,.792,2.56,()=>{
      for(const s of sides)m.box(x+s*1.236,y+1.273,z,.124,2.546,.782,red)
      m.box(x,y+1.28,z-.348,2.4,2.47,.073,dark)
      for(let j=0;j<=4;j++){
        const h=y+.21+j*.565
        m.box(x,h,z,2.61,.081,.79,elm)
        if(j<4)for(const k of [-1,0,1])volumes(m,x+.732*k,h+.041,z,(j+k+2)%3+2,j%2?red:blue)
      }
    })
  }
  function station(x,z,kind){
    put(x,z,2.61,1.084,kind==='莲台'?2.22:1.61,()=>{
      const top=table(m,x,y,z,2.61,1.084,kind==='莲台')
      if(kind==='莲台')lotus(m,x,top,z,1.11)
      else if(kind==='灯房'){
        offering(m,x,top,z)
        for(const s of sides)porcelain(m,x+s*.94,top,z,.168,.36,0x675239)
      }else if(kind==='知客')teaService(m,x,top,z)
      else{
        volumes(m,x-.817,top,z,4,blue)
        m.box(x+.157,top+.014,z,1.162,.028,.773,0xe2cfa2,'fibrePaper')
        m.beam([x+.24,top+.054,z+.11],[x+.55,top+.054,z-.22],.032,.031,dark)
        porcelain(m,x+.98,top,z,.144,.27,0x729680)
      }
    })
    if(kind==='抄经'||kind==='知客')put(x,z+1,1.51,.361,.466,()=>{
      m.box(x,y+.427,z+1,1.51,.078,.36,elm)
      for(const s of sides)m.box(x+s*.59,y+.194,z+1,.111,.388,.31,dark)
    })
  }
  if(cells.includes(name)){
    if(name==='藏卷')for(const s of sides)library(s*3.36,-2.13)
    if(name==='灯房'&&m)for(let j=-2;j<=2;j++)silkLamp(m,j*1.42,3.25,-1.857,j%2?.77:1.05)
    for(const s of sides)station(s*3.52,-.27,name==='藏卷'&&s>0?'莲台':name)
    if(m)for(const j of [-1,0,1])scroll(m,1.01*j,-2.631,1.938,.912,2.227,(j+2)%3)
    return
  }
  const north=name==='开宝寺'
  for(const s of sides){
    const x=s*w*.322
    if(i){
      library(x,-d*.351)
      station(x,.85,s>0?'抄经':'知客')
    }else{
      station(x,-1.98,north?'灯房':'莲台')
      for(const k of [0,1])for(const j of [0,1]){
        const a=s*(2.61+1.47*k),z=1.646+j*1.445
        put(a,z,.952,.952,.167,()=>m.lathe(a,y,z,[[.43,0],[.483,.07],[.441,.142],[.324,.167],[0,.12]],0xa37841,'wood',20))
      }
    }
    if(m)for(const k of [-1,0,1])scroll(m,x+k*1.427,-d/2+.387,y+1.669,1.186,2.374,(k+i+2)%3)
  }
  if(!i){
    station(0,-1.26,north?'莲台':'灯房')
    put(0,-2.431,4.94,.27,3.01,()=>{
      m.box(0,y+1.51,-2.431,4.94,3,.197,dark)
      for(const k of [-1,0,1])scroll(m,k*1.487,-2.311,y+1.543,1.324,2.62,north?1:2)
      for(const s of sides)m.box(s*2.382,y+1.505,-2.33,.116,3.01,.125,red)
    })
  }
}
