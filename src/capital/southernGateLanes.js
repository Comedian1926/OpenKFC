import {laneBlocks} from './laneBlocks.js'
import {rainbowSouthKit} from './rainbowSouthKits.js'
import {southernGateLanesLots as lots,southernGateLanesWalls as walls} from './southernGateLanesPlan.js'

export * from './southernGateLanesPlan.js'

export function southernGateLanes(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'南墙内巷·担行与街院',lots,walls,kit:rainbowSouthKit
  })
}
