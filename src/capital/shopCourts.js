import {shopRanges} from './shopRangesPlan.js'
import {shopCourtSites} from './shopCourtsSites.js'
import {openGallery} from './tradeGallery.js'
import {marketShop,yardShop} from './yardPassage.js'
import {span} from './compounds.js'

// One kit per used (shell, trade). Share the source plan's authored parts,
// without inheriting its address or adding anything to the 19 tour stops.
const columns=new Map()
export const shopCourtPlans=[]
function indexSites(){
  const models=new Map(shopRanges.map(p=>[[p.type,p.pattern,+p.through].join('/'),p]))
  const variants=new Map()
  for(const [x,z,side,stand,trade,key] of shopCourtSites){
    const variant=key+'/'+trade
    let plan=variants.get(variant)
    if(!plan){
      const {id,i,j,x:u,z:v,...shape}=models.get(key)
      plan={...shape,trade}
      variants.set(variant,plan)
      shopCourtPlans.push(plan)
    }
    if(!columns.has(x))columns.set(x,[])
    columns.get(x).push({z,side,stand,plan})
  }
}
indexSites()

export function shopCourtAt(lot){
  if(!lot.trade||lot.group!=='street'||!lot.roof||lot.roof.tier||lot.house||lot.guard||lot.stand?.detached)return
  const x=Math.round(lot.x*100),column=columns.get(x)
  if(!column)return
  for(const {z,side,stand,plan} of column){
    if(z===Math.round(lot.z*100)&&side===lot.side&&stand===(lot.stand?.sign??0)&&
      plan.type===lot.type&&plan.trade===lot.trade&&!marketShop(lot)&&
      Math.floor(x/(span*100))===Math.floor(lot.x/span)&&Math.floor(z/(span*100))===Math.floor(lot.z/span)&&
      plan.through===!!yardShop(lot)&&plan.loft===openGallery(lot))return plan
  }
}
