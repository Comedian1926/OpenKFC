import {laneInstances} from './laneInstances.js'
import {eastWardLinkLots as lots,eastWardLinkWalls as walls} from './eastWardLinkPlan.js'

export * from './eastWardLinkPlan.js'

export function eastWardLink(scene,art,low,solid,multiDraw=false){
  return laneInstances(scene,art,low,solid,multiDraw,{
    name:'东城·三街里巷',lots,walls
  })
}
