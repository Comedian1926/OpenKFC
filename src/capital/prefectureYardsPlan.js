import {facing} from './bearing.js'

// See docs/rebuild/prefecture-sources.md for the evidence about the old
// prefecture and its records. These public rooms, their names, procedures,
// fittings and siting along the river are game design. They imply neither
// a surveyed annex nor a second stele or a reconstruction of the six offices.
export const prefectureFloor=.16,prefectureDeck=3.76
export const prefectureYardsLots=[
  // key, use, title, x, z, quarter turn, frontage, depth, bays, eave, rise, hip, wing
  ['signal','relay','临汴传报楼',-163,-64.6,0,16,8.2,5,8.05,3.54,.78,.91],
  ['entry','receive','投状接待厅',-126.9,-64.7,0,8.85,5.8,3,4.72,2.54,.56,.51],
  ['books','ledger','检簿堂',-130.3,-79.3,0,15.4,7,5,5.23,2.89,0,0],
  ['north','pass','北街过厅',-125.8,-98.35,2,9.6,2.7,3,4.3,1.99,.42,.47],
  ['return','gallery','递牒附廊',-136,-93.3,1,10.5,4.2,3,3.68,1.42,.21,.22],
  ['wait','gallery','候问廊',-136.35,-48.1,1,10.2,4.2,3,3.89,1.66,.32,.29],
  ['copy','scribe','代书房',-136.35,-34.9,2,7.08,5.6,3,4.21,2.19,0,0]
].map(([key,use,title,x,z,side,w,d,bays,eave,rise,hip,wing])=>{
  const high=use==='relay',open=use==='gallery',over=high?1.04:.8
  const roof={hw:w/2+over,hd:d/2+over,eave,rise,hip,wing,
    tint:high?0x496560:open?0x82786b:0x686e71}
  if(high)Object.assign(roof,{sweep:.39,crown:true})
  if(!hip)Object.assign(roof,{gable:use==='scribe'?'round':'loft',lined:true,local:true})
  return {key,id:'prefecture-yards/'+key,name:'府西院·'+title,use,x,z,side,w,d,bays,eave,rise,roof,
    open,through:!high&&use!=='scribe',levels:high?2:1,width:use==='pass'?2.7:w/bays-.36,over}
})

// The breaks on the east return keep the old grove accessible. The lower
// court opens to the quay road, with a second way out past the copy room.
export const prefectureYardsWalls=[
  [-140,-84.7,-140,-71],[-140,-71,-136.8,-71],
  [-133.1,-71,-132,-71],[-132,-71,-132,-69.35],
  [-120.85,-83.7,-120.85,-75],[-120.85,-75,-120.2,-75],[-120.65,-64.4,-120.65,-60],
  [-139.22,-41.7,-139.22,-39.9],[-139.22,-39.9,-138.1,-39.9],
  [-134.6,-39.9,-131.8,-39.9],[-131.8,-39.9,-131.8,-46.2],
  [-131.8,-50,-131.8,-54.7],[-141.58,-30.4,-141.58,-34.8],
  [-141.58,-30.4,-133.5,-30.4],
  [-173.35,-67.7,-173.35,-60.9],[-173.35,-60.9,-172.6,-60.9],
  [-152.65,-67.7,-152.65,-60.9]
]

// The west approach bends between the existing tree and service house.
// Leave the narrow channel between the two west-facing roofs free. Stop
// paving at the raised stone sills and at the old 府前街 in the east.
export const prefectureYardsPaths=[
  [-195,-60.3,-182,-60.3,2.36],[-182,-60.3,-179,-57.35,2.08],
  [-179,-57.35,-163,-57.35,2.34],[-163,-57.35,-163,-60.23,2.17],
  [-163,-57.35,-154,-56.4,2.14],[-154,-56.4,-130,-56.4,1.86],
  [-130,-56.4,-124,-57.25,2],[-124,-57.25,-117,-57.25,2.04],
  [-117,-57.25,-109,-54.85,1.98],[-109,-54.85,-94,-54.85,1.86],
  [-94,-54.85,-79,-55.3,2.12],[-79,-55.3,-73,-50,2.05],[-73,-50,-63,-49,2.18],
  [-126.9,-56.84,-126.9,-61.53,1.92],[-126.9,-67.87,-126.9,-72.6,1.92],
  [-135,-72.6,-119,-72.6,2.06],[-130.3,-72.6,-130.3,-75.53,2.05],
  [-130.3,-83.07,-130.3,-85,2.05],[-136,-85,-123.6,-85,1.98],
  [-136,-85,-136,-87.78,2.16],[-136,-98.82,-136,-105,2.16],
  [-123.6,-85,-123.6,-95.07,1.86],[-123.6,-95.07,-125.8,-95.07,1.86],
  [-125.8,-95.07,-125.8,-96.73,1.86],[-125.8,-99.97,-125.8,-105,2.16],
  [-136.35,-56.4,-136.35,-53.47,2.26],[-136.35,-42.73,-136.35,-37.97,1.36],
  [-133.98,-48.1,-130.42,-48.1,1.87],[-130.42,-48.1,-130.42,-56.4,1.68]
]

