import {laneInstances} from './laneInstances.js'
import {supplyWardKit} from './supplyWardKits.js'
import {northAvenueLots as lots,northAvenueWalls as walls} from './northAvenuePlan.js'

export * from './northAvenuePlan.js'

export function northAvenue(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'封丘大街·行旅客舍与里巷',lots,walls,kit:supplyWardKit
  })
}
