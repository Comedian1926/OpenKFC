import {courtOffset} from './scale.js'

// Original staging of proclamation, rank assembly and petition handover.
// +Z faces south. As in courtPlan, only the walks and atlas use world Z.
// The main deck and its external flights have separate ground projections.
export const ceremonyFlights={steps:28,run:.3,rise:.18,width:2.4,start:11.7,landing:3.8}
const f=ceremonyFlights
export const ceremonyLots=[
  ['west-call','大庆西传胪台','call',-27.5,-297.35,26,6.8,3,0,0],
  ['east-call','大庆东传胪台','call',27.5,-297.35,26,6.8,3,0,0],
  ['west-ranks','文德西整班廊','ranks',-113.6,-295.15,13.2,5.6,3,0,0],
  ['east-ranks','文德东整班廊','ranks',-74.4,-295.15,13.2,5.6,3,0,0],
  ['petition','垂拱进奏殿','petition',-115.25,-460.5,17,6.4,5,1,.9],
  ['reply','垂拱发敕殿','petition',-72.85,-441.5,12.6,6.4,3,3,.9]
].map(([id,name,use,x,z,w,d,bays,side,h])=>({
  id:'ceremony/'+id,name,use,x,z,w,d,bays,side,h,area:w*d,
  floors:use==='call'?2:1,upper:use==='call'?f.steps*f.rise:0
}))

export const ceremonyPrototypes=['call','ranks','petition'].map(use=>{
  const lots=ceremonyLots.filter(o=>o.use===use)
  return {id:'ceremony/type/'+use,deployments:lots.map(o=>o.id),ground:lots.length,
    upper:lots.reduce((n,o)=>n+o.floors-1,0),area:lots.reduce((n,o)=>n+o.area,0)}
})

export const ceremonyAprons=ceremonyLots.filter(o=>o.use==='call').flatMap(({id,x,z,d})=>
  [-1,1].map(t=>{
    const w=f.steps*f.run+f.landing
    return {id:id+(t>0?'/south':'/north'),x:x+Math.sign(x)*t*(f.start-w/2),
      z:z+t*(d+f.width)/2,w,d:f.width,area:w*f.width}
  }))
export const ceremonyMap=[...ceremonyLots,...ceremonyAprons]
export const ceremonyClear=ceremonyMap.map(({x,z,w,d,side})=>[x,z,...(side%2?[d,w]:[w,d]),1.6])

// Inlaid strips take the place of the same area of audience paving.
// Keep the foot of the north flight behind the bronze vessels.
export const ceremonyPaths=[]
for(const s of [-1,1]){
  ceremonyPaths.push(
    [s*24.4,-297.35,34.8,1.9],[s*41.8,-295.05,2.2,4.6],
    [s*40.5,-292.75,2.6,2.16],[s*13,-299.65,2.2,4.6],[s*14.4,-301.95,2.8,2.16],
    [-94+s*11.8,-289.65,15.6,2.52],[-94+s*19.6,-295.15,2.7,11]
  )
}
for(const {x,z,d,h,side} of ceremonyLots.filter(o=>o.use==='petition')){
  const s=side===1?1:-1
  const foot=x+s*(d/2+.5+(Math.round(h/.18)-1)*.38),edge=-94-s*3.5
  ceremonyPaths.push([(edge+foot)/2,z,Math.abs(edge-foot),3.2])
}

// Enter from the axial drive, cross under the reader, climb the outer
// stair and descend beside the hall. No flight or forced height changes.
export function ceremonyWalk(s){
  const path=[
    [0,-274,0,-316,.23],[0,-291,27,-297,.24],[0,-297.35,28,-297,.18],
    [13,-297.35,25,-298,.27],[27.5,-297.35,42,-297,.13],
    [41.8,-297.35,29,-293,.23],[41.8,-292.75,27,-293,.37],
    [39.7,-292.75,27,-293,.39],[28.15,-292.75,28,-298,.12],
    [28.15,-297.35,23,-298,.05],[24,-297.35,22.5,-299,-.14,0,.71],
    [18.4,-297.35,0,-316,.24],[16,-297.35,0,-238,.03,0,1.1],
    [26.85,-297.35,27,-316,.24],[26.85,-301.95,14,-302,-.31],
    [13,-301.95,0,-316,.29],[13,-297.35,0,-300,.11],
    [0,-297.35,0,-316,.39,0,.76]
  ]
  return path.map(([x,z,a,b,...pose])=>[s*x,z+courtOffset,s*a,b+courtOffset,...pose])
}

// Follow the existing diagonal through the two old colonnades to Wende.
// At Chuigong the east approach passes between the -440 and -443 posts.
export const ranksWalk=[
  [0,-299,0,-316,.26],[-13,-299,-26,-299,.1],[-30,-299,-45,-302,.11],
  [-57.5,-301.5,-75,-296,.12],[-58.5,-302.5,-74,-295,.11],
  [-74.4,-302.5,-74,-290,.21],[-74.4,-295.15,-69,-295,-.12,0,.64],
  [-74.4,-289.65,-94,-316,.15],[-94,-289.65,-94,-316,.29,0,.85],
  [-113.6,-289.65,-114,-295,.23],[-113.6,-295.15,-119,-295,-.09,0,.54],
  [-113.6,-302.5,-94,-316,.27],[-94,-302.5,-94,-316,.41,0,.8]
].map(([x,z,a,b,...pose])=>[x,z+courtOffset,a,b+courtOffset,...pose])

export const petitionWalk=[
  [-94,-432,-94,-486,.11],[-94,-441.5,-73,-442,.16],
  [-80,-441.5,-73,-442,.24],[-72.85,-441.5,-72,-437,-.12,0,.82],
  [-94,-441.5,-94,-486,.1],[-94,-460.5,-115,-460,.17],
  [-108,-460.5,-115,-460,.28],[-115.25,-460.5,-117,-457,-.12,0,.84],
  [-94,-460.5,-94,-486,.21],[-94,-473,-94,-486,.35,0,.83]
].map(([x,z,a,b,...pose])=>[x,z+courtOffset,a,b+courtOffset,...pose])
