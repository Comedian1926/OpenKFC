import {laneInstances} from './laneInstances.js'
import {northwesternLanesLots as lots,northwesternLanesWalls as walls} from './northwesternLanesPlan.js'

export * from './northwesternLanesPlan.js'

export function northwesternLanes(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'西北横街·车行与里巷',lots,walls
  })
}
