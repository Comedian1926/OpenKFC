import {facing} from './bearing.js'

// Invented book trade east of the temple. The old market street at x=82
// touches the two western lanes. No changes to the surveyed address book.
// Keep the old service rooms at (127,-91), (129,-76) and (128,-60).
export const sutraMarketLots=[
  // id, name, frame, x, z, side, width, depth, bays, eave, rise, hip, wing
  ['library','寺市东街·经架楼','library',122.8,-103,0,17.2,8.8,5,7.72,3.46,.72,.94],
  ['gather','寺市东街·配帖穿堂','gather',139.15,-103.75,2,10.2,6.4,3,4.62,2.13,.47,.52],
  ['books','寺市东街·书贾连廊','arcade',135.1,-89.4,3,10.8,4.9,3,3.68,1.56,.25,.26],
  ['proof','寺市东街·纸墨校印坊','proof',142.5,-79.4,3,11.7,5.5,3,5.06,2.67,0,0],
  ['sheets','寺市东街·挂样廊','arcade',134.7,-59.4,1,7.2,4.4,3,3.56,1.34,.23,.24],
  ['fold','寺市东街·折经作','fold',129.55,-45.3,2,10.5,6.4,3,4.17,2.06,0,0],
  ['cases','寺市东街·书函亭','cases',140.15,-41.8,3,7.5,4.4,3,3.98,2.33,.96,.75]
].map(([key,name,use,x,z,side,w,d,bays,eave,rise,hip,wing])=>{
  const arcade=use==='arcade',levels=use==='library'?2:1
  const through=arcade||levels===2||use==='gather'||use==='fold'
  return {key,id:'sutra-market/'+key,name,use,x,z,side,w,d,bays,eave,rise,hip,wing,
    through,levels,width:w/bays-.34,over:levels===2?1.04:.84}
})

// Leave both existing trees in the court between the two arcades. The
// break in the east wall looks along the path between the original houses.
export const sutraMarketWalls=[
  [146,-72,146,-71.2],[146,-68.3,146,-55.7],[146,-55.7,144.28,-55.7],
  [143.7,-36.32,138.2,-36.32],
  [122.5,-50.5,122.5,-42.2]
]

// End paving at each threshold. The long ways down the two open galleries
// run along local X, transverse to the shop openings and their light planes.
export const sutraMarketPaths=[
  [85,-67.8,134.7,-67.8,2.6],[85,-53.55,135.2,-53.55,2.25],
  [135.1,-83.7,135.1,-67.8,2.65],[135.1,-79.4,139.45,-79.4,2.45],
  [135.1,-69.75,146.95,-69.75,2.12],
  [135.1,-95.1,135.1,-96.35,2.2],[122.8,-96.35,139.15,-96.35,1.84],
  [122.8,-96.35,122.8,-98.3,2.3],[139.15,-96.35,139.15,-100.25,2.12],
  [122.8,-107.7,122.8,-114,3.06],[139.15,-107.25,139.15,-114,2.83],
  [134.7,-67.8,134.7,-63.3,2.1],[134.7,-55.5,134.7,-53.55,2.1],
  [129.55,-53.55,129.55,-48.8,2.79],[129.55,-41.8,129.55,-19,2.12],
  [129.55,-39.4,136.6,-39.4,2.14],[136.6,-39.4,136.6,-41.8,2.14],
  [136.6,-41.8,137.65,-41.8,1.8]
]

export function sutraMarketDaylight(field){
  for(const lot of sutraMarketLots){
    const {x,z,w,d,use,width,through}=lot,[c,s]=facing(lot)
    for(const t of through?[1,-1]:[1]){
      field.opening(x+t*s*d/2,z+t*c*d/2,t*c,t*s,width,-w/2,w/2)
      if(use==='arcade')field.opening(x+t*c*w/2,z-t*s*w/2,-t*s,t*c,d-1.9,-d/2,d/2)
    }
  }
}

export function sutraMarketClearing(x,z){
  if(x<83||x>151||z< -116||z> -17)return false
  if(sutraMarketLots.some(p=>Math.abs(x-p.x)<(p.side%2?p.d:p.w)/2+1&&
    Math.abs(z-p.z)<(p.side%2?p.w:p.d)/2+1))return true
  const covers=([a,b,u,v,w=.5])=>Math.abs(x-(a+u)/2)<(Math.abs(a-u)+w)/2+.5&&
    Math.abs(z-(b+v)/2)<(Math.abs(b-v)+w)/2+.5
  return sutraMarketPaths.some(covers)||sutraMarketWalls.some(covers)
}

// Approach from the old temple street, then turn at the paired trees.
// The eastern flight reaches the north landing. Circle the light well
// to look back down the court before taking the same stairs to the street.
export const sutraMarketWalks=[
  {name:'寺市东巷穿书廊登经架楼',path:[
    [85,-67.8,68,-71,.14,0,.45],[112,-67.8,139,-68,.08],
    [135.1,-67.8,142,-79,.23],[135.1,-79.4,142,-79.4,.18],
    [142.5,-79.4,143,-83,-.14,0,.85],[135.1,-79.4,135,-90,.09],
    [135.1,-89.4,133,-92,-.12,0,.62],[135.1,-96.35,123,-103,.29],
    [122.8,-96.35,123,-103,.49,0,.55],[122.8,-99.5,129,-100,.04],
    [129.25,-99.5,129,-106,.36],[129.25,-106.5,123,-106,.08],
    [120.32,-106.5,117,-103,.01],[120.32,-103,123,-103,-.45,0,.72],
    [120.32,-99.5,123,-98,.02],[122.8,-99.5,127,-90,-.23,0,.95],
    [127.38,-99.5,127,-106,.06],[127.38,-106.5,129,-106,.02],[129.25,-106.5,129,-100,-.42],
    [129.25,-99.5,123,-100,-.17],[122.8,-99.5,123,-114,.09],
    [122.8,-103,118,-103,.15,0,.6],[122.8,-114,139,-103,.25]
  ]},
  {name:'北街配帖过双树院访折经作',path:[
    [139.15,-114,139.15,-103,.27],[139.15,-103.75,143,-104,-.16,0,.74],
    [139.15,-96.35,135,-89,.06],[135.1,-96.35,135,-89,.14],
    [135.1,-89.4,137,-86,-.13,0,.58],[135.1,-79.4,142,-79,.21],
    [135.1,-69.75,140,-68,.26],[143.5,-69.75,142,-58,.1,0,.48],
    [135.1,-69.75,135,-59,.07],[134.7,-67.8,135,-59,.17],
    [134.7,-59.4,136,-57,.03,0,.76],[134.7,-53.55,129,-45,.17],
    [129.55,-53.55,129,-45,.21],[129.55,-45.3,126,-46,-.16,0,.8],
    [129.55,-39.4,140,-42,.11],[136.6,-39.4,140,-42,.25],
    [136.6,-41.8,140,-42,.12],[140.15,-41.8,142,-41,-.18,0,.8],
    [136.6,-41.8,130,-45,.13],[136.6,-39.4,130,-39,.06],
    [129.55,-39.4,129,-20,.08],[129.55,-19,123,-32,.18]
  ]}
]
