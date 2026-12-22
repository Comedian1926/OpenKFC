import {farmstead} from './fruitHamlet.js'
import {westResidenceKit} from './westResidencesKits.js'
import {bambooWardKit} from './bambooWardKits.js'
import {northeastCrossLots as lots,northeastCrossWalls as walls} from './northeastCrossPlan.js'

export * from './northeastCrossPlan.js'

export function northeastCross(scene,art,low,solid,multiDraw=false){
  const block=farmstead(scene,art,low,solid,multiDraw,{
    id:'northeast-cross',name:'东北横街·转粮巷与夹院',lots,walls,
    kit:(art,lot)=>lot.prototype.startsWith('bamboo-ward/')?bambooWardKit(art,lot):westResidenceKit(art,lot)
  })
  // The shared kit publishes one id per visible span. Expose one row per
  // address or fence run, with the nearest visible span defining its tier.
  const {root,batches}=block
  const rows=[...lots,...walls.map(([x,z,a,b],i)=>({id:walls[i].id,x:(x+a)/2,z:(z+b)/2}))]
    .map(({id,x,z})=>({
      id,x,z,
      get tier(){
        if(!root.visible)return 3
        let level=3
        for(const {tier,ids} of batches)if(ids.includes(id)){
          if(tier==='detail')return 0
          level=Math.min(level,tier==='body'?1:2)
        }
        return level
      }
    }))
  return {...block,rows}
}
