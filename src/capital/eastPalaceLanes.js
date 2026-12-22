import {laneBlocks} from './laneBlocks.js'
import {registryWardKit} from './registryWardKits.js'
import {eastPalaceLanesLots as lots,eastPalaceLanesWalls as walls} from './eastPalaceLanesPlan.js'

export * from './eastPalaceLanesPlan.js'

export function eastPalaceLanes(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'宫东官街·司辰阁与纸行里',lots,walls,kit:registryWardKit
  })
}
