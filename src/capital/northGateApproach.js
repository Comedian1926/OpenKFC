import {laneInstances} from './laneInstances.js'
import {supplyWardKit} from './supplyWardKits.js'
import {northGateApproachLots as lots,northGateApproachWalls as walls} from './northGateApproachPlan.js'

export * from './northGateApproachPlan.js'

export function northGateApproach(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'卫州门内·粮行与歇担里',lots,walls,kit:supplyWardKit
  })
}
