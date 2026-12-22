import {wineService} from './wineService.js'
import {table,teaService,porcelain,hanging} from './shops.js'
import {scroll} from '../capital/zhouPaper.js'
import {crock} from '../capital/zhouFood.js'
const elm=0xa47448,red=0x783026,dark=0x442620,ivory=0xdfc290
const signs=[-1,1]

// The middle bay leads straight to the rear flight. Reserve both landings,
// even on the top floor where the stairs only descend.
export function fitBanquet(name,i,levels,m,block){
  const {floor:y,w,d}=levels[i]
  const stage=name==='三元楼',ward=name==='太平坊'
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  function bench(x,z,w){
    put(x,z,w,.38,.46,()=>{
      m.box(x,y+.42,z,w,.08,.38,elm)
      for(const s of signs){
        m.box(x+s*(w/2-.174),y+.19,z,.133,.38,.31,dark)
        m.box(x,y+.32,z+s*.141,w-.23,.106,.063,red)
      }
    })
  }
  function gathering(x,z){
    put(x,z,2.27,1.06,1.29,()=>{
      const top=table(m,x,y,z,2.27,1.06,true)
      if(name==='丰乐楼'&&i===0&&x>0)return wineService(m,x,top+.007,z)
      teaService(m,x,top+.01,z)
      for(const s of signs){
        const a=x+s*.787
        porcelain(m,a,top+.01,z-.136,.137,.37,i?0x638a78:0xd9cdb3)
        for(let k=0;k<2;k++)m.lathe(a,top+.01+k*.058,z+.192,
          [[.086,0],[.09,.03],[.183,.11],[.179,.127],[.158,.128],[.045,.04],[0,.04]],0xe8dcbb,'detail:glaze',16)
      }
    })
    for(const s of signs)bench(x,z+s*.934,1.93)
  }
  function stories(x,z){
    put(x,z,3.86,2.36,3.03,()=>{
      m.box(x,y+.164,z,3.83,.328,2.33,red)
      for(let j=-4;j<=4;j++)m.box(x+j*.422,y+.36,z,.419,.064,2.32,elm)
      for(const s of signs){
        m.box(x+s*1.78,y+1.66,z-.93,.144,2.671,.15,red)
        m.box(x+s*1.78,y+2.72,z-.93,.192,.067,.19,ivory)
      }
      m.box(x,y+2.967,z-.93,3.821,.15,.205,dark)
      hanging(m,x,y+2.89,z-.955,3.48,2.48,2)
      const top=table(m,x,y+.392,z+.21,1.87,.849)
      m.box(x-.49,top+.035,z+.23,.52,.07,.36,ivory,'fibrePaper')
      m.box(x+.186,top+.06,z+.39,.293,.12,.112,red)
      porcelain(m,x+.598,top,z+.225,.115,.183,0x749a91)
    })
    bench(x,z+1.933,3.122)
  }
  function writing(x,z){
    put(x,z,2.67,.969,1.31,()=>{
      const top=table(m,x,y,z,2.67,.969)
      for(let j=0;j<4;j++){
        m.box(x-.88,top+.04+j*.08,z,.57,.076,.68,j%2?ivory:0x4a5d62)
        m.box(x-.88,top+.04+j*.08,z+.02,.51,.056,.683,ivory,'fibrePaper')
      }
      m.box(x+.14,top+.01,z,1.18,.02,.63,ivory,'fibrePaper')
      porcelain(m,x+.97,top,z-.15,.116,.24,0x475948)
      for(let j=-1;j<=1;j++)m.beam([x+.97,top+.11,z-.15],[x+.97+j*.103,top+.46,z-.136],.016,.018,dark)
    })
    bench(x,z-.93,1.41)
  }
  function cellar(x,z){
    put(x,z,1.98,1.97,1.18,()=>{
      for(const a of signs)for(const b of signs)crock(m,x+a*.49,y,z+b*.48,.443,b===1)
    })
  }
  const a=w*.286,b=d*.238
  if(stage&&!i){
    stories(-a,b)
    gathering(a,b)
    cellar(w*.373,-2.97)
  }else if(ward){
    writing(-a,b)
    if(i===1)writing(a,b)
    else gathering(a,b)
    if(!i)cellar(-w*.373,-2.98)
  }else{
    for(const s of signs)gathering(s*a,b)
    if(!i){
      cellar(w*.378,-2.97)
      writing(-w*.362,-2.58)
    }
  }
  if(!m)return
  for(const s of signs){
    m.face(s<0?1:3,s*(w*.5-.54),0)
    scroll(m,0,0,y+1.89,1.17,2.08,(i+(s>0?1:0))%3)
    m.face(0)
    if(i){
      const x=s*(a+1.55)
      m.box(x,y+3.17,b,.116,.1,3.34,red)
      m.face(s<0?1:3,x,b)
      hanging(m,0,y+3.11,0,3.21,1.27,ward?2:1)
      m.face(0)
    }
  }
}
