// A single straight reach of the existing east-west road. Metres, +X east.
export const marketWest=-595,marketEast=-445,marketZ=555
export const marketEntry={name:'青石市',desc:'西南坊 · 一百五十米长街',x:marketWest,z:marketZ,yaw:Math.PI/2,pitch:-.065}
export const teaCourt={west:-536,east:-516,entryX:-535,yaw:1.99}
// Fade over the two end bays and across the side lanes. Keep approach
// shots, roofs, first-person views and mounted camera clearance unchanged.
export function courtBlend({x,y=0,z}){
  const t=Math.max(0,Math.min(1,(x-teaCourt.west)/2,(teaCourt.east-x)/2,
    (8-Math.abs(z-marketZ))/2,(2-y)/1.5))
  return t*t*(3-2*t)
}
export const inCourt=lot=>lot.x>=teaCourt.west&&lot.x<teaCourt.east&&marketFront(lot)
export const onMarket=(x,z,margin=0)=>x>=marketWest-margin&&x<=marketEast+margin&&Math.abs(z-marketZ)<=5.25+margin
export function marketFront(lot){
  return !!lot.trade&&lot.x>=marketWest&&lot.x<marketEast&&Math.abs(lot.z-marketZ)<16&&
    lot.side===(lot.z>marketZ?2:0)&&!lot.axis
}

// Centimetre parcels survive the compressed skyline and the ward worker.
// The low bakehouse by the arch and the low east inn frame taller neighbours.
// A null tier deliberately clears the procedurally chosen attic.
const ridges=new Map([
  [-56959,[54386,16,0,2.36]],[-56812,[56634,17,2,1.88]],
  [-53420,[56733,22,1,3.86]],[-51740,[54245,22,null]],
  [-50446,[56664,9,2,1.72]],[-49281,[54256,8,1,3.66]],
  [-44985,[54360,9,null]]
])
export function marketTier(type,x,z){
  if(x<marketWest||x>marketEast||Math.abs(z-marketZ)>16)return
  const parcel=ridges.get(Math.round(x*100))
  if(!parcel||parcel[0]!==Math.round(z*100)||parcel[1]!==type)return
  return parcel[2]===null?null:{style:parcel[2],lift:parcel[3]}
}

// The street tree, its stone surround and the pulled-back apron share one centre.
export const courtTree={x:-527,z:marketZ+6.25,width:.77,height:1.09}

// Pockets between the display stands, clear of the drainage run and doors.
// The narrowed crowns grow out over the carriageway in search of light.
export const marketTrees=[
  [-587.25,-5.94,.52,.92],[-575.75,7.10,.52,1.06],[-564.5,-5.95,.45,.76],
  [-551.75,-7.35,.57,1.07],[-553,5.94,.43,.78],[-536.25,-5.97,.78,.93],
  [-488.75,5.96,.74,1.03],[-467.75,-5.99,.38,.86],
  [-576,-5.98,.58,1.02],[-510.5,-5.98,.72,.99],[-482,-5.98,.62,.95],
  [-514.5,5.98,.49,.89],[-473.25,5.98,.63,1.07],[-454.5,-5.98,.54,.92]
].map(([x,offset,width,height])=>({x,z:marketZ+offset,width,height})).concat(courtTree)

// Keep the delivery route attached to the same cart as the collision model.
// At the south inn the laden side faces the stack beside the western door.
export function innDelivery(lot){
  if(lot.trade!=='客店'||lot.side!==2||!marketFront(lot)||!lot.stand||
    Math.round(lot.x*100)!==-50446)return
  const x=lot.x+lot.stand.sign*lot.w*.55,z=marketZ+5.82
  return {x,z,pick:x-1.52,drop:lot.stand.x+1.69,stackZ:lot.stand.z}
}

// North inn. Stop at the end of the shafts and the east edge of the
// receiving stack, with the return walk on the building side of the cart.
export function courtDelivery(lot){
  if(lot.trade!=='客店'||lot.side!==0||!lot.stand||!inCourt(lot))return
  const x=lot.x-lot.stand.sign*lot.w*.55,z=marketZ-5.56
  return {x,z,pick:x-1.77,drop:lot.stand.x+1.65,stackZ:lot.stand.z,side:-1}
}
