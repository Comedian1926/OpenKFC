import {laneBlocks} from './laneBlocks.js'
import {bambooWardKit} from './bambooWardKits.js'
import {westCrossWardLots as lots,westCrossWardWalls as walls} from './westCrossWardPlan.js'

export * from './westCrossWardPlan.js'

export function westCrossWard(scene,art,low,solid,multiDraw=false){
  return laneBlocks(scene,art,low,solid,multiDraw,{
    name:'西南横街·绣院与食巷',lots,walls,kit:bambooWardKit
  })
}
