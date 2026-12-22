import {waterGateStair} from './waterGateWardPlan.js'
import {facing} from './bearing.js'

export function dyePoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// Room centres are reached on foot. The target is in the left work bay,
// clear of the return path and of the opening in the second floor.
export function visitDyeRoom(l){
  const at=(u,v)=>dyePoint(l,u,v)
  function look(i){
    const kind=l.rooms[i][0],x=1.32-l.w/2,z=kind==='book'?.39:kind==='vat'?.79:0
    const h={bed:.55,book:.78,dry:1.37,vat:.91,press:1.19,rack:1.28,
      print:.86,roller:1.1,stretch:1.39,scale:1.64,pot:1.13,tags:1.33}[kind]??.93
    return [l.x,l.z,...at(x,z),Math.atan2(h-1.67,Math.hypot(x,z)),0,1.45]
  }
  const path=[look(0)]
  if(l.levels>1){
    const {x,z}=waterGateStair(l)
    const climb=[at(0,z),at(x,z),at(x,-z),at(0,-z)]
    path.push(...climb,look(1),[l.x,l.z,...at(0,14),-.14,0,1.1],...climb.reverse(),at(0,0))
  }
  return path
}

export function dyeWalk(id,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(a-p[0],b-p[1])/23)
    if(!n&&p.length===2)continue
    path.push(p.length>2?p:[...p,a,b,.035,0,0])
    if(i===points.length-1)break
    for(let j=1;j<n;j++)path.push([p[0]+(a-p[0])*j/n,p[1]+(b-p[1])*j/n,a,b,.04])
  }
  return {id:'dye-street/walk/'+id,name,district:'西南染街',path}
}
