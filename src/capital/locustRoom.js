import {porcelain,table} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const glazes=[0x84aca0,0xe1d9b7,0x739399,0x603c29]
const elm=0xa37146,dark=0x512d1f
// Floor coordinates relative to the offset storefront's structural centre.
// Upstairs the loft writer and the contact emitter both apply the depth offset.
export function fitLocust(m,block,upper=false){
  const y=upper?4.2335:.258
  function put(x,v,w,d,h,draw){
    const z=v-(upper?1.4:0)
    if(block)block(x,z,w,d,y+h,y)
    else draw(x,z)
  }
  function rack(x,v){
    put(x,v,2.32,.57,2.32,(x,z)=>{
      for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*1.08,y+1.16,z+b*.21,.092,2.32,.086,dark)
      for(let i=0;i<4;i++){
        const h=y+.17+i*.684
        m.box(x,h-.035,z,2.32,.07,.57,elm)
        if(i===3)break
        for(let k=-1;k<=1;k++){
          const u=x+k*.626
          porcelain(m,u,h,z,.15+(i+k+1)%3*.019,i===0?.36:k?.49:.553,glazes[(i+2+k)%4])
        }
      }
    })
  }
  function crate(x,v,h){
    put(x,v,.89,.86,h,(x,z)=>{
      m.box(x,y+h/2,z,.82,h,.8,elm)
      for(const a of [-1,1]){
        m.box(x+a*.286,y+h/2,z,.049,h+.014,.83,dark)
        m.box(x,y+h/2,z+a*.417,.882,.087,.038,dark)
      }
    })
  }
  if(upper){
    rack(-1.82,-3.86)
    crate(2.96,-1.38,.74)
    crate(2.96,-2.36,.56)
    crate(-3.23,-1.37,.67)
  }else{
    rack(2.61,-2.07)
    crate(-3.78,-2.34,.73)
    crate(3.79,-3.25,.58)
    if(m)silkLamp(m,.13,3.04,-3.16,.66)
  }
  put(upper?-1.53:1.47,upper?-1.55:-3.29,2.17,.84,1.3,(x,z)=>{
    const top=table(m,x,y,z,2.17,.84)
    m.box(x,top+.012,z,1.96,.024,.69,upper?0xcaa876:0x673627,'fibrePaper')
    for(let i=-1;i<=1;i++){
      const u=x+.579*i
      if(upper&&i===1){
        for(let j=0;j<4;j++)m.box(u,top+.039+.03*j,z,.455,.03,.526,0xdfca9d,'fibrePaper')
      }else porcelain(m,u,top+.024,z,i?.158:.201,i?.29:.47,glazes[i+1])
    }
  })
}
