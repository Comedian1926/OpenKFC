import {courtOffset} from './scale.js'

// Fictional incense court between the academy wall and the inner avenue.
// All footprints are in palace coordinates. Only lights, contacts and
// walk targets cross into the world frame.
export const eastPalaceLots=[
  ['blend','东苑合香阁',156,-682,22,14,.72,6.12,5],
  ['wind','听风亭',144,-637,8,8,0,6.12,3],
  ['seal','香篆台',144,-610,10.8,10,0,4.32,3]
].map(([use,name,x,z,w,d,h,upper,bays])=>({
  id:'eastPalace/'+use,name,use,x,z,w,d,h,upper,bays,side:0,area:w*d,floors:2
}))

// The transverse roof owns both turns. The three sloping runs each have
// a level landing at both ends and ten 18 cm risers between them.
export const eastPalaceLinks=[
  ['east','望乐廊',162,-675,-660.8,6.12,4.32,-669],
  ['rise','迎风廊',144,-657.2,-641,4.32,6.12,-650],
  ['fall','送香廊',144,-633,-615,6.12,4.32,-626]
].map(([id,name,x,from,to,h,upper,step])=>({
  id:'eastPalace/'+id,name,x,z:(from+to)/2,w:3.6,d:to-from,from,to,h,upper,step,side:0
}))
export const eastPalaceTurn={id:'eastPalace/turn',name:'绕树横廊',x:153,z:-659,w:21.6,d:3.6,h:4.32,side:0}
export const eastPalaceStair={id:'eastPalace/stair',name:'香篆台南梯',x:144,z:-600.92,w:2.56,d:8.16,h:0,side:0}
export const eastPalaceMap=[...eastPalaceLots,...eastPalaceLinks,eastPalaceTurn,eastPalaceStair]
export const eastPalaceClear=eastPalaceMap.map(({x,z,w,d})=>[x,z,w,d,.6])

// Cut the new stone strips at the edges of the old drives and the stair feet.
// Two branches serve the mortar and the rest bench below the raised decks.
const paving=[
  // Centre, longitudinal span, width, transverse flag.
  [156,-691.57,2.86,3.6],[156.65,-672.63,2.46,2.3],[162.925,-670.3,14.85,2.2,true],
  [144,-593.92,5.84,2.56],[156,-599.85,17.7,3],[153.45,-610,8.1,2.6,true],
  [156,-623.5,24.4,3],[152.75,-637,9.5,2.6,true]
]
export const eastPalacePaths=paving.map(([x,z,len,width,cross])=>
  [x,z,...(cross?[len,width]:[width,len])])
// Count the three occupied structures separately from the four walkway
// pieces and the external flight, which are connectors on the same route.
export const eastPalacePrototypes=['blend','wind','seal'].map(use=>{
  const lots=eastPalaceLots.filter(l=>l.use===use)
  return {id:'eastPalace/type/'+use,deployments:lots.map(l=>l.id),ground:lots.length,
    upper:lots.length,area:lots.reduce((sum,l)=>sum+l.area,0)}
})
export const eastPalaceStats={
  buildingArea:eastPalaceLots.reduce((a,l)=>a+l.area,0),
  galleryArea:[...eastPalaceLinks,eastPalaceTurn].reduce((a,l)=>a+l.w*l.d,0),
  stairArea:eastPalaceStair.w*eastPalaceStair.d,
  galleryLength:eastPalaceLinks.reduce((s,l)=>s+l.d,0)+eastPalaceTurn.w,
  pathLength:paving.reduce((s,[,,length])=>s+length,0),
  pathArea:eastPalacePaths.reduce((s,[,,w,d])=>s+w*d,0)
}

export function eastPalaceDaylight(field){
  for(const {x,z,w,d,use} of eastPalaceLots){
    for(const s of [-1,1]){
      if(use==='blend')field.opening(x,z+courtOffset+s*6.5,s,0,3.76,-w/2,w/2)
      else field.opening(x+s*(w/2-.7),z+courtOffset,0,s,d-2,-d/2,d/2)
    }
  }
}

// Walk through the mixing room, then up behind the mortars. After the
// gallery descend to the lower mortar and leave by the academy road.
export const eastPalaceWalk=[
  [134,-696,156,-682,.27],[156,-696,156,-682,.48,0,.6],
  [156,-689,156,-682,.24],[156,-686.9,150,-686,.12],[149.4,-686.9,149,-680,.08],
  [149.4,-678.8,158,-681,.04],[156,-678.8,162,-682,.04],[156,-681,163,-681,-.08],
  [160,-681,163,-681,-.23,0,.72],[156,-678.8,146,-682,.04],[149.4,-678.8,146,-682,.04],
  [149.4,-684.35,162,-684.35,.45],[161.9,-684.35,156,-681,.12],
  [161.9,-681,156,-681,.07],[158.8,-681,156,-681,.02,0,.94],
  [158.8,-678,162,-659,-.04],[162,-678,162,-659,-.15],
  [162,-671,181,-656,-.14],[162,-664,162,-659,-.26],
  [162,-659,144,-659,.07],[154,-659,150,-665,-.22,0,.6],
  [144,-659,144,-637,.22],[144,-652,144,-637,.32],
  [144,-644,144,-637,.31],[144,-637,147,-637,.22,0,.86],
  [144,-631,144,-610,-.1],[144,-621,144,-610,.02],
  [144,-610,140,-610,-.37,0,.78],[144,-605,144,-591,-.39],
  [144,-594,156,-610,.21],[144,-591,156,-610,.18],
  [156,-591,156,-610,.07],[156,-610,144,-610,.13],
  [144,-610,144,-613,-.26,0,.83],[156,-610,156,-637,.09],
  [156,-637,144,-637,.16],[144,-637,144,-639,-.08,0,.68],
  [156,-637,156,-610,.11],[156,-610,156,-588,.01],
  [156,-588,144,-610,.33,0,.76]
].map(([x,z,a,b,...pose])=>[x,z+courtOffset,a,b+courtOffset,...pose])
