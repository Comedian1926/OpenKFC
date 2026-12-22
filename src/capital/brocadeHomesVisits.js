import {facing} from './bearing.js'
import {registryPoint as at,registryStair,registryStation} from './registryWardPlan.js'

export function doors(l){
  const list=[[0,l.d/2,0,l.pitch-.4]]
  if(l.through)list.push(l.corner?[l.hand*l.w/2,0,l.hand,2.46]:[0,-l.d/2,2,l.pitch-.4])
  return list
}

function enter(l){
  const {x,landing:z}=registryStair(l)
  const flight=[[0,z],[x,z],[x,-z],[0,-z]].map(([u,v])=>at(l,u,v))
  const path=[]
  for(let i=0;i<l.levels;i++){
    if(i)path.push(...flight)
    const {x:u,z:v,height}=registryStation(l,i)
    path.push([l.x,l.z,...at(l,u,v),Math.atan2(height-1.67,Math.hypot(u,v)),0,1.35])
  }
  flight.reverse()
  for(let i=1;i<l.levels;i++)path.push(...flight,[l.x,l.z])
  return path
}

// The returning party uses the side door in reverse, without repeating
// the upstairs visit. Only the stretches outside the thresholds get paving.
export function visit(id,name,steps,paths,width,loop,approach=[]){
  const route=[...approach],back=[...approach]
  let cursor,levels=0
  function join(p){
    if(cursor&&Math.hypot(p[0]-cursor[0],p[1]-cursor[1])>.05){
      const line=[...cursor,...p,width]
      line.id=id+'/path/'+line.slice(0,4).join('/')
      // A branch may bring the visitor back along a stretch just paved.
      if(!paths.some(([x,z,a,b])=>x===p[0]&&z===p[1]&&a===cursor[0]&&b===cursor[1]))paths.push(line)
    }
    route.push(p)
    cursor=p
  }
  for(const l of steps){
    if(Array.isArray(l)){
      join(l)
      back.push(l)
      continue
    }
    const [front,rear]=doors(l).map(([u,v,turn])=>{
      const [c,s]=facing({side:0},turn)
      return at(l,u+s*.27,v+c*.27)
    })
    const from=cursor
    join(front)
    route.push(...enter(l))
    levels+=l.levels
    if(rear){
      route.push(rear)
      back.push(front,[l.x,l.z],rear)
      cursor=rear
    }else{
      route.push(front,from)
      cursor=from
    }
  }
  if(!loop)route.push(...back.slice(0,-1).reverse())
  const path=[]
  let metres=0
  for(const [i,p] of route.entries()){
    const [x,z]=p,[a,b]=route[i+1]??route[i-1],len=Math.hypot(a-x,b-z)
    if(!len&&p.length===2)continue
    path.push(p.length>2?p:[x,z,a,b,.045])
    if(i===route.length-1)break
    metres+=len
    const n=Math.ceil(len/17)
    for(let k=1;k<n;k++)path.push([x+(a-x)*k/n,z+(b-z)*k/n,a,b,.04])
  }
  return {id:id+'/walk',name,district:'西城锦巷',path,budget:Math.ceil(metres/2+levels*4+22)}
}
