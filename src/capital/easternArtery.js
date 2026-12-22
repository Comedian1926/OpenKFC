import {laneInstances} from './laneInstances.js'
import {easternArteryLots as lots,easternArteryWalls as walls} from './easternArteryPlan.js'

export * from './easternArteryPlan.js'

export function easternArtery(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'东城·曹门与宋门夹巷',lots,walls
  })
}
