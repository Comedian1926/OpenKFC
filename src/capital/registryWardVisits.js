import {registryCourts,registryLinks,registryPoint,registryStair,registryStation} from './registryWardPlan.js'

export const registryWardWalks=[]
function tour(id,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.035])
    if(i===points.length-1)break
    const n=Math.ceil(Math.hypot(a-x,b-z)/18)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.02])
  }
  registryWardWalks.push({id:'walk/'+id,name,district:'内城西北',path,budget:300})
}
// Continue from an old street when its lane meets the first or last
// threshold. The six lateral approaches join the spine between two doors.
const links=new Map(registryLinks.map(([name,,points])=>[points[0].join(),{name,points}]))
function approach(p){
  const line=links.get(p.join())
  if(!line)return [p]
  links.delete(p.join())
  return line.points
}
for(const court of registryCourts){
  const {id,name,lots,bypasses,start,end}=court
  const path=approach(start).slice().reverse()
  for(const l of lots){
    const at=(u,v)=>registryPoint(l,u,v)
    const turn=start[0]===end[0]?[start[0],l.u]:[l.u,start[1]]
    if(!l.through)path.push(turn)
    const {x,landing}=registryStair(l)
    const flight=[at(0,landing),at(x,landing),at(x,-landing),at(0,-landing)]
    for(let i=0;i<l.levels;i++){
      if(i)path.push(...flight)
      const {x:u,z,height}=registryStation(l,i)
      path.push([l.x,l.z,...at(u,z),Math.atan2(height-1.67,Math.hypot(u,z)),0,1.35])
    }
    if(l.levels===3)path.push([l.x,l.z,...at(0,18),-.09,0,1.7])
    for(let i=1;i<l.levels;i++)path.push(...flight.slice().reverse(),at(0,0))
    if(!l.through)path.push(turn)
  }
  path.push(...approach(end))
  tour(id,name,path)
  if(bypasses.length){
    // Walk back on the service side, skirting the occupied front halls.
    const route=[end]
    for(const l of lots.slice().reverse())if(l.through){
      const cut=bypasses.find(p=>p.l===l)
      if(cut)route.push(...cut.loop.slice().reverse())
      else route.push([l.x,l.z])
    }
    route.push(start)
    tour(id+'/back',name+'·后巷回程',route)
  }
}
for(const {name,points} of links.values()){
  const [x,z]=points[0]
  const {start,end}=registryCourts.find(({start:[a,b],end:[c,d]})=>x>=a&&x<=c&&z>=b&&z<=d)
  const exit=Math.hypot(x-start[0],z-start[1])>Math.hypot(x-end[0],z-end[1])?start:end
  tour('registry/link/'+name,name+'入穿堂巷',[...points.slice().reverse(),exit])
}
