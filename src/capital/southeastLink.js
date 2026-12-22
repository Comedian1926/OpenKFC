import {laneInstances} from './laneInstances.js'
import {southeastLinkLots as lots,southeastLinkWalls as walls} from './southeastLinkPlan.js'

export * from './southeastLinkPlan.js'

export function southeastLink(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'东南横街·转运巷与铺后人家',lots,walls
  })
}
