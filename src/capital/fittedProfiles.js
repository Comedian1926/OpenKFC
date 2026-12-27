// The skyline and live parcels use the same centimetre addresses. The
// wall plate stays fixed, even for the taller framed gable above the lane.
export const southwestProfiles=[
  {x:-162653,z:63767,side:1,bay:0,front:'人字门厦',family:0,rise:2.23},
  {x:-162731,z:64826,side:1,bay:1,front:'通檐廊',family:2,rise:1.34},
  {x:-161424,z:66397,side:3,bay:1,front:'竹帘半廊',family:4,rise:2.08},
  {x:-161627,z:68213,side:3,bay:0,front:'山面窗厦',family:3,rise:1.64}
]

export const northProfiles=[
  {x:-104112,z:-293652,side:0,bay:2,front:'酱灶长屋',family:2,rise:1.47},
  {x:-103026,z:-293669,side:0,bay:0,front:'竹灯门楼',family:1,rise:2.36}
]

// A block owns its survey orientation and its own plaster sheet. Never
// renumber a cell when another block is added to the town.
const blocks=[
  {i:-12,j:4,ward:'southwest',bearing:99943,profiles:southwestProfiles},
  {i:-8,j:-21,ward:'north',bearing:0,profiles:northProfiles}
]
export const fittedProfiles=blocks.flatMap(({profiles,ward,bearing})=>
  profiles.map(p=>({...p,ward,bearing})))
// Atlas order is shared with the offline baker. The two walls facing
// the north passage have opposite normals, even though both doors face +Z.
const panels=(profiles,sides)=>profiles.map(({front},i)=>({front,side:sides?.[i]??0}))
export const washCells={
  southwest:panels(southwestProfiles),
  north:[...panels(northProfiles),...panels(northProfiles,[1,3]),...panels(northProfiles,[2,2])]
}
export const fittedPage=(i,j)=>blocks.some(b=>i===b.i&&j===b.j)
const byX=new Map()
for(const p of fittedProfiles){
  if(!byX.has(p.x))byX.set(p.x,new Map())
  byX.get(p.x).set(p.z,p)
}
export function fittedProfile(type,x,z){
  if(type===5)return byX.get(Math.round(x*100))?.get(Math.round(z*100))
}
