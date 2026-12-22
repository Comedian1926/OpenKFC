import {shopRangeAt} from './shopRangesPlan.js'
import {courtAisle} from './shopWorkyards.js'
import {forms} from './compounds.js'
import {rearDoor} from './yardPassage.js'
import {facing} from './bearing.js'

// Local points are in metres along the frontage and inward from the old
// wall. The extra side entrance rejoins the main aisle behind the counter.
export function shopRangePath(lot,entry=0){
  const p=shopRangeAt(lot)
  if(!p||p.doors[entry]===undefined)return
  const door=p.doors[entry]
  const path=[[0,-4],[0,-.77],[door,-.76],[door,.44]]
  const aisle=p.pattern==='lane'?.62:door
  if(door!==p.door){
    path.push([door,p.end+.54],[rearDoor*p.w/10,p.end+.54],[0,p.end+.54])
  }else if(p.loft){
    if(p.pattern==='lane')path.push([.44,1.42])
    path.push([0,2.43],[3.65,2.43],[3.65,3.92],[0,3.92],[0,-.83])
  }else if(p.through){
    const a=3.59
    path.push([aisle,1.29],[aisle,a],[rearDoor*p.w/10,a])
    for(const [x,t] of courtAisle(lot,forms,lot.service?.sign??1))path.push([x,p.d+t])
  }else{
    path.push([aisle,1.29],[aisle,p.end+.48],[0,p.back-.99])
    const a=p.pattern==='screen'?3.69:p.pattern==='booth'?p.end+.48:p.end+.73
    path.push([0,a],[-p.w*.255,a])
  }
  return path
}

// Optional round trip for createWalk. Do not append to the public tour list.
export function shopRangeWalk(lot,entry=0){
  const path=shopRangePath(lot,entry)
  if(!path)return
  const [c,s]=facing(lot),d=forms[lot.type][1]
  const points=path.concat(path.slice(0,-1).reverse()).map(([x,a])=>{
    const v=d/2-a
    return [lot.x+c*x+s*v,lot.z-s*x+c*v]
  })
  return points.map(([x,z],i)=>{
    const [u,v]=points[i+1]??[x+s,z+c]
    return [x,z,u,v,.08]
  })
}
