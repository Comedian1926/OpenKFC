import {rainbowSouthPoint,circuit,tour} from './rainbowSouthVisits.js'
import {waters} from './survey.js'

export {rainbowSouthPoint as towExchangePoint}
export function walk(key,name,points){
  const {path}=tour(key,name,points)
  return guide(key,name,path)
}

function guide(key,name,path){
  const length=path.reduce((s,[x,z],i)=>i?s+Math.hypot(x-path[i-1][0],z-path[i-1][1]):0,0)
  return {id:'tow-exchange/walk/'+key,district:'南堤后巷',name,path,budget:Math.ceil(length/3+path.length+30)}
}

// The stair axes are shared by the physical flights and the visitor.
// At the two lower wells ascend the west side and leave by the east.
// The upper well runs across the centre of the hall, with a clear gallery
// along each long wall. Keep the view stop inside the outer rail.
export const flights=[
  {x:7,z:0,dx:0,dz:-1},{x:-7,z:0,dx:0,dz:-1},{x:0,z:0,dx:1,dz:0}
]
export function courtWalk(key,name,lanes,rows,exit){
  const l=rows[0][0]
  if(l.use!=='cross')return guide(key,name,circuit(key,name,lanes,rows,exit).path)
  const at=(x,z)=>rainbowSouthPoint(l,x,z)
  const [up,down,high]=flights.map(({x,z,dx,dz})=>[-1,1].map(s=>at(x+s*dx*4.2,z+s*dz*4.2)))
  const river=waters.find(w=>w.name==='汴河').path
  const i=river.findIndex(([x])=>x>l.x)
  const [a,b]=river[i-1],[c,d]=river[i],target=b+(d-b)*(l.x-a)/(c-a)
  const pitch=Math.atan2(-l.deck[2]-2.3,l.z-4.5-target)
  const points=[[l.x,lanes[0]],[...at(0,0),...at(-3.6,0),-.21,0,1.25],
    at(0,4.2),...up,at(-4.2,-4.2),[...at(-4.2,-2),...at(-4.2,4),-.13,0,1.2],
    ...high,at(4.2,4.2),[...at(0,4.5),l.x,target,pitch,0,2.35],
    at(4.2,4.2),...high.reverse(),at(-4.2,-4.2),...down.reverse(),at(0,4.2),[l.x,lanes[1]]]
  for(const room of rows[1]??[]){
    const step=[room.x,lanes[1]]
    points.push(step,[room.x,room.z,...rainbowSouthPoint(room,1.65-room.w/2,0),-.22,0,1.1],step)
  }
  points.push([exit,lanes[1]],[exit,lanes[0]])
  return walk(key,name,points)
}
