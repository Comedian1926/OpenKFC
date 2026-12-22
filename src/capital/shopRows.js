import {shopRowSites} from './shopRowSites.js'
import {shopRangeAt} from './shopRangesPlan.js'
import {shopCourtAt} from './shopCourts.js'
import {openGallery} from './tradeGallery.js'
import {yardShop,marketShop} from './yardPassage.js'
import {span} from './compounds.js'

// The old sales ledge is at depth zero. Parts use the same inward metres
// as hallContacts. These are additions to a standard hall, never substitutes
// for its original shell, counters, merchandise, stair flights or rear door.
const cheeks=[-1,1].map(s=>({x:s*1.16,front:1.15,back:.26}))
const turn={x:-1.34,front:-1.62,back:-2.24}
const panels=[...cheeks,turn]
const passage={
  name:'折扇风廊',doors:[0],posts:[],fittings:panels.map(p=>({...p,kind:'screen'})),
  parts:panels.map(({x,front,back})=>[x-.095,x+.095,-front-.09,-back+.09,2.12,0])
}
// Close the side opposite the kerb seller with a projecting service window.
// The mirror is a mounting choice and counts as the same structural family.
function windowBay(sign){
  const l=1.21,r=3.12
  const range=(a,b)=>sign>0?[a,b]:[-b,-a]
  const ends=[l*sign,r*sign]
  return {
    name:'曲尺交货窗',doors:[0],posts:[],fittings:[{kind:'cupboard',ends}],
    parts:[
      [...range(l-.08,r+.08),-1,-.17,1.07,0],
      [...range(l-.08,r+.08),-1.15,-.76,2.64,2.18],
      ...ends.map(x=>[x-.083,x+.083,-.94,-.18,2.53,0])
    ]
  }
}
export const shopRowPlans={passage,left:windowBay(-1),right:windowBay(1)}
const columns=new Map()
for(const [x,z,type,side,trade,stand,through,gallery,key] of shopRowSites){
  if(!columns.has(x))columns.set(x,[])
  columns.get(x).push({z,type,side,trade,stand,through,gallery,plan:shopRowPlans[key]})
}

export function shopRowAt(lot){
  if(!lot.trade||lot.group!=='street'||!lot.roof||lot.roof.tier||lot.guard||lot.house||lot.stand?.detached)return
  const x=Math.round(lot.x*100),column=columns.get(x)
  if(!column)return
  for(const p of column){
    if(p.z===Math.round(lot.z*100)&&lot.side===p.side&&lot.type===p.type&&lot.trade===p.trade&&
      (lot.stand?.sign??0)===p.stand&&Math.floor(lot.x/span)===Math.floor(x/(span*100))&&
      Math.floor(lot.z/span)===Math.floor(p.z/(span*100))&&!!yardShop(lot)===p.through&&
      openGallery(lot)===p.gallery&&!marketShop(lot)&&!shopRangeAt(lot)&&!shopCourtAt(lot))return p.plan
  }
}
