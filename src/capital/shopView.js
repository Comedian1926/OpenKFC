import {streetBody} from './rowVolumes.js'
import {streetHome} from './rowHouses.js'
import {elevations} from './southwestRooms.js'
import {westCornerBody,cornerForm} from './westCornerHome.js'
import {occupiedHome} from './garrisonRoomsPlan.js'
import {homeEntry} from './familyRooms.js'
import {yardShop} from './yardPassage.js'
import {facing} from './bearing.js'
import {forms} from './compounds.js'
import {datum} from './relief.js'
import {marketShop} from './shopInterior.js'
import {shopTypes} from './trades.js'

// Select on the actual eye. Family rooms have openings on the street
// side only. Rear walls and paper screens are opaque.
// Bound the two most extreme rays in a small cell of possible eye poses.
// A shared publication is valid across turns and translations in this cell.
function familyView(lot,p){
  const corner=westCornerBody(lot)
  const {x,z,type,roof}=corner??streetBody(lot),[w,d]=corner?cornerForm:forms[type],[c,s]=facing(lot)
  const a=p.x-x,b=p.z-z,u=c*a-s*b,depth=d/2-(s*a+c*b)
  if(depth<2||depth>d-.32||Math.abs(u)>w/2-.32)return
  const floor=datum(x,z),ceiling=roof.tier?.eave??roof.eave
  if(p.y<floor+.38||p.y>floor+ceiling-.34)return
  const sight=(lot.annexes?elevations[roof.front]:streetHome(lot,forms[type]))?.sight
  const offset=sight?.offset??homeEntry(type,w),half=sight?.half??.92
  const i=Math.floor(u-offset+.5),j=Math.floor(depth)
  const left=Math.max(0,(i+.5+half)/j),right=Math.max(0,(.5-i+half)/j)
  // A second view through a working window leaves an opaque pier between
  // the two cones. Cover every eye in the quantised cell, including when
  // both slopes have the same sign. Use metres from the common origin.
  const openings=sight?.openings?.map(([lo,hi,bottom,top])=>{
    const a=lo-.12-i-.5,b=hi+.12-i+.5
    const l=a/(a<0?j:j+1),r=b/(b>0?j:j+1)
    return {lo,hi,bottom,top,l,r,nl:Math.hypot(1,l),nr:Math.hypot(1,r)}
  })
  return {floor,ceiling,width:w,depth:d,offset,openings,reveal:sight?.reveal,key:'house/'+lot.x+'/'+z+'/'+i+'/'+j,c,s,
    x:x+s*d/2+c*offset,z:z+c*d/2-s*offset,half,left,right,
    leftNorm:Math.hypot(1,left),rightNorm:Math.hypot(1,right)}
}

// A through-shop has two sightlines. Keep the ordinary frustum there.
export function shopView(lots,p){
  for(const lot of lots){
    if(occupiedHome(lot)){
      const door=familyView(lot,p)
      if(door)return door
      continue
    }
    if(!lot.trade||!shopTypes.has(lot.type)||lot.house||yardShop(lot)||marketShop(lot))continue
    const [c,s]=facing(lot),[w,d]=forms[lot.type]
    const x=p.x-lot.x,z=p.z-lot.z
    const u=x*c-z*s,depth=d/2-(x*s+z*c)
    if(depth<1.75||depth>4.55||Math.abs(u)>w/2-.28)continue
    const floor=datum(lot.x,lot.z),y=p.y-floor
    if(y<.36||y>2.56)continue
    // For every possible position in this aisle include both extreme rays
    // through the jambs. The central aisle also covers small controller drift.
    const aisle=u< -w*.14?-1:u>w*.14?1:0
    const half=.16*w
    const left=(half+(aisle>0?w*.5:w*.14))/1.75
    const right=(half+(aisle<0?w*.5:w*.14))/1.75
    return {floor,width:w,key:'door/'+lot.x+'/'+lot.z+'/'+aisle,c,s,
      x:lot.x+s*d/2,z:lot.z+c*d/2,half,left,right,
      leftNorm:Math.hypot(1,left),rightNorm:Math.hypot(1,right)}
  }
}
