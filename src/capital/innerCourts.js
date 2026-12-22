import {addressKey} from './trades.js'
import {occupiedLane} from './alleys.js'

// All dimensions are in the roof's own frame, before the parcel rotation.
// The reception hall turns visitors across the court. The rain walk runs
// end-on and opens on both sides between the tree and the facing wing.
export const innerFrames=[
  {name:'横厅',code:'YT',hw:5.18,hd:2.02,eave:3.62,rise:1.49,wing:.41,hip:.72,sweep:.15,
    tint:0x677077,posts:[-4.52,-1.55,1.55,4.52],set:1.4,turn:0,at:[-12.92,-5.32]},
  {name:'穿院廊',code:'YL',hw:5.35,hd:1.88,eave:3.18,rise:1.19,wing:.28,hip:.55,sweep:.09,
    tint:0x797871,posts:[-4.73,-1.73,1.73,4.73],set:1.32,turn:1,at:[-9.13]}
]
const signs=[-1,1]
export function courtFrame(k,post,bench,screen){
  const {posts,set}=innerFrames[k]
  for(const s of signs){
    for(const u of posts)post(u,s*set)
    if(k===0){
      screen(3.035*s,-set,2.97,2.84)
      bench(3.035*s,-set+.37,2.68)
    }else{
      screen(s*3.23,s*set,3,1.17)
      bench(s*3.23,s*(set-.19),2.67)
    }
  }
}

// Run last so a roof never changes the order or identity of a neighbouring
// plot. Limit changes to complete gated compounds with a centred main door.
export function deepenCourts(lots,paths,site){
  for(const owner of lots){
    if(!owner.yard||![1,4,10].includes(owner.yardMain)||!owner.yard.some(p=>p.kind==='path'))continue
    const [gate]=owner.yard
    const seed=addressKey(gate.x,gate.z)
    const {side}=gate,c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    if(owner.yardMain!==10&&(seed>>>4)%5>=(owner.yardMain===1?2:3))continue
    const order=owner.yardMain===10||((seed>>>9)%5<3)?[0,1]:[1,0]
    layouts:for(const k of order){
      const spec=innerFrames[k],{hw,hd,eave,rise,turn}=spec
      const face=(side+turn)%4,a=[1,0,-1,0][face],b=[0,1,0,-1][face]
      for(const v of spec.at){
        const x=gate.x+s*v,z=gate.z+c*v,w=b?hd:hw,d=b?hw:hd
        if(!site(x,z,w,d,.28)||occupiedLane(paths,x,z,w+.2,d+.2))continue
        const hit=(p,r=.2)=>Math.abs(p.x-x)<w+p.w+r&&Math.abs(p.z-z)<d+p.d+r
        if(lots.some(o=>hit(o,o.type<0?1.64:o.roof?1.16:.28)||o.plot&&hit(o.plot)||
          o.yard?.some(p=>!(o===owner&&p.kind==='path')&&hit(p))||
          o.stoops?.some(p=>hit(p))||o.stand?.parts.some(p=>hit(p))||o.apron&&hit(o.apron)||o.passage&&hit(o.passage)))continue
        const roof={...spec,side:!!b,cap:.18}
        owner.yard.push({kind:'innerHall',k,variant:k===0,x,z,w,d,side:face,roof,h:eave+rise+.18,min:eave-.46})
        function solid(u,t,l,f,h){
          owner.yard.push({kind:'innerPier',x:x+a*u+b*t,z:z-b*u+a*t,w:b?f:l,d:b?l:f,h,min:0,side:face})
        }
        courtFrame(k,(u,t)=>solid(u,t,.168,.168,eave),
          (u,t,l)=>solid(u,t,l/2,.203,.53),(u,t,l,h)=>solid(u,t,l/2,.084,h))
        break layouts
      }
    }
  }
}

// A three-storey residence east of the avenue and a skewed court east of
// the temple market. Points in the same local frame as the outer gate.
export function innerWalk(walkway){
  const [x,z,theta]=walkway?[560.7614,-98.9352,Math.PI-.0771661]:[113.2157,-413.7819,-Math.PI/2]
  const c=Math.cos(theta),s=Math.sin(theta)
  const path=walkway?[
    [0,3,0,-10,.24],[0,-2.68,0,-13,.21],[0,-6,-4,-9,.16],[0,-9.13,8,-9,-.028],
    [4.7,-9.13,11,-6,.16],[5.2,-6,12,-6,.12],[9.83,-6,11,-8,-.05,0,.65],[5.2,-6,0,-9,.07],[4.7,-9,0,-12,.22],
    [0,-9,0,-19,.21],[0,-15.25,0,-22,.36],[0,-20,2,-22,-.08],[0,-23.68,-4,-24,-.03,0,.64],
    [0,-17,0,-10,.19],[0,-10.27,0,-1,.045],[0,2.34,0,-8,.28,0,.68]
  ]:[
    [0,3,0,-12,.21],[0,-2.22,0,-14,.32],[0,-7,10,-11,.11],[6.39,-7,10,-11,.13],[6.39,-11,10,-11,.09],[9.74,-11,11,-9,-.1,0,.62],
    [6.39,-11,0,-12,.23],[6.39,-7,0,-9,.12],
    [0,-7,-7,-11,.15],[0,-10.12,0,-16,.22],[0,-12.85,3,-13.7,.025,0,.63],
    [0,-15.52,0,-22,.38],[0,-20.3,0,-24,.03],[0,-23.68,-6,-24,.03],
    [-4.17,-23.68,-4,-26,-.12],[-4.17,-25.84,4,-26,.34],[4.14,-25.84,5,-25,.11],
    [4.14,-23.68,0,-21,.06],[0,-23.68,0,-17,.08,0,.83],[4.14,-23.68,4,-26,-.17],
    [4.14,-25.84,-4,-26,-.43],[-4.17,-25.84,-4,-23,-.07],[-4.17,-23.68,0,-23,0],
    [0,-23.68,0,-10,.02],[0,-15.4,0,-8,.12],[0,-8,-9,-9,.18],[0,2.6,0,-12,.23,0,.63]
  ]
  return path.map(([u,v,a,b,...view])=>[x+c*u+s*v,z-s*u+c*v,x+c*a+s*b,z-s*a+c*b,...view])
}
