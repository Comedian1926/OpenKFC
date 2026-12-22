// Survey rows on both banks use +Z towards water, +X along the shore.
// Only the road surface and its verge belong here. The berth kit owns
// piles, vessels, cargo and their contacts.
import {addressKey} from './trades.js'
import {nearWater,crossings,distance} from './plan.js'
import {nearbyRoads} from './course.js'
import {rng} from '../craft.js'

export function quayCourse(row,lane,c,s){
  const length=(lane.w+lane.d)*2
  if(length<.6)return
  const count=Math.ceil(length/14),step=length/count
  const point=(a,b)=>[lane.x+c*a-s*b,lane.z+s*a+c*b]
  for(let k=0;k<count;k++){
    const a=(k+.5)*step-length/2,[x,z]=point(a,0)
    const seed=addressKey(x,z),rand=rng(seed)
    const angle=Math.atan2(-s,c)
    const broad=lane.bank==='汴河'
    // At a clipped diagonal corner, only lay courses on the land side.
    const clear=[-.49,0,.49].every(t=>!nearWater(...point(a+t*step,2.05)))
    if(!clear)continue
    const section={x,z,angle,length:step,broad,river:lane.bank,parts:[]}
    row.courses.push(section)
    const wet=a=>point(a,4.6)
    const lip=wet(a)
    if(![-.49,0,.49].every(t=>!nearWater(...point(a+t*step,4.38))&&nearWater(...point(a+t*step,4.84))))continue
    if(crossings.some(([x,z,w,d])=>Math.abs(lip[0]-x)<w/2+8&&Math.abs(lip[1]-z)<d/2+8))continue
    if(nearbyRoads(...lip).some(l=>distance(...lip,l)<l[4]/2+8))continue
    section.curb=true
    // Leave the berths and loading strips free. No plants in the fairway.
    const pad=lane.bank==='金水河'?.48:.93
    for(let j=0;j<2;j++){
      if(rand()<(broad?.69:.38))continue
      const t=a+(rand()-.5)*step*.67,n=2+Math.floor(7*rand())
      for(let i=0;i<n;i++){
        const u=t+(i-n/2)*.69
        if(Math.abs(u-a)>step*.48)continue
        const land=rand()<.42
        const [x,z]=point(u,land?3.06+rand()*.93:4.93+rand()*pad)
        if(row.items.some(o=>Math.hypot(x-o.x,z-o.z)<(o.kind==='willow'?.84:o.kind==='posts'?2.1:4.51)))continue
        const size=.62+rand()*.49,lily=!land&&rand()<.21
        section.parts.push({x,z,model:land?'brush':lily?'lily':'rush',l:size,height:size*(land?.63:1.21),
          depth:size,tone:.78+.29*rand(),yaw:rand()*Math.PI*2,shift:land?-.023:lily?-1.093:-1.26})
      }
    }
  }
}

// Across the broad river goods move on a paved apron. Narrower tributaries
// have paired stone wheel tracks and a worn earthen median. The top stays
// flush with the existing walk mesh (the clay substrate is 32 mm lower).
export function quayPaving(m,fine,broad){
  const edge=0x978777,old=0xb2a998,grey=0x8b8980
  function line(z,depth,n,tone,y){
    const count=fine?n:1,l=12/count
    for(let j=0;j<count;j++){
      const tint=fine&&j%4===2?old:tone
      const w=l-(fine?.015:0),x=-6+(j+.5)*l
      const offset=fine?.005*Math.sin(j*41+z):0
      if(fine)m.box(x,y-.05+offset,z,w,.1,depth,tint,'stone')
      else m.quad('stone',tone,[x-w/2,y,z+depth/2],[x+w/2,y,z+depth/2],[x+w/2,y,z-depth/2],[x-w/2,y,z-depth/2],[0,0,w*.44,depth*.44])
    }
  }
  for(const s of [-1,1]){
    line(s*1.927,.26,8,edge,.029)
    line(s*.938,broad?.616:.56,10,old,.001)
    if(broad)line(s*1.523,.54,11,grey,.006)
  }
  if(broad)line(0,1.235,16,edge,.008)
  return m.finish(broad?'汴河·石板纤道':'三渠·双辙石道')
}
export function copingStones(m,fine){
  const count=fine?9:1
  for(let k=0;k<count;k++){
    const w=12/count,x=-6+(k+.5)*w
    m.box(x,-.068,4.526,w-.01,.268,.537,k%4?0x958875:0x827463,'stone')
    if(fine)m.box(x,-.364,4.575,w-.012,.324,.41,0x756d61,'stone')
  }
  return m.finish('水岸·压顶条石')
}
