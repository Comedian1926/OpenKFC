// The source gives an order along the river, not a surveyed modern site.
// Keep the last reach on the existing metre grid. Local X is downstream.
export const rainbow={x:4490,z:531,width:9.6,run:20,rise:4.8,name:'虹桥'}
export const pier={x:-19,z:12.81,w:14,d:4.42}
export const ferryStalls=[
  [-5.7,24.2,1], [5.8,26.1,2], [-6.1,31.45,4], [5.38,-23.35,0], [-5.25,-26.5,3]
]
export const storehouses=[
  // Tea room, grain warehouse and open weighing shed. Widths face the river.
  {x:14.4,z:27.9,w:10.2,d:7.2,eave:4.18,rise:2.04,side:2},
  {x:-20,z:25.3,w:14.1,d:8.2,eave:5.17,rise:2.41,side:2},
  {x:-12,z:-23.9,w:7.8,d:6.2,eave:3.63,rise:1.65,side:0}
]
// Banks step with the downstream bend. Keep gaps for the existing orchard
// trees and the two farm tracks. All positions below are bridge-local.
const galleries=new Set([-82,-39,-24,37,53,-42,31,71])
export const quayHalls=[
  // centre, frontage, depth, eave, rise, use
  [-82,-30,13,9,5.4,2.38,'store'],[-66,-29,11,7,3.6,1.68,'shed'],
  [-39,-28,14,9,5.1,2.25,'store'],[-24,-26,10,7,4.12,1.96,'cloth'],
  [22,-25,13,8,4.6,2.16,'tea'],[37,-26,11,8,3.8,1.74,'cloth'],
  [53,-25,14,9,5.5,2.45,'store'],[70,-24,12,8,3.7,1.88,'shed'],
  [86,-24,12,8,4.42,2.15,'tea'],
  [-83,24,12,8,4.3,2.08,'tea'],[-58,24,12,8,3.7,1.77,'shed'],
  [-42,25,15,9,5.6,2.56,'store'],[31,28,12,8,3.96,1.94,'cloth'],
  [46,29,12,8,4.28,2.24,'tea'],[71,30,14,9,5.22,2.38,'store'],
  [87,30,11,7,3.78,1.66,'shed'],
  // Upstream granaries give way to the passenger landing and eating houses.
  [-159,-34,15,10,5.65,2.6,'store'],[-142,-32,11,8,3.7,1.62,'shed'],
  [-122,-33,17,11,7.34,3.1,'inn'],[-103,-30,11,7,4.2,1.8,'cloth'],
  [-159,18,12,8,3.94,1.83,'home'],[-141,20,16,10,7.52,2.88,'inn'],
  [-120,20,12,8,4.32,2.02,'tea'],[-102,22,14,9,5.2,2.47,'store'],
  // Lower bank follows the bend. The last pair face the farm lane.
  [104,-23,14,9,5.24,2.28,'store'],[120,-22,11,7,3.82,1.72,'shed'],
  [138,-21,17,11,7.65,3.06,'inn'],[155,-17,11,7,4.06,1.72,'home'],
  [103,32,12,8,4.1,1.84,'home'],[120,34,16,10,7.26,2.8,'inn'],
  [138,34,11,7,4.12,1.73,'cloth'],[155,36,14,9,5.31,2.49,'store'],
  // Second row. Breaks align with through sheds and public cart alleys.
  [-76,-47,13,8,4.1,1.89,'home'],[-57,-46,15,9,5.3,2.38,'store'],
  [-36,-44,10,7,3.62,1.67,'shed'],[-16,-44,17,11,7.87,3.15,'inn'],
  [17,-45,13,8,4.12,1.85,'home'],[36,-43,14,9,5.21,2.34,'store'],
  [55,-42,11,7,3.8,1.63,'shed'],[79,-42,13,8,4.16,1.85,'home'],
  [-78,41,14,9,5.27,2.17,'store'],[-58,42,12,8,3.93,1.82,'home'],
  [-39,42,11,8,3.64,1.7,'shed'],[-17,44,16,10,7.44,2.96,'inn'],
  [16,44,12,8,4.3,2.04,'tea'],[35,46,14,9,5.34,2.3,'store'],
  [52,47,11,7,3.9,1.88,'home'],[65,45,9.5,6,4.09,1.78,'cloth']
].map(([x,z,w,d,eave,rise,use])=>({id:`rainbow-${z<0?"north":"south"}${Math.abs(z)>=40?'-rear':''}-${x}`,x,z,w,d,eave,rise,use,
  gallery:Math.abs(z)<40&&galleries.has(x)}))
