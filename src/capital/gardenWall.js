import {windowGarden} from './trellis.js'
import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {addressKey} from './trades.js'

const oak=0x70442e,heart=0x522c21,stone=0x817b70
// Keep a single grille inside the reveal. Both sides look through the same
// timber joints. The imperial precinct retains its solid red enclosure.
export function gardenWall(materials,i,fine,solid=false){
  const m=meshWriter(materials)
  if(i===13)m.box(0,1.12,0,9,2.24,.42,0x963728,'stone')
  else if(fine&&!solid){
    for(const s of [-1,1])m.box(2.71*s,1.12,0,3.58,2.24,.42,0xeadcc0,'lime')
    m.box(0,.47,0,1.84,.94,.42,0xeadcc0,'lime')
    m.box(0,2.13,0,1.84,.22,.42,0xeadcc0,'lime')
    for(const s of [-1,1]){
      m.box(.884*s,1.48,0,.084,1.08,.46,heart)
      m.box(0,1.48+s*.5,0,1.7,.087,.46,oak)
    }
    m.box(0,.927,0,2.07,.098,.61,stone,'stone')
  }else m.box(0,1.12,0,9,2.24,.42,0xeadcc0,'lime')
  m.box(0,.06,0,9.04,1.04,.49,0x665e50,'stone')
  if(fine)m.box(0,.57,0,9.05,.055,.55,stone,'stone')
  for(const s of [-1,1]){
    m.face(s>0?0:2)
    m.quad('tiles',0x6d7168,[-4.62,2.21,.47],[4.62,2.21,.47],[4.62,2.5,0],[-4.62,2.5,0],[0,0,5,.32])
    m.box(0,2.19,.42,9.24,.13,.12,0x53483b)
    m.box(4.26,1.15,0,.47,2.3,.56,0x67564a,'stone')
    if(!fine&&!solid&&i===12)m.panel('wood',0,1.48,.218,1.84,1.08,heart)
    if(fine){
      m.box(0,2.104,.26,9.13,.064,.118,oak)
      m.box(4.26,2.04,0,.56,.13,.62,stone,'stone')
    }
  }
  return m.finish('瓦顶院墙')
}

export function lattice(art,style){
  const m=meshWriter(art)
  const bar=(x,y,u,v,w=.035)=>m.beam([x,y+1.48,0],[u,v+1.48,0],.068,w,style===1?heart:oak)
  if(style===0){
    for(let i=-5;i<=5;i++)bar(.145*i,-.47,.145*i,.47)
    for(const y of [-.29,.29])bar(-.85,y,.85,y,.05)
  }else if(style===1){
    // Clip both diagonal families to the clear aperture.
    for(const s of [-1,1])for(let i=-5;i<=5;i++){
      const t=i*.233,a=Math.max(-.85,t-.47),b=Math.min(.85,t+.47)
      bar(a,s*(a-t),b,s*(b-t))
    }
  }else{
    for(let i=-2;i<=2;i++){
      const x=i*.336
      if(i<2)bar(x+.168,-.47,x+.168,.47,.046)
      for(const s of [-1,1]){
        bar(x,s*.29,x+.168,s*.12)
        bar(x,s*.29,x-.168,s*.12)
        bar(x,s*.29,x,s*.47)
      }
    }
  }
  return m.finish('院墙·漏窗'+style)
}

export function wallFoot(art){
  const m=meshWriter(art),rand=rng(948)
  // One shallow row of hand-set stone faces, with recessed bed joints.
  for(const side of [0,2]){
    m.face(side)
    for(let row=0;row<3;row++){
      let a=-4.02
      while(a<4.02){
        let b=Math.min(4.02,a+.34+rand()*.42)
        if(4.02-b<.2)b=4.02
        const y=.177*row-.004
        m.box((a+b)/2,y+.09,.239,b-a-.009,.171-rand()*.009,.042+rand()*.017,
          [0x79786e,0x807a70,0x777269,0x666860,0x827465][Math.floor(5*rand())],'stone')
        a=b
      }
    }
  }
  return m.finish('院墙·砌脚')
}

export function herbs(){
  const blade=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'墙根·野葵'})
  const m=meshWriter({blade}),rand=rng(586)
  for(let j=0;j<16;j++){
    const x=(rand()-.5)*1.31,z=.31+rand()*.06,h=.12+.36*rand()
    m.hanging(p=>Math.max(0,p[1]/h)**2,h*.42)
    for(let k=0;k<10;k++){
      const dx=(rand()-.5)*.34,dz=rand()*.16-.018,y=h*(.26+.7*rand())
      const l=[x,-.024,z],a=[x+dx*.42-.017,y*.65,z+dz*.46]
      const b=[a[0]+.034,a[1],a[2]],c=[x+dx,y,z+dz]
      const color=[0x787e35,0xa6994e,0x53612c,0x919546][k%4]
      m.quad('blade',color,l,b,a,a,undefined,.61)
      m.quad('blade',color,a,b,c,c)
    }
  }
  return m.finish('墙根·野葵')
}

export function wallKits(art,batch){
  const patterns=[0,1,2].map(i=>batch(lattice(art,i),512,true))
  const gardens=[0,1,2,3,4].map(i=>batch(windowGarden(art,i),128,true))
  const stones=batch(wallFoot(art),192,true),leaves=batch(herbs(),256,false)
  return (distance,low,transform,place,tint,front,solid=false)=>{
    const {x,z}=transform.position,n=addressKey(x,z)
    if(!solid)place(patterns[n%3],tint)
    if(distance>(low?19:34))return
    place(stones,tint)
    if(solid&&distance<(low?13:24)){
      const scale=transform.scale.x,angle=transform.rotation.y
      for(const sign of [-1,1]){
        const bits=n>>>(sign>0?0:12)
        if(!(bits&3))continue
        transform.position.set(x,0,z)
        transform.rotation.y=angle+(sign<0?Math.PI:0)
        transform.translateX(((bits&4)?1:-1)*scale*(2.41+.081*(bits>>3&7)))
        transform.scale.set(Math.min(.86,scale),.78+(bits>>6&7)*.113,1)
        transform.updateMatrix()
        place(leaves)
      }
      transform.rotation.y=angle
      transform.position.set(x,0,z)
      transform.scale.set(scale,.918,1)
      transform.updateMatrix()
    }
    if(!front)return
    place(gardens[n%gardens.length])
    for(const sign of [-1,1]){
      const bits=n>>>(sign>0?0:12)
      if((bits&3)===0)continue
      transform.position.set(x,0,z)
      transform.translateX(sign*(1.3+((bits>>2)&31)*.06))
      transform.scale.set(.68+(bits>>7&7)*.078,.58+(bits>>10&7)*.12,1)
      transform.updateMatrix()
      place(leaves)
    }
    transform.position.set(x,0,z)
    transform.scale.setScalar(1)
  }
}
