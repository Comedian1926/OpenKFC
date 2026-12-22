import {waters} from './survey.js'

// Start at the two distinct mitres below the east bridge. In both frames
// +Z points into the channel, so +X runs upstream on the freight side.
const river=waters.find(w=>w.name==='汴河')
const bend=river.path.findIndex(([x,z])=>x===343&&z===199)
function site(key,name,side,station,pads){
  const [a,b]=river.sections[bend][side],[c,d]=river.sections[bend+1][side]
  const len=Math.hypot(c-a,d-b),sign=side?-1:1
  const x=a+station*(c-a)/len,z=b+station*(d-b)/len
  const u=sign*(c-a)/len,v=sign*(d-b)/len
  const point=(s,t)=>[x+u*s-v*t,z+v*s+u*t]
  const id='east-landing/'+key,axis=[u,v],yaw=Math.atan2(-v,u)
  const parts=pads.map(([part,s,t,w,depth,h])=>{
    const [x,z]=point(s,t)
    return {id:id+'/'+part,x,z,axis,yaw,w,d:depth,h,s,t}
  })
  return {id,key,name,x,z,axis,yaw,point,parts}
}

const north=site('passenger','东埠北客街·候渡席',0,18,[
  ['seat',0,1,9.6,3,.1],['boarding',-2.5,3.8,3,2.6,.1]
])
const south=site('freight','东埠南货街·挑杆栈',1,25.5,[
  ['quay',0,1.05,18,3.2,.12],['ramp',0,3.95,2.8,2.6,-.14],
  ['stage',0,6.45,8.4,2.4,-.4],['steps',-13,1.92,3.4,3.2]
])
export const eastLandingSites=[north,south]
// Atlas rectangles use full dimensions and the same axes as the solids.
export const eastLandingPads=eastLandingSites.flatMap(o=>o.parts)

const n=north.point,s=south.point
const guest=[[355,181.3],[361,185],n(-2.5,-2)]
const freight=[[338,217.2],s(19,-2.85),s(10.5,-2.66),s(7,-1.25),s(0,-1.25)]
function lane(id,width,points){
  return points.slice(1).map((p,i)=>({id:id+'/'+i,line:[...points[i],...p,width]}))
}
// Dry approaches only. The atlas draws the two piers over the river.
export const eastLandingLanes=[
  ...lane(north.id+'/approach',2.1,[...guest,n(-2.5,-.5)]),
  ...lane(south.id+'/approach',1.44,[...freight,s(-13,-1.25)]),
  ...lane(south.id+'/apron',1.44,[s(0,-1.25),s(0,-.55)]),
  ...lane(south.id+'/return',1.44,[s(-13,-1.25),s(-13,-.25)])
]

export const eastLandingPaths=eastLandingLanes.map(o=>o.line)

export function eastLandingWalk(){
  return [
    ...guest.map(p=>[...p,...n(-2.5,3),.08]),
    [...n(-2.5,1.54),...n(2,.55),.16,0,.8],
    [...n(1.83,1.47),...s(0,2),.08,0,1],
    [...n(-2.5,1.54),...n(-2.5,5),.26],
    [...n(-2.5,4.26),...s(-3,2),.04,0,1.4],
    [...n(-2.5,1.54),355,181,.06],
    ...guest.slice().reverse().map(p=>[...p,344,181,.06]),
    [344,180.73,344,165,.06],[344,165,316,164.32,.09],
    [316,164.32,316,199,.1],[316,197,...s(0,1),.12,0,.8],
    [316,217.2,338,217.2,.08],
    ...freight.map(p=>[...p,...s(-3,1),.06]),
    [...s(0,1.6),...s(-3,4),.36],[...s(0,4),...s(0,7),.44],
    [...s(0,6.48),...s(-3,6),.13,0,.85],
    [...s(1.93,6.48),...n(1,1),.04,0,1.1],
    [...s(0,6.48),...s(0,0),.09],[...s(0,1),354,246,.03],
    [...s(0,-1.25),...s(-13,0),.1],[...s(-13,-1.25),...s(-13,3),.32],
    [...s(-13,2.71),...s(-3,5),.02,0,1.2],
    [...s(-13,-1.25),...s(0,1),.04,0,.8]
  ]
}
