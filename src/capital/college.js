import {silkLamp} from '../architecture/silkLamp.js'
import {volumes} from '../architecture/sanctuary.js'
import {table} from '../architecture/shops.js'
import {screen} from '../architecture/joinery.js'

const oak=0x89583b,ink=0x4b2d22,red=0x923a2c,blue=0x365268,celadon=0x537368
const ash=0xaa9985,lime=0xd3c2a7,rice=0xd9b168,straw=0x987040
const sides=[-1,1]

// A shared frame carries either a high lecture roof, a row of study bays,
// or two grain hoppers. The front and back of the tally shed stay open.
export function college(m,n,block,{w,d,bays,use},h){
  const exam=use==='study',tally=use==='tally',a=w/2,b=d/2,pitch=w/bays
  const y=tally?.18:.54
  function solid(x,z,l,r,lo,hi,color,mat){
    m.box(x,(hi+lo)/2,z,l,hi-lo,r,color,mat)
    block(x,z,l,r,hi,lo)
  }
  solid(0,0,w+.68,d+.68,0,y,ash,'stone')
  if(!tally){
    solid(0,b+.865,pitch+.61,.35,0,.18,ash,'stone')
    solid(0,b+.515,pitch+.61,.35,0,.36,ash,'stone')
    solid(0,-b+.06,w,.21,y,h-.23,lime,'lime')
    for(const s of sides){
      solid(s*a,0,.24,d,y,h-.31,lime,'lime')
      m.box(s*a,1.03,0,.31,.29,d,ink)
    }
  }
  for(const s of sides){
    m.box(0,h-.36,s*b,w+.82,.55,.38,tally?ink:celadon)
    m.box(0,h-.74,s*b,w+.14,.19,.42,red)
    for(let i=0;i<=bays;i++){
      const x=pitch*i-a,v=s*b
      solid(x,v,.31,.31,y,h-.49,tally?oak:red)
      m.box(x,y+.13,v,.49,.26,.49,ash,'stone')
      for(let k=0;k<3;k++)m.box(x,h-.86+k*.22,v+.11*k*s,.54+k*.25,.22,.47,k===1?ink:oak)
      n.beam([x,h-1.58,v],[x,h-.42,v-s*1.23],.15,.16,oak)
      if(s>0)m.box(x,h-.26,0,.31,.37,d+1.83,ink)
      if(i!==bays&&s>0&&!tally){
        const u=x+pitch/2
        if(Math.abs(u)>pitch*.75){
          const top=exam?3.48:4.34
          solid(u,b-.49,pitch,.18,y,1.22,red)
          solid(u,b-.49,pitch,.18,1.22,top,0xe3c596,'paper')
          screen(n,u,(top+1.22)/2,b-.38,pitch-.17,top-1.22,8,2)
          solid(u,b-.49,pitch,.18,top,h-.42,ink)
        }else{
          m.box(u,h-1.19,b,pitch,.62,.3,ink)
          for(const t of sides)silkLamp(n,u+t*(pitch/2+.34),h-.72,b+.57,1.11)
        }
      }
    }
  }
  if(tally){
    // A raised feed bay, tapered bin and sloping discharge board at each
    // side leave a straight cart aisle, with a service walk outboard.
    for(const s of sides){
      const x=s*w*.271,l=w*.233
      solid(x,0,l+.52,4.5,y,y+.37,oak)
      solid(x,0,l,2.84,y+.37,3.11,ink)
      for(const t of sides){
        m.box(x+t*l/2,2.37,0,.21,4.38,3.03,oak)
        for(const v of [-1.62,1.62]){
          m.box(x+t*l/2,2.5,v,.24,4.46,.23,ink)
          n.beam([x+t*l/2,.69,v],[x-t*l/2,2.82,v],.124,.126,oak)
        }
        for(let i=0;i<6;i++)m.box(x,1.32+.317*i,t*1.438,l,.293,.12,oak)
        m.box(x,3.25,t*1.39,l,.39,.12,straw)
        m.box(x,3.51,t*1.42,l+.49,.17,.21,ink)
        m.beam([x,1.27,1.43*t],[x,.66,2.4*t],1.22,.16,straw)
        m.box(x,.94,t*1.55,1.08,.67,.21,ink)
        n.box(x,1.26,t*1.73,1.41,.16,.24,red)
      }
      m.box(x,3.14,0,l-.12,.14,2.69,rice,'stone')
      m.box(x,4.31,0,l+.53,.41,4.23,oak)
      silkLamp(n,x,4.16,b+.29,.95)
    }
  }else if(exam){
    // Individual writing bays share the gallery facing the court.
    const count=w>14?5:3,span=(w-.64)/count
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*span
      if(j)solid(x-span/2,-.94,.106,d-2.34,y,3.22,oak)
      const top=table(m,x,y,-b+1.04,span-.37,.83)
      block(x,-b+1.04,span-.37,.83,top+.18,y)
      volumes(n,x+.4,top,-b+1.04,2,j%2?blue:celadon)
      if(Math.abs(x)<.01)continue
      solid(x,-b+2.11,1.14,.49,y,y+.4,ink)
      m.box(x,y+.43,-b+2.11,1.09,.07,.46,blue,'loom')
    }
  }else{
    // Three rows of seats face an elevated teaching platform. Keep the
    // centre and both wall aisles free all the way to the front row.
    solid(0,-b+1.37,w-3.3,2.5,y,y+.18,oak)
    const top=table(m,0,y+.18,-b+1.63,4.36,.97,true)
    block(0,-b+1.63,4.36,.97,top+.26,y+.18)
    for(const s of sides){
      volumes(n,1.26*s,top,-b+1.64,4,red)
      for(let i=0;i<3;i++){
        const z=i*1.81-1.71,x=s*w*.248,l=w*.302
        const height=table(m,x,y,z,l,.61)
        block(x,z,l,.61,height+.15,y)
        solid(x,z+.83,l-.17,.49,y,y+.41,oak)
        for(let j=-1;j<=1;j++){
          const u=x+j*l*.325
          n.box(u,y+.44,z+.83,1.51,.063,.46,celadon,'loom')
          volumes(n,u,height,z,2,j===0?red:blue)
        }
      }
      for(let k=0;k<3;k++){
        const x=s*(1.38+2.64*k)
        m.box(x,3,-b+.246,2.49,3.98,.15,ink)
        n.box(x,3,-b+.33,2.32,3.81,.038,0xdabb8f,'paper')
        screen(n,x,4.56,-b+.39,2.42,.81,9,1)
      }
    }
  }
}
