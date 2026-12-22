import {academyRoll} from './academyRoll.js'
import {receivingBench} from './grainMeasure.js'
import {sack} from '../capital/quayRooms.js'
import {scroll} from '../capital/zhouPaper.js'
import {volumes} from './sanctuary.js'
import {table,porcelain} from './shops.js'

const ink=0x432820,oak=0x935e3e,red=0x793226,brass=0xc29b52,paper=0xe4cfae,iron=0x535957
const sides=[-1,1]

// Original playable layouts on the existing academy, granary and guard lots.
export function fitStudies(name,i,levels,m,block){
  const {floor:y,w,d}=levels[i]
  const school=name==='太学',grain=name==='广盈仓'
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  function desk(x,z,theme){
    const size=theme==='map'?3.72:2.36
    put(x,z,size,1.16,1.33,()=>{
      const h=table(m,x,y,z,size,1.16,theme==='map')
      if(theme!=='roll')m.box(x,h+.013,z,size-.94,.025,.86,paper,'fibrePaper')
      if(theme==='roll')academyRoll(m,x,h,z)
      else if(theme==='map'){
        for(let j=0;j<12;j++){
          const u=x-1.14+.204*j,v=z+.21*Math.sin(j*1.15)
          m.beam([u,h+.03,v],[u+.204,h+.03,z+.21*Math.sin((j+1)*1.15)],.026,.008,0x4d797b)
          if(j%3===1)m.lathe(u,h+.03,z+(j%2?.28:-.26),[[.076,0],[.062,.101],[0,.106]],j%2?red:iron,'wood',12)
        }
      }else{
        volumes(m,x-.79,h,z-.14,3,theme==='ledger'?red:0x394957)
        for(let j=-2;j<=2;j++)m.box(x+.095+j*.13,h+.03,z-.08,.022,.006,.434,0x7c654a)
      }
      const u=x+size/2-.222
      porcelain(m,u,h,z-.247,.114,.257,0x517369)
      for(let j=-1;j<=1;j++)m.beam([u,h+.162,z-.247],[u+j*.096,h+.51,z-.204],.017,.018,ink)
      m.box(u,h+.046,z+.187,.351,.092,.292,iron,'stone')
    })
    put(x,z+1,1.48,.39,.47,()=>{
      m.box(x,y+.428,z+1,1.48,.084,.39,oak)
      for(const s of sides)m.box(x+s*.566,y+.193,z+1,.147,.386,.32,ink)
    })
  }
  function stores(x,z,mode){
    const arms=mode==='arms'
    put(x,z,2.99,.84,2.71,()=>{
      for(const s of sides)m.box(x+s*1.386,y+1.341,z,.122,2.682,.688,ink)
      for(const j of arms?[0,4]:[0,1,2,3,4]){
        const h=y+.126+.627*j
        m.box(x,h,z,2.98,.087,.82,oak)
        if(j===4)continue
        if(arms){
          for(const f of [.62,1.66])m.box(x,y+f,z-.051,2.79,.125,.11,red)
          for(let k=-3;k<=3;k++){
            const a=x+.382*k
            m.lathe(a,h+.044,z+.105,[[.032,0],[.032,1.853],[.063,1.86],[.063,1.944],[0,1.949]],oak,'wood',10)
            m.lathe(a,h+1.866,z+.105,[[.067,0],[.072,.07],[.024,.095]],brass,'wood',10)
            m.lathe(a,h+1.942,z+.105,[[.034,0],[.094,.107],[.006,.433]],iron,'stone',5)
          }
        }else for(let k=-1;k<=1;k++)volumes(m,x+.824*k,h+.047,z,2+(j+k+2)%4,k?0x3d575b:red)
      }
    })
  }
  function pallet(x,z,open){
    put(x,z,2.82,2.03,1.8,()=>{
      for(const s of sides)m.box(x+s*.84,y+.087,z,.212,.174,1.91,ink)
      for(let j=-3;j<=3;j++)m.box(x+j*.401,y+.21,z,.378,.078,2,oak)
      for(const s of sides)for(let k=-1;k<=1;k++)sack(m,x+k*.848,y+.25,z+s*.448,open&&s>0)
      if(!open)for(const s of sides)sack(m,x+s*.435,y+1.036,z,false)
    })
  }
  const a=w*.331,b=d*.229
  if(grain){
    for(const s of sides){
      pallet(s*a,-2.84,false)
      if(i||s<0)pallet(s*a,b,!i)
      else desk(a,b,'ledger')
    }
    if(!i)put(-3.12,b,2.42,1.13,1.328,()=>receivingBench(m,-3.12,y,b))
  }else{
    for(const s of sides){
      stores(s*a,-d*.353,!school&&!i?'arms':'books')
      desk(s*a,b-.61,!school&&s===1?'map':'study')
      if(school&&!i)desk(s*3.07,b-.61,s>0?'roll':'study')
      if(m){
        m.face(s===1?3:1,s*(w/2-.529),0)
        for(const t of sides)scroll(m,t*1.116,0,y+1.825,1.49,2.227,school?1:2)
        m.face(0)
      }
    }
  }
}
