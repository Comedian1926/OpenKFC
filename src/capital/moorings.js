import {quayCourse} from './riverPaving.js'
import {nearbyRoads} from './course.js'
import {alleys} from './alleys.js'
import {addressKey} from './trades.js'
import {extents,flat} from './bearing.js'
import {crossings,nearWater,distance} from './plan.js'

// +X follows the quay, +Z points out to the water. Only the narrow strip
// between the towpath and the masonry lip may carry a tree or cargo.
const cache=new Map()
export function moorings(i,j){
  const key=i*256+j
  if(cache.has(key))return cache.get(key)
  const row={items:[],solids:[],courses:[]}
  cache.set(key,row)
  const cx=(i+.5)*144,cz=(j+.5)*144
  const lanes=[]
  for(const lane of alleys(i,j)){
    if(!lane.bank||lane.bank==='城根'||lane.connector)continue
    const [a,b]=lane.axis??flat,sign=lane.land
    const c=lane.w?-sign*a:-sign*b,s=lane.w?-sign*b:sign*a
    const axis=[c,s],angle=Math.atan2(-s,c),span=lane.w+lane.d
    lanes.push([lane,c,s])
    const narrow=lane.bank==='金水河'
    const near=nearbyRoads(cx,cz).filter(l=>distance(cx,cz,l)<128)
    let t=-span+6+addressKey(lane.x,lane.z)%8,lastBerth=-Infinity
    while(t<span-5){
      const x=lane.x+t*c-4.6*s,z=lane.z+t*s+4.6*c
      const seed=addressKey(x,z)
      const kind=seed%12,jetty=kind<4&&t-lastBerth>43,boat=jetty&&kind<3&&!narrow
      const tree=!jetty&&(seed>>>19)%5<3
      if(jetty)lastBerth=t
      t+=(jetty?15:8)+(seed>>>5)%11
      const point=(u,v)=>({x:x+u*c-v*s,z:z+u*s+v*c})
      // Check against both bank faces, road abutments and bridge decks.
      if(near.some(l=>distance(x,z,l)<l[4]/2+(jetty?8:4)))continue
      if(crossings.some(([a,b,w,d])=>Math.abs(a-x)<w/2+6&&Math.abs(b-z)<d/2+6))continue
      if(![-3,0,3].every(u=>{
        const p=point(u,-.4),q=point(u,.38)
        return !nearWater(p.x,p.z)&&nearWater(q.x,q.z)
      }))continue
      const parts=[]
      const fits=o=>{
        const [w,d]=extents(o.w,o.d,axis)
        return Math.abs(o.x-cx)+w<=71.41&&Math.abs(o.z-cz)+d<=71.41
      }
      function box(u,v,w,d,h){parts.push({...point(u,v),w,d,h,min:-1.38,axis})}
      let item
      if(tree){
        const offset=1.03+(seed>>>10)%54*.01
        item={...point(0,-offset),kind:'willow',scale:.69+(seed>>>15)%39*.01}
        box(0,-offset,.32,.32,3.9*item.scale)
      }else if(jetty){
        item={x,z,kind:boat?'skiff':'jetty',angle}
        box(0,.46,2.18,.97,.038)
        for(const u of [-1.96,1.96]){
          box(u,1.21,.14,.14,.62)
          box(u,-.29,.135,.135,.33)
        }
        box(-1.12,-1.13,1.19,.52,1.17)
        // Occupy vacant berths on the broad Bian only. A failed fit
        // leaves the original dock, landing and skiff roster untouched.
        if(!boat&&lane.bank==='汴河'&&[-5.7,0,5.7].every(u=>{
          const p=point(u,1.52)
          return nearWater(p.x,p.z)
        })){
          const start=parts.length
          box(0,2.98,4.11,1.2,-.26)
          box(-2.51,2.98,1.37,1.01,1.84)
          box(2.22,2.98,1.47,.84,.941)
          for(const t of [-1,1])box(t*4.84,2.98,.81,.61,t===1?.22:0)
          for(let i=0;i<6;i++)box(0,1.079+i*.265,.411,.137,.041-i*.052)
          if(parts.every(fits))item.freight=true
          else parts.length=start
        }
        if(boat){
          box(0,2.28,2.31,.69,-.38)
          box(-.36,2.28,1.04,.69,.82)
          for(const sign of [-1,1])box(sign*2.64,2.28,.42,.42,-.24)
        }
      }else{
        item={x,z,kind:'posts',angle}
        for(const sign of [-1,1])box(sign*1.53,-.39,.134,.134,.79)
        box(0,-.39,1.55,.08,.58)
      }
      if(!parts.every(fits))continue
      row.items.push(item)
      row.solids.push(...parts)
    }
  }
  for(const args of lanes)quayCourse(row,...args)
  return row
}
