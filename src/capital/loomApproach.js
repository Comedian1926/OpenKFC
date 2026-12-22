import {laneBlocks} from './laneBlocks.js'
import {dyeStreetKit} from './dyeStreetKits.js'
import {loomApproachLots as lots,loomApproachWalls as walls} from './loomApproachPlan.js'

export * from './loomApproachPlan.js'

export function loomApproach(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'织坊夹街·绫铺与赁院',lots,walls,kit:dyeStreetKit
  })
}
