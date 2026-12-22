import {stove,earthenPot} from '../architecture/fireside.js'
import {basket} from '../architecture/fruitReturn.js'
import {table,hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const timber=0x683b21,wood=0x936043,umber=0x492f23
// A continuous working aisle passes between a masonry kitchen and the
// dining benches. The rear doorway opens directly into the delivery lane.
export function cookshop(m,n,block,a,b,pitch){
  const x=-pitch
  stove(m,x,-1.87)
  for(const s of [-1,1])earthenPot(n,x+s*.59,1,-1.87,.41)
  block(x,-1.87,2.46,1.03,1.58)
  m.box(x,.56,1.46,1.34,1.08,3.05,wood)
  block(x,1.46,1.34,3.05,1.1)
  for(const s of [-1,1]){
    const z=s*1.61
    table(m,pitch,.02,z,2.14,.96,true)
    block(pitch,z,2.14,.96,.8)
    for(const k of [-1,1]){
      m.box(pitch,.23,z+.85*k,1.86,.43,.31,wood)
      block(pitch,z+.85*k,1.86,.31,.45)
    }
    silkLamp(n,s*pitch*.5,3.74,b+.26,1.13)
    m.box(s*pitch,1.39,-b,pitch-.12,2.74,.17,0xb59d76,'lime')
    block(s*pitch,-b,pitch,.18,2.76)
    for(const k of [-1,1])m.box(s*pitch+k*pitch*.48,1.58,-b,.17,3.15,.24,timber)
  }
  m.box(0,2.96,-b,2*a,.28,.3,umber)
  block(0,-b,2*a,.3,3.1,2.82)
  hanging(n,x,3.98,b+.29,1.83,1.16,1,.085,true)
}

// Open corner return on the loading side, with a low stepped produce stand
// across the other two bays. The entrance is in the outer bay.
export function fruitExchange(m,n,block,a,b,pitch){
  const span=pitch*1.83,x=-pitch*.5
  for(let i=0;i<2;i++){
    const z=b-.68-i*.87,h=.66+i*.33
    m.box(x,h/2,z,span,h,.86,wood)
    block(x,z,span,.86,h+.33)
    for(let k=0;k<4;k++)basket(n,x+span*(k-1.5)/4,z,.36,.17,(k+i)%3,h)
  }
  const rear=-b+.83
  m.box(-a/2,.45,rear,a-.46,.87,1.16,umber)
  block(-a/2,rear,a-.46,1.16,.89)
  for(const s of [-1,1]){
    const y=3.25,z=b+1.39
    m.beam([s*a,y,b],[s*a,y-.42,z],.13,.14,timber)
    m.beam([s*a,y-.87,b],[s*a,y-.47,z],.1,.12,wood)
  }
  m.quad('loom',0x8f5137,[-a,2.85,b+1.39],[a,2.85,b+1.39],[a,3.27,b],[-a,3.27,b],[0,0,3,1])
  m.box(0,2.8,b+1.39,2*a+.14,.12,.12,timber)
  block(0,b+.69,2*a,1.47,3.32,2.74)
}
