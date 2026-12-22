import {facing} from './bearing.js'

export function fuelPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function fuelStair(l){
  return {x:l.stair*(l.w/2-1.33),half:2.4,width:1.76,steps:16,landing:l.d/4+1.2}
}

export function fuelStation(l,i){
  const kind=l.rooms[i][0],x=(1.32-l.w/2)*l.stair
  const height={bed:.55,bench:.41,jars:.85,scale:1.63,book:.78,slips:.81,sacks:.81,
    wood:1.04,coal:.78,yoke:1.46,mill:.91,oven:1.12,steam:1.35,weights:.93,
    bin:.95,cakes:.82,straw:.72,pot:1.08,coats:1.35,stove:1.02,rice:1.1}
  return {x,z:kind==='yoke'?.48:kind==='sacks'?.49:kind==='book'||kind==='slips'?.39:0,height:height[kind]??.9}
}

// Both inspections use the same spot on the floor. The long return is
// deliberate. The controller has to step off the flight at street level.
export function fuelVisit(l){
  const at=(u,v)=>fuelPoint(l,u,v)
  function study(i){
    const {x,z,height}=fuelStation(l,i)
    return [l.x,l.z,...at(x,z),Math.atan2(height-1.67,Math.hypot(x,z)),0,1.55]
  }
  if(l.levels===1)return [study(0)]
  const {x,landing:b}=fuelStair(l)
  const flight=[at(0,b),at(x,b),at(x,-b),at(0,-b)]
  return [study(0),...flight,study(1),[l.x,l.z,...at(0,10),-.08,0,1.1],...flight.reverse(),at(0,0)]
}

export function fuelTour(key,name,route){
  const path=[]
  for(const [i,p] of route.entries()){
    const [x,z]=p,[a,b]=route[i+1]??route[i-1],n=Math.ceil(Math.hypot(a-x,b-z)/19)
    if(!n&&p.length===2)continue
    path.push(p.length===2?[x,z,a,b,.045]:p)
    if(i+1<route.length)for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.045])
  }
  return {id:'fuel/walk/'+key,name,district:'京城柴米巷',path}
}
