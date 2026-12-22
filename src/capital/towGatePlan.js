import {riverPosts} from './riverPosts.js'
import {portals} from './survey.js'

// Distances run from each office towards and through the wall. The bank
// normal still points into the river, including at the two oblique gates.
export const towEdge=2.24
export const towGates=riverPosts.map(post=>{
  const {gate,name,hall,u,v}=post
  const sign=Math.sign(post.start)
  const point=(a,b)=>post.point(sign*a,b)
  const project=({x,z})=>sign*((x-post.x)*u+(z-post.z)*v)
  const mid=project(gate),farOutside=!gate.ring&&!post.outer
  // Match traceBanks' 25 m exclusion. On the north bank at the west
  // wall the next stretch starts only after clearing Wansheng Gate too.
  let end=mid+17.5 // dry levee outside the circuit, beyond the last bent
  if(!farOutside){
    end=mid
    for(const p of portals){
      const a=project(p),b=(p.z-post.z)*u-(p.x-post.x)*v+4.6
      if(Math.abs(b)>=25||Math.abs(a-mid)>50)continue
      end=Math.max(end,a+Math.sqrt(625-b*b))
    }
  }

  // The upper capstan ends at 4.455 and the wall toe starts at 5.99.
  // The eastern stair turns across the apron, so keep its paving flush.
  const first=4.55,entry=(first+Math.abs(post.start))/2
  const exit=mid+(name==='西水门'&&hall?14:12),last=exit+1.05
  const lane=1.02
  const path=[[sign*post.stop,-4.6],[entry,-4.6],[entry,lane],[mid,lane],[exit,lane],[exit,-4.6],[end,-4.6]]
  // Where the lowered leaf intersects the outer rope. Split the rail here
  // so the night closure still spans the entire channel and both paths.
  let grate
  if(name==='东水门'){
    const [x,z]=point(0,towEdge),c=Math.cos(gate.yaw),s=Math.sin(gate.yaw)
    grate=(-3.54-(x-gate.x)*s-(z-gate.z)*c)/(sign*(u*s+v*c))
  }
  return {post,sign,point,first,entry,mid,exit,last,end,grate,farOutside,path,
    title:name+(u>0?'·北岸':'·南岸')+'牵挽栈道'}
})

export function towGateWalk(lot=towGates[0],reverse=false){
  const {point,mid,entry,exit}=lot
  const route=reverse?lot.path.slice().reverse():lot.path
  return route.map(([a,b],i)=>{
    const next=route[i+1]
    if(!next)return [...point(a,b),...point(mid,5),.16,0,.9]
    if(a===mid)return [...point(a,b),...point(reverse?entry:exit,5),.05,0,.65]
    if(i===2)return [...point(a,b),...point(mid,towEdge),-.11,0,.55]
    return [...point(a,b),...point(...next),.08]
  })
}
