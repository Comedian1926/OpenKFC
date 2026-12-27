import {ferryBasin} from './westFerry.js'
import {pointAt,banks,bankInset,slopeHeight} from './bankPlan.js'
import {addressKey} from './trades.js'
import {quayConflict,landing,bankWork} from './bridgeMarket.js'
import {rng} from '../craft.js'

// Low mixed stands follow the submerged toe, outside the taller dry reeds.
// Sample by station so changing one berth never shifts another river's seeds.
const pages=new Map(),key=(i,j)=>i*1024+j
for(const run of banks){
  const edge=[run]
  for(let i=0;i+8<run.length;i+=14){
    const [x,z]=pointAt(run,i+6)
    const r=rng(addressKey(x,z)^0x125fa19)
    if(r()<.24)continue
    const span=3+8*r(),start=i+.8+1.3*r()
    const count=4+Math.floor(span*(.82+r()*.64)),parts=[]
    for(let j=0;j<count;j++){
      const t=(j+.16+.68*r())/count,s=start+t*span
      if(s>=run.length-.8)break
      const inset=bankInset(edge,s)
      if(inset<1.31)continue
      const leaf=run.halfWidth>=5&&r()<.31
      const depth=inset+(leaf?.52+r()*.86:.1+r()*.34)*(.55+.45*Math.sin(t*Math.PI))
      if(depth>run.halfWidth-(run.halfWidth>8?4.5:1.5))continue
      const [a,b]=pointAt(run,s,depth)
      if(ferryBasin(a,b)||landing(a,b)||quayConflict(a,b)||slopeHeight(run,s,depth)>-1.058)continue
      const l=.61+r()*.43
      parts.push({x:a,z:b,l,depth:l,height:leaf?l:l*(.69+.33*Math.sin(t*Math.PI)),
        shift:leaf?-1.093:-1.21,yaw:r()*Math.PI*2,tone:.73+r()*.4,model:leaf?'lily':'rush'})
    }
    if(parts.length<2)continue
    const id=key(Math.floor(x/144),Math.floor(z/144))
    if(!pages.has(id))pages.set(id,[])
    pages.get(id).push({x,z,parts})
  }
}
export const siltBeds=(i,j)=>pages.get(key(i,j))

// Scrub forms a broken intermediate layer at the lip of a sand bar.
// Use a separate random stream from the submerged leaves and seed heads.
const verge=new Map()
for(const run of banks){
  for(let j=3;j<run.length-4;j+=10){
    const [x,z]=pointAt(run,j)
    const r=rng(addressKey(x,z)^0x41b2112)
    if(r()<.36)continue
    const span=3+r()*7,parts=[],n=Math.floor(4+span*.87)
    for(let i=0;i<n;i++){
      const t=(i+r())/n,s=j+(t-.29)*span
      if(s<.76||s>run.length-.76)continue
      const width=bankInset([run],s)
      if(width<.85)continue
      const [a,b]=pointAt(run,s,-.16-r()*(.38+1.31*Math.sin(t*Math.PI)))
      if(ferryBasin(a,b)||quayConflict(a,b)||landing(a,b))continue
      const size=.66+.73*r()
      parts.push({x:a,z:b,l:size,depth:size,height:.49+r()*.53,model:'brush',
        yaw:r()*6.28,tone:.69+r()*.42,shift:-.036})
    }
    // Dry scrub is independent from the reed belts. Keep the same random
    // draws outside the tea platform and the approach to the washing steps.
    const dry=parts.filter(p=>!bankWork(p.x,p.z))
    if(!dry.length)continue
    const id=key(Math.floor(x/144),Math.floor(z/144))
    if(!verge.has(id))verge.set(id,[])
    verge.get(id).push({x,z,parts:dry})
  }
}
export const bankScrub=(i,j)=>verge.get(key(i,j))
