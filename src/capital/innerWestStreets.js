import {laneBlocks} from './laneBlocks.js'
import {bambooWardKit} from './bambooWardKits.js'
import {innerWestStreetsLots as lots,innerWestStreetsWalls as walls} from './innerWestStreetsPlan.js'

export * from './innerWestStreetsPlan.js'

export function innerWestStreets(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'内城西街·金水河至汴河北岸',lots,walls,kit:bambooWardKit
  })
}
