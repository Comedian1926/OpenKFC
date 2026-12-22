import {rearOpening,shopBack} from './shopBacks.js'
import {doors,fitSouth,southUp} from './southFittings.js'
import {loftCeiling,loftContacts} from './zhouLofts.js'
import {silkLamp} from '../architecture/silkLamp.js'

const sides=[-1,1],dark=0x4c2c21,elm=0x875431
export function southHall(m,k){
  m.face(0,0,4.5)
  m.box(0,.249,-4.5,9.94,.018,9,dark)
  for(let j=0;j<24;j++)m.box(0,.249,-3.125-j*.25,9.81,.019,.242,j%3?elm:0x795032)
  if(southUp(k))loftCeiling(m,k)
  else m.box(0,3.41,-4.5,10,.16,9,dark)
  for(const z of southUp(k)?[-3.95,-6.28]:[-3.37,-5.4,-7.54]){
    m.box(0,3.197,z,9.85,.266,.203,elm)
    for(const s of sides){
      m.box(4.74*s,1.688,z,.202,2.9,.204,dark)
      m.beam([s*4.74,2.56,z],[s*4.09,3.159,z],.127,.119,elm)
    }
    silkLamp(m,z===-6.28?1.16:z===-7.54?-1.794:0,3.058,z,.76)
  }
  for(const s of sides){
    m.box(4.866*s,1.743,-5.65,.127,3.04,6.5,0xc6aa80,'lime')
    m.box(4.785*s,.643,-5.65,.058,.782,6.5,dark)
  }
  shopBack({w:10,d:9},rearOpening('south-'+k),m,null,true)
  fitSouth(k,m)
  m.face(0)
}

export function southContacts(k,x,z,s,roof,obstacle){
  const block=(a,b,w,d,...rest)=>obstacle(x+s*(4.5+b),z-s*a,d,w,...rest)
  if(southUp(k))loftContacts(k,block,roof)
  else block(0,-4.5,10,9,roof.eave+roof.rise,3.33,roof)
  block(0,-4.5,10.515,9.515,.258)
  block(0,.542,5.25,.52,.11)
  shopBack({w:10,d:9},rearOpening('south-'+k),null,block,true)
  const half=doors[k],special=['silk','wine','herbs'].includes(k)
  const depth=special?2.42:k==='stage'?3.69:2.83
  block(0,-depth/2,half*2,depth,special?.312:.345)
  for(const side of sides){
    block(4.79*side,-4.5,.42,9,3.33)
    block(side*(5+half)/2,-depth/2,5-half,depth+.21,3.33)
    block(side*(half-(special?.119:0)),-.49,.318,1.44,2.72)
  }
  block(0,-depth/2,10,depth+.35,3.33,2.59)
  if(k==='inn')block(.556,-.223,2.217,.84,1.74)
  if(k==='stage')block(.54,-.568,3.944,1.667,1.71)
  fitSouth(k,null,block)
}
