import {waters} from './survey.js'

// World door pins from workshop-sites.csv, including the half-bay offsets.
// The kit's shoreZ is the BACK of each lot. Its bridge sockets face inland,
// sideways or onto the street. Only the surveyed bank is a water contact.
// Keep the skiff and four eastTow landings under their existing owners.
const rows=[
  // id, door X/Z, CSV side, bank X, use, overall width, reach from coping
  ['B11',2024.959,-154.0951,2,2024.959,'抄帘',3.6,2.42],
  ['B14',2110.8617,-171.2047,0,2110.8617,'洗砚',2.84,2.04],
  ['B17',1989.8207,-155.5099,2,1989.8207,'漂丝',3.24,2.28],
  ['B19',2273.5339,-142.2528,2,2273.5339,'练帛',3.8,2.36],
  // Shift beyond the downstream edge of the willow canopy at X 2399.
  ['B25',2399.7679,430.3936,0,2403.2,'试桨',3.12,4.72],
  ['B26',2600.9923,475.4748,2,2600.9923,'卸篷',4.7,3.48],
  ['B27',1986.2891,433.7905,2,1989,'桔槔水阶',0,3.92],
  ['B28',1893.955,442.721,2,1899,'盘缆台',0,2.9],
  ['B29',1974.3137,433.2537,2,1969,'封瓮台',0,3.7],
  ['B30',2029.8511,388.58,0,2029.8511,'登渡',4.16,3.54],
  // The narrow loading ramp fits between the capstan and the willow.
  ['B31',2455.9807,474.444,2,2456.15,'转货',2.74,4.38],
  ['B32',2282.217,416.8171,0,2281,'吊栈',0,4.8],
  ['B40',2168,-141.1,2,2177.654017050988,'鱼舟',0,1.43],
  ['B53',2100.2987,-142.2134,2,2100.2987,'井担',0,0],
  ['B54',2007.9636,-155.5791,2,2007.9636,'汲水',3.04,2.4],
  ['B55',1880.959,-141.5334,2,1880.959,'捣衣',4.2,2.5]
]

function frame([lot,px,pz,facing,x,use,width,reach]){
  const river=waters.find(r=>r.name===(pz>0?'汴河':'五丈河'))
  const side=facing/2
  const end=river.sections.findIndex(pair=>pair[side][0]>=x)
  const [a,b]=river.sections[end-1][side],[c,d]=river.sections[end][side]
  const len=Math.hypot(c-a,d-b)*(side?-1:1),u=(c-a)/len,v=(d-b)/len,z=b+(x-a)*v/u
  const point=(s,t)=>[x+s*u-t*v,z+s*v+t*u]
  const door=[px,pz],road=[px,z+((px-x)*v-4.6)/u]
  const id='workshop-quay/'+lot
  const name=river.name+'·'+use
  // B53 already has a working windlass inside the pavilion. Leave the
  // bank bare and set a pail rest beside the approach to that well.
  const well=lot==='B53'
  const stop=lot==='B27'?2.68:pz<0&&width?reach-.36:reach-.64
  const landing=well?[px,pz-1.1]:point(lot==='B40'?.68:0,stop)
  return {id,lot,x,z,name,door,road,landing,point,axis:[u,v],yaw:Math.atan2(-v,u),width,reach,well}
}
export const workshopQuaySites=rows.map(frame)

// Only new, dry links. Neither repaint the towpath nor overlay an existing
// eastTow spur. The main workshop stream owns the ordinary entry approaches.
export const workshopQuayPaths=workshopQuaySites.filter(o=>o.width||o.well).map(o=>{
  const line=o.well?[...o.landing,o.road[0],o.road[1]+2.2,1.54]:
    [...o.point(0,-2.46),...o.point(0,-.48),1.74]
  line.id=o.id+'/approach'
  return line
})

export function workshopQuayWalk(o){
  const {id,lot,point,door,road,landing,name,well}=o
  const start=[door[0],door[1]+Math.sign(road[1]-door[1])*1.1]
  const turn=point(0,-4.6),lip=point(0,-.88)
  const stops=well?[road]:[start,road]
  if(!well){
    if(Math.hypot(turn[0]-road[0],turn[1]-road[1])>.3)stops.push(turn)
    // The existing skiff has cargo on the upstream half of the apron.
    stops.push(lot==='B40'?point(.68,-1.97):lip)
  }
  const target=well?[door[0]-2.46,door[1]+3.39]:point(2.4,o.reach+.75)
  const route=[...stops,landing,...stops.slice().reverse()]
  const path=route.map(([x,z],i)=>{
    if(i===stops.length)return [x,z,...target,well?.08:.26,0,1.2]
    return [x,z,...(route[i+1]??door),i<stops.length?.17:.035]
  })
  return {id:id+'/walk',name:name+'往返',path}
}
// Keep the menu short. All sixteen links can also be exercised separately.
export const workshopQuayWalks=workshopQuaySites.filter(o=>['B11','B25','B30','B31'].includes(o.lot))
  .map(workshopQuayWalk)
