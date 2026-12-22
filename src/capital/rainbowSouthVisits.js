import {facing} from './bearing.js'
import {stair,roomX} from './bridgeBackstreetVisits.js'
import {waterGateStair} from './waterGateWardPlan.js'

export function rainbowSouthPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// The eastern low warehouses have a short stair. The high galleries
// switch sides on the second landing. Walk the same flights back down.
function inside(l){
  const at=(u,v)=>rainbowSouthPoint(l,u,v),centre=at(0,0),out=[],back=[]
  for(let i=0;i<l.levels;i++){
    if(i){
      const {x,z,turn=z}=l.freight?waterGateStair(l):stair(l,i)
      const climb=[at(0,turn),at(x,turn),at(x,-turn),at(0,-turn)]
      out.push(...climb)
      back.unshift(...climb.reverse(),centre)
    }
    const target=l.freight?1.32-l.w/2:roomX(l,i)
    const height={bed:.6,seats:.41,bench:.42,tea:.87,tub:.68,keys:1.42,hearth:1.17,
      yoke:1.66,scale:1.5,net:1.14,coats:1.32,flags:1.52,lantern:1.15,wheel:1.1}
    const h=height[l.rooms[i][0]]??.89
    out.push([...centre,...at(target,0),Math.atan2(h-1.67,-target),0,1.15])
  }
  return [...out,...back]
}

export function tour(key,name,stops){
  // A side exit may coincide with the last doorstep. Keep one street
  // sample in that case, so the walk still leaves the final room.
  const points=stops.filter(([x,z,...look],i)=>look.length||!i||x!==stops[i-1][0]||z!==stops[i-1][1])
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(x-a,z-b)/20)
    path.push(p.length>2?p:[x,z,a,b,.055])
    if(points[i+1])for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.05])
  }
  // Long approaches include the tree-lined towpath and the whole river road.
  const budget=({transit:210,stores:150,west:240,south:210})[key]
  return {id:'rainbow-south/walk/'+key,district:'虹桥南街',name,path,budget}
}

// Visit each range from its own lane. All double doorways are crossed
// even when the procession uses a different hall to reach the next court.
export function circuit(key,name,lanes,rows,exit){
  const points=[]
  for(const [i,row] of rows.entries()){
    const gate=row.find(l=>l.through)
    for(const l of row){
      if(l===gate)continue
      const start=[l.x,lanes[i]]
      points.push(start,...inside(l))
      if(l.through)points.push([l.x,lanes[i+1]],[l.x,l.z])
      points.push(start)
    }
    if(gate)points.push([gate.x,lanes[i]],...inside(gate),[gate.x,lanes[i+1]])
  }
  points.push([exit,lanes.at(-1)],[exit,lanes[0]])
  return tour(key,name,points)
}