export function prefectureYardsDaylight(field){
  for(const l of prefectureYardsLots){
    const {x,z,w,d,width,open,through}=l,[c,s]=facing(l)
    for(const k of through?[1,-1]:[1]){
      field.opening(x+k*s*d/2,z+k*c*d/2,k*c,k*s,width,-w/2,w/2)
      if(open)field.opening(x+k*c*w/2,z-k*s*w/2,-k*s,k*c,d-1.86,-d/2,d/2)
    }
  }
}

const strips=[...prefectureYardsPaths,...prefectureYardsWalls].map(([x,z,a,b,w=.55])=>{
  const u=a-x,v=b-z
  return {x,z,u,v,length2:u*u+v*v,r2:(w/2+.55)**2}
})
export function prefectureYardsClearing(x,z){
  if(x< -197||x> -61||z< -107||z> -28)return false
  for(const l of prefectureYardsLots){
    const margin=l.over+.45
    if(Math.abs(l.x-x)<(l.side%2?l.d:l.w)/2+margin&&Math.abs(l.z-z)<(l.side%2?l.w:l.d)/2+margin)return true
  }
  return strips.some(p=>{
    const a=x-p.x,b=z-p.z,t=Math.min(1,Math.max(0,(a*p.u+b*p.v)/p.length2))
    return (a-t*p.u)**2+(b-t*p.v)**2<p.r2
  })
}

// Start and finish on the old road network. No flight, spawn on a deck
// or scripted floor changes. The upper walk returns via the western foot.
export const prefectureYardsWalks=[
  {name:'府前街沿汴登传报楼',path:[
    [-63,-49,-63,-64,.28,0,.65],[-73,-50,-85,-62,.11],[-79,-55.3,-101,-60,.1],
    [-94,-54.85,-104,-51,.03],[-109,-54.85,-127,-65,.12],[-117,-57.25,-127,-65,.18],
    [-124,-57.25,-127,-65,.24],[-130,-56.4,-136,-48,.11],[-144,-56.4,-163,-65,.29],
    [-154,-56.4,-163,-65,.37],[-163,-57.35,-163,-65,.53,0,.7],
    [-163,-64.6,-168,-63,-.12,0,.64],[-168,-64.6,-168,-67,.06],
    [-168,-66.85,-159,-67,.38],[-158,-66.85,-158,-63,.09],
    [-158,-63,-163,-64,.06],[-163,-63,-163,-64.6,.17,0,.85],
    [-163,-61.42,-164,-40,-.28,0,.82],[-158,-61.42,-158,-67,.02],
    [-158,-66.85,-168,-67,-.39],[-168,-66.85,-168,-63,-.16],
    [-168,-64.6,-163,-62,-.08],[-163,-64.6,-163,-49,.05],[-163,-57.35,-172,-65,.28],
    [-179,-57.35,-165,-65,.24],[-182,-60.3,-187,-57,.05],[-195,-60.3,-163,-65,.21]
  ]},
  {name:'北街过厅检簿穿府西两院',path:[
    [-125.8,-105,-126,-98,.21],[-125.8,-98.35,-129,-99,-.06,0,.67],
    [-125.8,-95.07,-124,-90,.02],[-123.6,-95.07,-124,-85,.12],
    [-123.6,-85,-130,-79,.19],[-130.3,-85,-130,-79,.35],
    [-130.3,-79.3,-135,-78,-.11,0,.92],[-130.3,-72.6,-127,-65,.21],
    [-126.9,-72.6,-127,-65,.24],[-126.9,-64.7,-130,-64,-.19,0,.79],
    [-126.9,-56.84,-136,-48,.08],[-136.35,-56.4,-136,-48,.21],
    [-136.35,-48.1,-138,-44,-.16,0,.52],[-136.35,-39.9,-136,-35,.13],
    [-136.35,-34.9,-139,-34,-.27,0,.96],[-136.35,-39.9,-136,-48,.1],
    [-136.35,-48.1,-131,-48,.06],[-130.42,-48.1,-127,-56,.02],
    [-130.42,-56.4,-127,-65,.2],[-126.9,-56.84,-127,-65,.17],
    [-126.9,-64.7,-124,-64,-.12],[-126.9,-72.6,-130,-79,.24],
    [-130.3,-72.6,-130,-79,.23],[-130.3,-79.3,-125,-81,-.04],
    [-130.3,-85,-136,-93,.17],[-136,-85,-136,-93,.14],
    [-136,-93.3,-138,-97,-.07,0,.75],[-136,-105,-126,-98,.19]
  ]}
]
