import {courts,supplyPoint} from './supplyWardPlan.js'
import {westFlight} from './westResidencesPlan.js'

// Separate walks at the three river bends and two overland approaches.
// A stop at the sill frames the next bay. Climb and descend the same stair
// without moving the eye to a different floor by script.
function visit({key,name,route}){
  const points=[]
  let branch
  for(const stop of route){
    if(stop==='return'){
      points.push(...branch)
      continue
    }
    if(Array.isArray(stop)){
      points.push(stop)
      continue
    }
    const l=stop,{entry,exit,d,stair,w}=l,at=(u,v)=>supplyPoint(l,u,v)
    const front=at(entry,d/2+.96),mid=at(entry,0),prev=points.at(-1)
    const focus=floor=>at((l.rooms[floor][0]==='-'?1:-1)*(w/2-1.32),0)
    points.push(front,[...mid,...focus(0),-.25,0,.83])
    if(stair){
      const climb=westFlight(l).path.map(p=>at(...p)).slice(0,-1)
      points.push(...climb,[...mid,...focus(1),-.21,0,.9])
      if(l.use==='watch')points.push([...at(entry,2),...at(entry,17),-.19,0,1.3])
      points.push(...climb.reverse(),mid)
    }
    if(l.through){
      const rear=at(exit,-d/2-.96)
      points.push(rear)
      branch=[rear,mid,front]
    }else points.push(front,prev)
  }
  const stops=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.04)
  const path=stops.map((p,i)=>{
    if(p.length>2)return p
    const [a,b]=stops[i+1]??stops[i-1]
    return [...p,a,b,.04]
  })
  return {id:'supply-ward/walk/'+key,name,district:'五丈河库街与军需坊',path,budget:180}
}
export const supplyWardWalks=courts.map(visit)
