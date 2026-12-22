import {smoothstep} from 'three/tsl'
import {teaCourt,marketZ} from '../capital/stoneMarketPlan.js'

// World-space fades keep the light on the surfaces when the camera turns.
export function courtPlan(p){
  const end=p.x.sub(teaCourt.west).min(p.x.negate().add(teaCourt.east))
  return smoothstep(0,1.8,end).mul(smoothstep(9,10.5,p.z.sub(marketZ).abs()).oneMinus())
}
export function courtWeight(p){
  return courtPlan(p).mul(smoothstep(5,8,p.y).oneMinus())
}
