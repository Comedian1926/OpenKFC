import {laneInstances} from './laneInstances.js'
import {bambooWardKit} from './bambooWardKits.js'
import {southCommonsLots as lots,southCommonsWalls as walls} from './southCommonsPlan.js'

export * from './southCommonsPlan.js'

export function southCommons(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'城南·横街住坊与共灶院',lots,walls,kit:bambooWardKit
  })
}
