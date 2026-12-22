import {westFlight} from './westResidencesPlan.js'
import {innerPatrol} from './patrolPlan.js'

// First lodge after the northeast turn, on the existing two-flight
// 10.42 m stair. Return via the same landing, leaving the wall pass free.
function eastPost(){
  const side=innerPatrol[1]
  const {k}=side.decks[0].piers.find(p=>p.kind==='post')
  const turn=6.92+Math.ceil(10.42/.41)*.286+.99
  const up=[[5.68,7.93],[turn,7.93],[turn,6.01],[5.68,6.01],[0,6.01],[0,2.35]]
  return [...up,[0,.46],[0,-1.28],[0,.46],...up.reverse(),[5.68,14.3]].map(([a,b],i,points)=>{
    const [u,v]=points[i+1]??[0,0],pause=i===7
    return [...side.point(k+a,b),...side.point(k+u,v),pause?-.14:i<3?.34:i>=12?-.32:.06,0,pause?1.2:0]
  })
}

export function watchVisits(courts,point){
  const walks=courts.map(({key,name,stops})=>{
    const points=[]
    for(const l of stops){
      if(Array.isArray(l)){
        points.push(l)
        continue
      }
      const {entry,exit,d,w}=l,at=(u,v)=>point(l,u,v)
      const front=at(entry,d/2+.96),mid=at(entry,0),branch=points.at(-1)
      const focus=i=>at((l.rooms[i][0]==='-'?1:-1)*(w/2-1.32),0)
      points.push(front,[...mid,...focus(0),-.19,0,.83])
      if(l.stair){
        const climb=westFlight(l).path.slice(0,-1).map(p=>at(...p))
        points.push(...climb,[...mid,...focus(1),-.21,0,1.1])
        if(l.use==='drums')points.push([...at(0,2),...at(0,14),-.24,0,1.26])
        points.push(...climb.reverse(),mid)
      }
      if(l.through)points.push(at(exit,-d/2-.96))
      else points.push(front,branch)
    }
    if(key==='change')points.push(...eastPost())
    const marks=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.04)
    const path=marks.map((p,i)=>{
      if(p.length>2)return p
      const [a,b]=marks[i+1]??marks[i-1]
      return [...p,a,b,.04]
    })
    return {id:'watch-stores/walk/'+key,name,district:'内城东垣·军料与更铺',path,budget:150}
  })
  // Keep the eye heading as well as the foot position across each join.
  for(const i of [0,1,2,3,5])walks[i].path[walks[i].path.length-1]=walks[i+1].path[0].slice()
  return walks
}
