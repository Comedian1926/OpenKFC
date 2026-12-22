import {nearbyRoads} from '../capital/course.js'
import {facing,within,yawOf} from '../capital/bearing.js'
import {addressKey} from '../capital/trades.js'
import {forms} from '../capital/compounds.js'
import {frontageHeight} from '../capital/joinery.js'
import {alleys,occupiedLane} from '../capital/alleys.js'
import {nearWater,distance} from '../capital/plan.js'

// Work at the middle vessel, flower pot, or basket. These offsets are
// in the unscaled bay frame, in the same edition order as stoopModel.
const stations=[
  [[.07,1.52],[-.46,1.52]],
  [[-.16,.88],[-.28,1.06],[.15,1.03]],
  [[.074,1.18]],
  [[.009,1.08],[0,.88]]
]
const cache=new WeakMap()
// Stand on the yard side of the frame. Check the full body footprint,
// including the apron of the next house, before assigning an idle vendor.
export function yardStation(item,lots){
  if(cache.has(item))return cache.get(item)
  const wash=item.kind==='wash'
  if(!wash&&item.kind!=='pots')return null
  const key=item.edgeOrigin?.key??item.northOrigin?.key??addressKey(item.x,item.z)
  const [c,s]=facing(item,item.turn)
  const u=wash?.41:.784,v=1.28
  const x=item.x+c*u+s*v,z=item.z-s*u+c*v
  const i=Math.floor(item.x/144),j=Math.floor(item.z/144)
  const hit=q=>q&&within(q,x,z,q.w+.38,q.d+.38)
  const blocked=Math.abs(x-i*144-72)>71.5||Math.abs(z-j*144-72)>71.5||
    occupiedLane(alleys(i,j),x,z,.38,.38)||nearWater(x,z)||
    nearbyRoads(x,z).some(l=>distance(x,z,l)<l[4]/2+.65)||
    lots.some(q=>hit(q)||hit(q.apron)||hit(q.passage)||q.stoops?.some(hit)||
      q.stand?.parts.some(hit)||q.yard?.some(hit)||
      q.roof&&within(q,x,z,q.w+1.5,q.d+1.5)&&frontageHeight(q,forms,x,z,1.8,.34))
  const work={id:wash?0:2,h:wash?1.35:1.16,seed:key,sign:1,yard:item.kind}
  const station=blocked?null:{id:key,point:{x,z,yaw:yawOf(item,item.turn+1)},work}
  if(station&&item.northOrigin){
    const o=item.northOrigin
    station.point.northOrigin={key:addressKey(o.x-c*u-s*v,o.z+s*u-c*v)}
  }
  if(station&&item.edgeOrigin){
    const o=item.edgeOrigin
    station.point.edgeOrigin={key:addressKey(o.x+c*u+s*v,o.z-s*u+c*v)}
  }
  cache.set(item,station)
  return station
}

export function workstation(lot,lots){
  if(cache.has(lot))return cache.get(lot)
  const item=lot.stoops?.[0]
  if(!item||item.id>=4)return null
  const {id,finish,scale}=item
  const variants=stations[id],[u,h]=variants[finish%variants.length]
  const [c,s]=facing(item,item.turn)
  const key=addressKey(item.x,item.z)
  const i=Math.floor(lot.x/144),j=Math.floor(lot.z/144)
  // Work under the window unless shutters occupy that space. Approach
  // cloth from the street so the hanging fabric never hides the dyer.
  for(const sign of id===0?[1]:[-1,1]){
    const v=sign*.94
    const x=item.x+s*v+c*u*scale,z=item.z+c*v-s*u*scale
    if(Math.abs(x-i*144-72)>71.4||Math.abs(z-j*144-72)>71.4)continue
    if(sign<0){
      if(frontageHeight(lot,forms,x,z,1.8,.34))continue
    }else{
      if(occupiedLane(alleys(i,j),x,z,.34,.34)||nearWater(x,z))continue
      if(nearbyRoads(x,z).some(l=>distance(x,z,l)<l[4]/2+.65))continue
      const hit=q=>within(q,x,z,q.w+.38,q.d+.38)
      if(lots.some(q=>{
        if(q.passage){
          const a=q.passage
          if(within(a,x,z,a.w>a.d?6.1:1.13,a.d>a.w?6.1:1.13))return true
        }
        return hit(q)||q.stoops?.some(hit)||q.stand?.parts.some(hit)||q.yard?.some(hit)||
          q.roof&&within(q,x,z,q.w+1.5,q.d+1.5)&&frontageHeight(q,forms,x,z,1.8,.34)
      }))continue
    }
    const work={id,h,seed:key,sign}
    const station={id:key,point:{x,z,yaw:yawOf(item,sign)},work}
    cache.set(lot,station)
    return station
  }
  cache.set(lot,null)
  return null
}

// Dusk slows work. Keep night, downpours and snow clear, and let dyers
// tend their cloth briefly in drizzle. The phase is stable per household.
export function onDuty({seed,id},time,wet){
  if(time===3||wet>=.7)return false
  const shift=seed%10
  if(wet>.2&&id!==0&&shift>=3)return false
  return shift<[6,9,5][time]
}