export const dispatchYards=[
  {id:'west-grain',x:-66,z:-48,w:38,d:16,gate:-66},
  {id:'west-loom',x:-50,z:43,w:35,d:15,gate:-48},
  {id:'east-tea',x:37,z:-44,w:54,d:16,gate:46}
]
export const freightPiers=[
  {x:-42,z:12,w:16,d:7},{x:53,z:-12,w:15,d:7},{x:71,z:16,w:15,d:7}
]
export const passengerPiers=[
  {x:-120,z:8.5,w:11,d:7},{x:119,z:-8.8,w:11,d:7}
]
// Steps descend on the downstream flank, outside the moored hull.
export const bankSteps=[...freightPiers,...passengerPiers].map(({x,z,w})=>({
  x:x+w/2+1.19,z,side:Math.sign(z),width:2.36,run:.46,rise:.17,count:6
}))
export const decks=[pier,...freightPiers,...passengerPiers]
export const berths=[...freightPiers,...passengerPiers].map(({x,z,w,d},i)=>{
  const side=Math.sign(z),large=i<3
  const end=z-side*(d/2-.26)
  return {x,z:end-side*(large?2.63:2.04),large,variant:[7,6,5,3,0][i],
    line:[(w-1)*1.5/8,1.163,side*(large?2.63:2.04)]}
})
// One clear metre between the cabin poles and mast. The upper bearer
// starts exactly at the deck edge, between the central pair of bollards.
// The resting shoe lies across the gunwale, over the loaded boat's deck.
export const gangways=freightPiers.map(({x,z,d})=>{
  const dir=-Math.sign(z)
  return {x,z:z+dir*d/2,dir,width:1.04,run:2.03,shoe:.82,drop:.756}
})
export function boardingHeight(x,z){
  const u=x-rainbow.x,v=z-rainbow.z
  if(Math.abs(u)>73||Math.abs(v)>14)return
  for(const ramp of gangways){
    const s=(v-ramp.z)*ramp.dir
    if(s>=0&&s<=ramp.run+ramp.shoe+1e-7&&Math.abs(u-ramp.x)<=ramp.width/2)
      return -ramp.drop*Math.min(1,s/ramp.run)
  }
}
export function pierDeck(x,z){
  const u=x-rainbow.x,v=z-rainbow.z
  return Math.abs(u)<130&&Math.abs(v)<21&&decks.some(p=>Math.abs(u-p.x)<=p.w/2&&Math.abs(v-p.z)<=p.d/2)
}
export function landing(x,z){
  const u=x-rainbow.x,v=z-rainbow.z
  return bankSteps.some(p=>Math.abs(u-p.x)<1.7&&Math.abs(v-p.z)<4)||decks.some(p=>Math.abs(u-p.x)<p.w/2+1.5&&Math.abs(v-p.z)<p.d/2+2)||Math.abs(u)<7&&Math.abs(v)<22||u> -27.5&&u< -7&&v>6&&v<21
}

// Keep the beach vegetation on either side of the hauled hull, net, and
// landing, including the banks between them. Do not redredge the channel.
export function bankWork(x,z){
  const u=x-rainbow.x,v=z-rainbow.z
  if(Math.abs(u)>36||Math.abs(v)>18)return false
  if(v<0){
    const a=u+28.34,b=v+12.34
    return Math.abs(.9833*a+.182*b)<3.44&&Math.abs(.9833*b-.182*a)<1.48||
      u> -23.95&&u< -17.43&&v> -14.04&&v< -11.12||
      u>15.78&&u<25.96&&v> -15.37&&v< -10.06
  }
  return u>28.19&&u<33.18&&v>10.89&&v<13.47||
    u>28.97&&u<31.98&&v>13.27&&v<16.58
}
export function ferryJobs(p,quiet,low,walks,stalls){
  if(Math.hypot(p.x-rainbow.x,p.z-rainbow.z)>(low?56:78))return
  const {x,z}=rainbow
  const routes=[
    ['z',z-27,z+33,x-.68,.37,1,1.03],
    ['z',z-31,z+25,x+1.37,.49,-1,.91],
    ['x',x-23.3,x-7,z+17.44,.47,1,.89],
    ['z',z-29,z+28,x-2.52,.39,1,.93]
  ]
  const pitches=ferryStalls.map(([u,v,trade])=>[x+u,z+v,0,trade])
  for(const [i,route] of routes.slice(0,quiet?1:low?3:4).entries())
    walks.push({id:[57415,57974,58089,57614][i],route,pitches})
  for(const [i,[u,v]] of ferryStalls.entries()){
    if(quiet&&i!==4)continue
    const s=Math.sign(u)
    const point={x:x+u+s*.373,z:z+v,yaw:s>0?Math.PI:0}
    stalls.push({id:83279+i,r:Math.hypot(point.x-p.x,point.z-p.z),point})
  }
}

