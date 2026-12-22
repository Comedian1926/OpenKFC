import {table,porcelain,teaService,branch} from './shops.js'
import {scroll} from '../capital/zhouPaper.js'

const gold=0xdb9e42,red=0x912a19,elm=0xaa6c3b,dark=0x48231d,green=0x87a897
const sides=[-1,1]
function barge(m,x,y,z){
  for(const s of sides){
    m.box(x+s*.59,y+.1,z,.086,.2,.53,dark)
    m.box(x,y+.338,z+s*.235,1.88,.263,.056,red)
    m.box(x,y+.482,z+s*.235,1.92,.037,.072,gold)
    for(const a of sides){
      m.beam([x+a*.92,y+.338,z+s*.235],[x+a*1.287,y+.46,z],.073,.26,red)
      m.beam([x+a*.93,y+.482,z+s*.235],[x+a*1.32,y+.607,z],.052,.052,gold)
      m.box(x+s*.333,y+.696,z+a*.137,.048,.57,.048,red)
    }
    m.beam([x,y+1.076,z],[x,y+.944,z+.285*s],.946,.058,dark)
  }
  m.box(x,y+.216,z,1.88,.083,.461,elm)
  for(let j=-5;j<=5;j++)m.box(x+j*.161,y+.366,z,.132,.066,.463,elm)
  m.box(x,y+1.118,z,.994,.058,.065,gold)
}
export function fitLake(name,i,levels,m,block){
  const {w,d,floor:y}=levels[i],island=name==='金明池'
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  function seat(x,z,a){
    put(x,z,a,.411,.47,()=>{
      for(const s of sides)m.box(x+s*(a/2-.127),y+.2,z,.11,.4,.357,dark)
      m.box(x,y+.414,z,a,.07,.411,elm)
      m.box(x,y+.456,z,a-.054,.031,.374,red)
    })
  }
  function service(x,z,kind){
    const width=kind==='boat'?2.89:2.32
    put(x,z,width,1.06,kind==='boat'?1.94:1.33,()=>{
      const h=table(m,x,y,z,width,1.06,true)
      if(kind==='boat')return barge(m,x,h,z)
      teaService(m,x,h,z)
      for(const s of sides){
        const a=x+.79*s
        if(kind==='feast'){
          m.lathe(a,h,z,[[.141,0],[.268,.096],[.239,.097],[.115,.041],[0,.041]],green,'glaze',20)
          for(let k=0;k<7;k++){
            const r=k?.126:0
            m.lathe(a+r*Math.cos(k*1.047),h+.048,z+r*Math.sin(k*1.047),[[.056,0],[.063,.058],[.041,.081],[0,.084]],k%3?0xe9bb77:0xb75a2b,'wood',10)
          }
          for(const b of [.325,.367])m.box(a,h+.009,z+b,.36,.018,.018,dark)
        }else porcelain(m,a,h,z,.148,.387,s>0?green:0xb68855)
      }
    })
    if(kind!=='boat')for(const s of sides)seat(x,z+s*1.024,1.75)
  }
  if(island){
    for(const s of sides){
      const x=s*w*.327
      if(!i&&s<0){
        service(x,.29,'boat')
        continue
      }
      if(!i){
        put(x,.39,1.13,1.13,1.53,()=>{
          m.lathe(x,y,.39,[[.51,0],[.457,.127],[.354,.38],[.474,.47]],dark,'wood',20)
          m.lathe(x,y+.47,.39,[[.456,0],[.539,.445],[.461,.834],[0,.834]],red,'wood',24)
          for(const h of [.47,1.243])m.lathe(x,y+h,.39,[[.47,0],[.47,.077],[0,.077]],gold,'wood',24)
          for(const a of sides)m.beam([x+a*.286,y+1.34,.2],[x+a*.146,y+1.34,.628],.047,.046,dark)
        })
      }else service(x,.614,'tea')
      if(m)for(const j of [-1,0,1])scroll(m,x+j*.819,-d/2+.379,y+1.761,.757,2.094,j+1)
    }
  }else{
    for(const s of sides){
      const x=s*.351*w
      for(const t of sides)service(x,t*d*.176,i||t>0?'feast':'tea')
      if(m)for(const j of [-1,0,1])scroll(m,x+j*1.09,-d/2+.352,y+1.735,.942,2.36,j+1)
      put(s*2.732,2.87,.76,.76,2.26,()=>{
        porcelain(m,s*2.732,y,2.87,.357,.923,green)
        branch(m,s*2.732,y+.862,2.87,1.192,45+s+i)
      })
    }
    if(!i)service(0,-1.031,'feast')
  }
}
