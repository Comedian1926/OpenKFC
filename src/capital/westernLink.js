import {laneInstances} from './laneInstances.js'
import {westernLinkLots as lots,westernLinkWalls as walls} from './westernLinkPlan.js'

export * from './westernLinkPlan.js'

export function westernLink(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'西桥北街·转运行与背巷绣户',lots,walls
  })
}
