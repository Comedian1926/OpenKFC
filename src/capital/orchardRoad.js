import {farmstead} from './fruitHamlet.js'
import {fruitHamletKit} from './fruitHamletKits.js'
import {westResidenceKit} from './westResidencesKits.js'
import {orchardRoadLots,orchardRoadWalls} from './orchardRoadPlan.js'

export * from './orchardRoadPlan.js'

export function orchardRoad(scene,art,low,solid,multiDraw=false){
  return farmstead(scene,art,low,solid,multiDraw,{
    id:'orchard-road',name:'东郊·南市果行道',lots:orchardRoadLots,walls:orchardRoadWalls,
    kit:(art,lot)=>lot.farm?fruitHamletKit(art,lot):westResidenceKit(art,lot)
  })
}
