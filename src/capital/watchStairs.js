import {spareLine} from './waterGear.js'
import {coil} from './fireRoom.js'
import {watchChart} from './watchChart.js'
import {table,porcelain} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {silkLamp} from '../architecture/silkLamp.js'

const red=0x803228,oak=0x875239,ink=0x442d20,brick=0x9e9688,stone=0xa39c8b
const sides=[-1,1]

// Three flights hug the west, north and east faces of the existing store.
// The north galleries are stacked. Leave their ends open at the stair heads.
export function watchStairs(m,block){
  const box=(x,z,w,d,top,min,color=oak,layer='wood')=>{
    m.box(x,(top+min)*.5,z,w,top-min,d,color,layer)
    block(x,z,w,d,top,min)
  }
  function rail(x,z,a,b,y){
    const w=Math.abs(a-x),d=Math.abs(b-z),n=Math.ceil((w+d)/.51)
    block((x+a)/2,(z+b)/2,w||.11,d||.11,y+1,y)
    for(const h of [.21,.95])m.box((x+a)/2,y+h,(z+b)/2,w||.113,.1,d||.113,red)
    for(let j=0;j<=n;j++)m.box(x+(a-x)*j/n,y+.5,z+(b-z)*j/n,.071,1,.071,ink)
  }
  function flight(x,z,a,b,y,end,n,jointColor=null){
    const dx=(a-x)/n,dz=(b-z)/n,rise=(end-y)/n
    if(jointColor!==null){
      // Bridge the chamfered edges from below, burying each end in a tread.
      // The fillets stop inside the stringers and leave both landings alone.
      const sx=Math.sign(dx),sz=Math.sign(dz)
      for(let j=1;j<n;j++){
        const u=x+dx*j,v=z+dz*j,h=y+rise*j
        m.beam([u-sx*.02,h-.04,v-sz*.02],[u+sx*.04,h+.02,v+sz*.04],
          1.44,.02,jointColor,'wood',true)
      }
    }
    for(let j=0;j<n;j++){
      const u=x+dx*(j+.5),v=z+dz*(j+.5),h=y+rise*(j+1)
      box(u,v,Math.abs(dx)||1.48,Math.abs(dz)||1.48,h,h-rise)
      m.box(u-dx*.46,h-.024,v-dz*.46,dx?.044:1.48,.048,dz?.044:1.48,0xbc8a53)
    }
    for(const s of sides){
      const u=dz?s*.742:0,v=dx?s*.742:0
      block((x+a)/2+u,(z+b)/2+v,Math.abs(a-x)||.11,Math.abs(b-z)||.11,end+1,y-.17)
      for(const k of [-.071,.948])m.beam([x+u,y+k,z+v],[a+u,end+k,b+v],.119,.124,red,'wood',true)
      for(let j=0;j<=n;j++)m.box(x+u+j*dx,y+.46+rise*j,z+v+j*dz,.061,.92,.061,ink)
    }
  }
  flight(-3.45,3.19,-3.45,-2.4,0,3.83,19)
  flight(-2.24,-5,2.24,-5,3.83,7.05,16)
  flight(3.45,-2.4,3.45,2.23,7.05,10.28,16,ink)
  for(const [s,y] of [[-1,3.83],[1,7.05]]){
    box(0,-3.32,8.56,1.84,y,y-.2)
    box(s*3.26,-5,2.04,1.52,y,y-.2)
    rail(s*4.25,-5.74,s*4.25,-2.4,y)
    rail(s*4.25,-5.74,s*2.24,-5.74,y)
    rail(-2.24,-4.23,2.24,-4.23,y)
    rail(-s*4.25,-4.23,-s*4.25,-2.4,y)
    rail(-s*4.25,-4.23,-s*2.24,-4.23,y)
    rail(-s*4.25,-2.41,-s*2.42,-2.41,y)
    box(0,0,4.8,4.8,y,y-.33,stone,'stone')
    if(s>0)box(0,0,4.8,4.8,9.94,y+2.89,stone,'stone')
    box(0,-2.2,4.8,.4,y+2.89,y+2.38,brick,'brick')
    for(const t of sides){
      box(1.58*t,-2.2,1.64,.4,y+2.38,y,brick,'brick')
      m.box(.767*t,y+1.213,-2.213,.104,2.426,.467,red)
      box(2.2*t,0,.4,4.8,y+2.89,y,brick,'brick')
      box(1.638*t,2.2,1.524,.4,y+2.89,y,brick,'brick')
      m.box(t*1.899,y+1.452,1.912,.153,2.9,.179,red)
    }
    box(0,2.2,1.76,.4,y+.87,y,brick,'brick')
    box(0,2.2,1.76,.4,y+2.89,y+2.29,brick,'brick')
    block(0,2.2,1.76,.4,y+2.3,y+.87)
    for(let j=-4;j<=4;j++)m.box(j*.184,y+1.58,2.201,.045,1.42,.054,oak)
    m.box(0,y+2.776,.69,4,.219,.178,ink)
    silkLamp(m,1.179,y+2.659,.89,.67)
    if(s<0){
      for(const t of sides){
        const x=t*1.567
        block(x,.041,.756,2.68,y+2.11,y)
        for(const k of sides)m.box(x,y+1.084,k*1.305,.136,2.168,.13,red)
        for(const h of [.093,1.127,2.12])m.box(x,y+h,0,.702,.08,2.71,oak)
        for(let j=-1;j<=1;j++){
          m.lathe(x,y+.135,j*.782,[[.222,0],[.297,.486],[.259,.486],[.19,.03],[0,.03]],oak,'wood',12)
          for(const h of [.23,.513])m.lathe(x,y+h,j*.782,[[.21+h*.16,0],[.219+h*.16,.051]],ink,'iron',12)
          spareLine(m,x,y+1.167,j*.782,4+(j===t?1:0),j*1.34+t*.83)
        }
      }
    }else{
      watchChart(m,block,y)
      m.face(1,-2,-.77)
      m.box(0,y+2.04,.045,1.89,.17,.09,oak)
      for(const i of [-1,0,1])coil(m,i*.61,y+2.04,.222,.94+.151*i,4+i,.025*i)
      block(-1.83,-.77,.34,1.89,y+2.2,y+.79)
      m.face(0)
      const h=table(m,0,y,1.43,2.99,.773)
      block(0,1.43,2.99,.773,y+1.23,y)
      volumes(m,-1.038,h,1.43,3,red)
      m.box(.047,h+.017,1.43,1.328,.034,.607,0xe3c695,'fibrePaper')
      for(const j of [-2,-1,0,1,2])m.box(.214*j,h+.037,1.43,.017,.006,.475,red)
      for(const t of sides)m.box(0,h+.037,1.43+t*.127,1.19,.006,.019,ink)
      porcelain(m,1.121,h,1.43,.14,.313,0x435747)
    }
  }
  for(const s of sides)for(const z of [-5.573,-4.075,-2.589]){
    const x=4.069*s
    box(x,z,.187,.187,6.886,0,red)
    box(x,z,.301,.301,.256,0,stone,'stone')
    for(const h of [3.52,6.74])m.beam([x,h-.947,z],[x-.933*s,h,z],.117,.12,ink)
  }
  for(const z of [2.48,3.468]){
    box(4.062,z,.183,.183,10.08,0,red)
    box(4.062,z,.332,.332,.328,0,stone,"stone")
    m.beam([4.062,9.12,z],[3.14,10.04,z],.129,.129,ink)
  }
  box(-.559,0,6.112,7.23,10.28,9.94,ink)
  box(3.385,3.015,1.776,1.57,10.28,10.067,ink)
  rail(2.462,-3.48,2.462,2.23,10.28)
  rail(2.462,3.497,4.253,3.497,10.28)
  rail(4.246,3.497,4.246,2.23,10.28)
  for(const s of sides){
    block(0,3.48*s,7,.124,11.29,10.28)
    for(const z of [-2.42,2.42])block(2*s,z,.33,.33,13.65,10.28)
  }
  block(-3.48,0,.124,7,11.29,10.28)
  block(0,0,1.41,1.41,13.42,11.5)
  block(0,0,8.14,8.14,17.34,13.23)
}
