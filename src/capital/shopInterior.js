import {westCornerAt} from './westCornerHome.js'
import {cornerContacts} from './westCornerHomeRooms.js'
import {rearDoor,rearHalf,yardShop,marketShop} from './yardPassage.js'
import {occupiedHome,garrisonAt} from './garrisonRoomsPlan.js'
import {garrisonContacts} from './garrisonRooms.js'
import {homeContacts} from './familyRooms.js'
import {openGallery} from './tradeGallery.js'
import {tradeLoft} from './tradeLoft.js'
import {hallDepth} from './shopHall.js'
import {forms} from './compounds.js'
import {shopRangeAt} from './shopRangesPlan.js'
import {shopRowAt} from './shopRows.js'
import {shopCourtAt} from './shopCourts.js'
import {shopTypes} from './trades.js'
import {guardPassage} from './fengqiu.js'
import {facing} from './bearing.js'
import {shopProfiles} from '../architecture/qingshi/profiles.js'
export {marketShop}

function hallContacts(lot,range){
  const [c,s]=facing(lot),axis=[c,-s]
  const [w,d,floors]=forms[lot.type],k=w/10
  const loft=floors>1&&!!lot.roof
  // Bounds are measured inwards from the facade so the rear shell also
  // covers the unused depth of larger parcels.
  function box(u0,u1,a,b,h,min=0){
    const x=(u0+u1)/2,z=(d-a-b)/2
    return {x:lot.x+c*x+s*z,z:lot.z-s*x+c*z,axis,w:(u1-u0)/2,d:(b-a)/2,h,min}
  }
  const through=yardShop(lot)
  const lower=[],overhead=[]
  function add(part){
    if(part.min>.24)overhead.push(part)
    else lower.push(part)
  }
  if(range){
    for(const part of range.plan.parts)add(box(...part))
  }else{
    standardHall(box,w,d,k,through,loft,lower,overhead)
    const row=shopRowAt(lot)
    if(row)for(const part of row.parts)add(box(...part))
  }
  if(loft){
    const eave=lot.roof.tier?.eave??lot.roof.eave
    tradeLoft(w,d,floors,eave,(a,b,p,q,h,min)=>add(box(a,b,p,q,h,min)),(a,p,y,b,q,h)=>{
      add(box(Math.min(a,b)-.045,Math.max(a,b)+.045,Math.min(p,q)-.045,Math.max(p,q)+.045,Math.max(y,h)+.99,Math.min(y,h)))
    },openGallery(lot),through)
    return {lower,overhead,eave}
  }
  return {lower,overhead}
}

function standardHall(box,w,d,k,through,loft,lower,overhead){
  lower.push(
    box(-w/2,w/2,-.24,hallDepth,.24),
    box(-1.2*k,1.2*k,-.665,-.24,.136),
    box(-1.29*k,1.29*k,-.17,0,.273),
    box(-1.2*k,1.2*k,4.5,4.84,2.5))
  const left=(rearDoor-rearHalf)*k,right=(rearDoor+rearHalf)*k
  if(through){
    lower.push(box(-w/2,left+.04,4.89,d,3.46),box(right-.04,w/2,4.89,d,3.46),
      box(-4.93*k,-4.23*k,1.91,4.49,2.49),box(left,right,hallDepth,d,.24),box(left-.12,right+.12,d,d+.53,.174))
  }else lower.push(box(-w/2,w/2,4.76,d,3.46),box(-4.24*k,-1.66*k,4.22,4.92,2.49))
  // Multi-storey shops use this work bay for the return flight.
  if(!loft)lower.push(box(1.49*k,4.42*k,1.74,4.94,2.84))
  for(const sign of [-1,1]){
    const x=sign*(w/2-.09),post=sign*(w/2-.21)
    lower.push(box(x-.11,x+.11,0,hallDepth,3.46),
      box(post-.17,post+.17,-2,-1.66,3.46),
      box((sign*3.08-1.91)*k,(sign*3.08+1.91)*k,-.16,1.62,2.92))
  }
  overhead.push(loft?box(-w/2,w/2,-.2,.98,2.88,2.59):box(-w/2,w/2,-.2,through?d:hallDepth,3.46,2.59))
}

// CPU-only tours and site reviews have no rendering kits. Choose the
// same surveyed rooms as the streamed scene rather than a standard counter.
function surveyedRoom(lot){
  const plan=shopRangeAt(lot)??shopCourtAt(lot)
  if(plan)return {plan}
}

export function shopInteriors(fitted,rangeAt=surveyedRoom,hasFittings=true,workshopAt){
  const cached=new WeakMap()
  return lot=>{
    if(lot.type===6){
      if(cached.has(lot))return cached.get(lot)
      const hall=garrisonAt(lot)
      if(hall)cached.set(lot,garrisonContacts(lot,hall.use))
      return cached.get(lot)
    }
    if(occupiedHome(lot)){
      if(!cached.has(lot))cached.set(lot,westCornerAt(lot)?cornerContacts(lot):homeContacts(lot,forms[lot.type],hasFittings,workshopAt?.(lot)))
      return cached.get(lot)
    }
    if(!lot.guard&&!shopTypes.has(lot.type))return
    if(lot.guard){
      if(!cached.has(lot))cached.set(lot,guardPassage(lot))
      return cached.get(lot)
    }
    const key=marketShop(lot)
    if(!key&&lot.trade){
      if(!cached.has(lot))cached.set(lot,hallContacts(lot,rangeAt?.(lot)))
      return cached.get(lot)
    }
    if(!key||!fitted.has(key))return
    if(cached.has(lot))return cached.get(lot)
    const {sx,sy,sz,fruit,stock}=shopProfiles[key]
    const [c,s]=facing(lot),axis=[c,-s]
    const floor=.30*sy,front=2.8+.49*sz
    const step=front+.382*sz,edge=.82*sx
    function box(x1,x2,z1,z2,h,min=0){
      const u=(x1+x2)/2,v=(z1+z2)/2
      return {x:lot.x+c*u+s*v,z:lot.z-s*u+c*v,axis,
        w:(x2-x1)/2,d:(z2-z1)/2,min,h}
    }
    const lower=[
      box(-3.84,3.84,-2.79,front,floor),
      box(-edge,edge,front,step,floor),
      box(-edge,edge,step,step+.382*sz,.15*sy),
      box(-3.8,3.8,-2.8,-2.55,3.66),
      box(-3.2,1.12,-2.8+.68*sz,-2.8+1.44*sz,2.52),
      box(-2.97,.47,2.8-1.91*sz,2.8-1.15*sz,1.35)
    ]
    if(stock)lower.push(box(1.28,2.98,-2.8,-2.8+.59*sz,2.52))
    if(!fruit&&!stock)for(const offset of [.98,2.768]){
      const z=-2.8+offset*sz
      lower.push(box(2.006-.66*sx,2.006+.66*sx,z-.365*sz,z+.365*sz,1.21))
    }
    for(const s of [-1,1]){
      const bay=s*2.36
      lower.push(box(s*3.66-.14,s*3.66+.14,-2.8,3.1,3.66),
        box(bay-1.29,bay+1.29,2.21,2.46,3.03),
        box(s*1.19-.16,s*1.19+.16,2.76,3.17,3.3),
        box(s*3.56-.16,s*3.56+.16,2.76,3.17,3.3))
    }
    const overhead=[
      box(-1.15,1.15,3.53,3.87,3.2,fruit?2.53:2.49),
      box(-3.83,3.83,-2.8,3.43,3.66,2.86)
    ]
    const parts={lower,overhead}
    cached.set(lot,parts)
    return parts
  }
}
