import {facing} from './bearing.js'
import {stair,roomX} from './bridgeBackstreetVisits.js'
import {inkStair} from './inkGardenPlan.js'
import {waterGateStair} from './waterGateWardPlan.js'

export function caiQuartersPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

const heights={bed:.58,bench:.45,hearth:1.14,scale:1.63,tubs:.56,flags:1.72,coats:1.52,
  sprouts:1.33,roots:.76,gourd:1.06,leaf:1.08,drying:1.61,trunk:.66,weights:1.04}

export function flight(l,i){
  const at=(u,v)=>caiQuartersPoint(l,u,v)
  const {x,z,turn=z}=l.link?{x:inkStair.x,z:inkStair.landing}:l.freight?waterGateStair(l):stair(l,i)
  return [at(0,turn),at(x,turn),at(x,-turn),at(0,-turn)]
}

export function visit(l){
  const at=(u,v)=>caiQuartersPoint(l,u,v),centre=[l.x,l.z],path=[],descent=[]
  for(let i=0;i<l.levels;i++){
    if(i){
      const climb=flight(l,i)
      path.push(...climb)
      descent.unshift(...climb.reverse(),centre)
    }
    const u=l.freight?1.32-l.w/2:roomX(l,i),h=heights[l.rooms[i][0]]??.91
    path.push([...centre,...at(u,0),Math.atan2(h-1.67,-u),0,1.25])
  }
  return [...path,...descent]
}

export function tour(key,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(x-a,z-b)/18)
    path.push(p.length>2?p:[x,z,a,b,.045])
    if(points[i+1])for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.045])
  }
  return {id:'cai-quarters/walk/'+key,district:'蔡河水市',name,path,budget:240}
}
