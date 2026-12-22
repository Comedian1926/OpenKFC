import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {datum,plainDatum} from './relief.js'
import {ditches,digField} from './irrigationPlan.js'

const elm=0x8d603f,damp=0x493726,weathered=0x7a644e,stone=0x817966
function footbridge(art,short){
  const m=meshWriter(art),n=short?17:21,length=short?6.12:7.62
  const a=length/2,span=a-.41
  for(let i=0;i<n;i++)
    m.box(0,-.061,(i+.5)*length/n-a,2.54,.122,length/n-.011,i%3?weathered:elm)
  for(const s of [-1,1]){
    m.box(s*.92,-.202,0,.193,.186,length,damp)
    m.box(s*1.185,.74,0,.114,.128,2*span+.23,elm)
    for(const z of [-span,0,span]){
      m.box(s*1.185,.401,z,.156,.943,.156,weathered)
      m.box(s*1.185,.879,z,.168,.065,.168,damp)
    }
    m.box(0,-.305,s*span,2.81,.491,.69,stone,'stone')
    for(const t of [-1,1]){
      m.box(s*.92,-.476,t*.99,.18,.73,.193,damp)
      m.beam([s*.92,-.56,t*.99],[s*.92,-.209,t*1.79],.14,.139,elm)
    }
  }
  return {body:m.finish('田间·板桥'),span,length}
}

// A partly raised sluice between the head pond and the narrow feeder.
// Two stone cheeks, grooved uprights and a winding drum straddle the cut.
function sluice(art){
  const m=meshWriter(art)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)m.box(s*(2.27+i*.058),-.35+i*.24,0,.82,.239,2.94-i*.15,stone,'stone')
    for(const z of [-.17,.17])m.box(s*1.87,1.16,z,.203,2.76,.18,damp)
    m.beam([s*2.22,.45,1.23],[s*1.89,1.84,.226],.125,.139,elm)
    m.beam([s*2.22,.45,-1.23],[s*1.89,1.84,-.226],.125,.139,elm)
    m.box(s*1.27,.65,0,.143,1.19,.211,elm)
    m.box(s*1.27,1.7,0,.048,1.11,.048,damp)
    for(let k=0;k<5;k++)m.box(s*(1.17+k*.051),2.186,0,.04,.291,.29,0xc09c64)
  }
  for(let i=0;i<5;i++)m.box(0,.19+.186*i,0,3.88,.181,.117,i%2?weathered:damp)
  m.box(0,2.185,0,4.92,.207,.202,elm)
  m.box(0,2.557,0,4.44,.191,.633,weathered)
  m.box(0,2.671,0,4.66,.076,.688,damp)
  m.box(2.37,2.18,0,.113,.112,1.13,damp)
  m.box(2.53,2.18,.516,.422,.108,.094,elm)
  return m.finish('田间·提板闸')
}
export function buildFieldWorks(root,art,solid){
  const kits=[footbridge(art,false),footbridge(art,true)],gate=sluice(art)
  for(const {point,bridges,vertical,tiles} of ditches){
    function install(body,u,v,along,y){
      const [x,z]=point(u,v),turn=along!==vertical
      place(root,body.clone(),x,y,z,turn?Math.PI/2:0)
      return (dx,dz,w,d,top,min)=>{
        const a=x+(turn?dz:dx),b=z+(turn?-dx:dz)
        solid.push({x:a,z:b,w:(turn?d:w)/2,d:(turn?w:d)/2,shift:y-datum(a,b),h:top,min})
      }
    }
    for(const [u,v,along] of bridges){
      const {length,span,body}=kits[+along],l=length/2
      const ends=[-l,l].map(k=>datum(...point(u+(along?k:0),v+(along?0:k))))
      const base=Math.max(...ends)+.092
      const add=install(body,u,v,along,base)
      add(0,0,2.54,length,0,-.293)
      for(const s of [-1,1])add(s*1.185,0,.16,2*span+.23,.82,-.21)
    }
    const {level}=digField(tiles[0],plainDatum)
    const add=install(gate,-23,0,true,level-.032)
    for(const s of [-1,1]){
      add(s*2.33,0,1.14,2.89,.51,-.43)
      add(s*1.87,0,.246,.55,2.71,-.15)
    }
    add(0,0,3.88,.17,1.19,.084)
    add(0,0,4.81,.62,2.71,2.08)
  }
}
