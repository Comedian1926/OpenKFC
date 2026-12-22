import {laneBlocks} from './laneBlocks.js'
import {registryWardKit} from './registryWardKits.js'
import {fanGardenLanesLots as lots,fanGardenLanesWalls as walls} from './fanGardenLanesPlan.js'

export * from './fanGardenLanesPlan.js'

export function fanGardenLanes(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'扇园北巷·绢行与开卷阁',lots,walls,kit:registryWardKit
  })
}