// Dirt links are drawn into the same terrain mask as city streets. Keep
// them out of the older zoning inputs to preserve the farm address book.
const trail=(width,points)=>points.slice(1).map(([x,z],i)=>[
  rainbow.x+points[i][0],rainbow.z+points[i][1],rainbow.x+x,rainbow.z+z,width
])
export const northTrack=trail(5.2,[[0,-20],[0,-35],[4,-63],[1,-89],[-14,-157],[-18,-204],
  [13,-288],[11,-366],[-16,-436],[-18,-490],[-13,-550]])
export const southTrack=trail(4.9,[[0,20],[0,37],[3,45],[16,54],[35,59],[63,54],[81,45],[100,45]])
export const quayLanes=[
  ...trail(4.1,[[-165,-25],[-124,-23.5],[-89,-21]]),
  ...trail(4.1,[[-165,11.4],[-120,13],[-89,16]]),
  ...trail(4.2,[[92,-16],[122,-13.6],[143,-11],[160,-8.6]]),
  ...trail(4.2,[[92,22],[119,24],[142,26],[160,28]]),
  ...trail(3.8,[[-85,-38.7],[-49,-37.3],[-18,-34],[0,-34],[32,-34],[70,-33],[85,-33]]),
  ...trail(3.8,[[-85,32],[-35,34],[0,36],[34,36.8],[71,38.8],[81,45]]),
  ...trail(3.4,[[-66,-20],[-66,-38]]),...trail(3.6,[[-30.5,-19],[-30.5,-35.4]]),
  ...trail(3.5,[[70,-16],[70,-33]]),...trail(3.6,[[44.25,-16.8],[44.25,-33.7]]),
  ...trail(3.5,[[-58,16.5],[-58,33]]),...trail(3.5,[[-31,17],[-31,34.2]]),
  ...trail(3.3,[[22.5,19.5],[22.5,36.5]]),...trail(3.5,[[55.5,20.6],[55.5,38]]),
  ...passengerPiers.flatMap(({x,z})=>trail(3.4,[[x,z],[x,z+Math.sign(z)*6]]))
]
export const ferryRoads=[...northTrack,...southTrack,...quayLanes,
  ...trail(4.2,[[-89,16],[-42,16.7],[-26,17.4],[-19,17.8]]),
  ...trail(4.1,[[13,20.1],[31,19.2],[71,21.5],[92,22]]),
  ...trail(4.1,[[-89,-21],[-39,-19.5],[-15,-19.4]]),
  ...trail(4.2,[[0,-22],[3,-20.8],[7,-20.5],[8,-18],[23,-17],[53,-16.7],[92,-16]]),
  ...freightPiers.flatMap(({x,z})=>trail(3.6,[[x,z],[x,z+Math.sign(z)*10]])),
  ...trail(4.6,[[-26,16],[-19,17.8],[-8,17.8],[-4,20.7],[0,21]]),
  ...trail(4.3,[[-19,14],[-19,19.8]]),...trail(3.7,[[0,21],[13,20.1],[16,22.5]]),
  ...trail(3.9,[[0,-22],[-7,-18.7],[-15,-19.4]])]
export function ferryYard(x,z){
  const u=x-rainbow.x,v=z-rainbow.z
  if(Math.abs(u)>170||Math.abs(v)>58)return false
  return landing(x,z)||dispatchYards.some(a=>Math.abs(u-a.x)<a.w/2+1&&Math.abs(v-a.z)<a.d/2+1)||
    Math.abs(u+10.52)<2.45&&Math.abs(v-20.75)<1.49||Math.abs(u)<4.67&&Math.abs(v)<33||
    ferryStalls.some(([a,b])=>Math.abs(u-a)<1.86&&Math.abs(v-b)<2.44)||
    quayHalls.some(h=>Math.abs(u-h.x)<h.w*.5+1.32&&Math.abs(v-h.z)<h.d*.5+1.32)||
    storehouses.some(h=>Math.abs(u-h.x)<h.w*.5+1.32&&Math.abs(v-h.z)<h.d*.5+1.32)
}

// The same planting pocket occurs in both the generated parcels and the
// baked distant grove. Retain the willow on the lip in both views.
export function teaRoomFootprint(x,z){
  const dx=x-rainbow.x,dz=z-rainbow.z
  return dx>9.1&&dx<14.5&&dz> -30&&dz< -19.9
}

// Test only the playable centre strip. Keep the water-side fringe shaded.
export function quayConflict(x,z){
  if(Math.abs(x-rainbow.x)>171||Math.abs(z-rainbow.z)>58)return false
  if(teaRoomFootprint(x,z)||ferryYard(x,z))return true
  return ferryRoads.some(([a,b,c,d])=>{
    const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    return (x-a-t*u)**2+(z-b-t*v)**2<1.55**2
  })
}
