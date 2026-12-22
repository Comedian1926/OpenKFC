import {waters} from './plan.js'
import {rainbow} from './bridgeMarket.js'

// Follow the routed channel beyond the straight reach. Average a short
// length fore and aft to turn at a bend before the stern leaves the reach.
const axis=waters.find(w=>w.name==='汴河').path.filter(([x])=>Math.abs(x-rainbow.x)<400)
function centre(x){
  let i=1
  while(i<axis.length-1&&axis[i][0]<x)i++
  const [a,b]=axis[i-1],[c,d]=axis[i]
  return b+(x-a)*(d-b)/(c-a)
}
export function scullCourse(dx){
  const x=rainbow.x+dx,back=centre(x-9),front=centre(x+9)
  return {x,z:(back+2*centre(x)+front)/4-1.23,yaw:-Math.atan2(front-back,18)}
}

// Foot of the bank from the same bank polygon that cuts the ground plane.
const sections=waters.find(w=>w.name==='汴河').sections
export function bankEdge(u,side){
  const x=rainbow.x+u,k=side>0?1:0
  for(let i=1;i<sections.length;i++){
    const [a,b]=sections[i-1][k],[c,d]=sections[i][k]
    if(a<=x&&x<c)return b+(x-a)*(d-b)/(c-a)-rainbow.z
  }
}
