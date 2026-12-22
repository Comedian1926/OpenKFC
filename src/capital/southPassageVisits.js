import {facing} from './bearing.js'

export function southPassagePoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
export function southStair(l){
  return {x:l.hand*(l.w/2-1.32),half:2.4,width:1.76,steps:16,landing:l.d/4+1.2}
}

// Keep the work on the solid side of the stairwell. Sight lines are in
// room coordinates so an east-facing gate can also close a north lane.
export function station(l,i){
  const kind=l.rooms[i][0],x=(1.32-l.w/2)*l.hand
  const z=['book','slips','seals'].includes(kind)?.39:kind==='fruit'?.5:kind==='bowls'?.5:kind==='sacks'?.49:0
  const h={tags:1.4,scale:1.64,rice:1.2,pot:1.22,bench:.41,bed:.55,drum:1.48,
    bin:1.15,lamps:1.34,coats:1.2,wheel:1.11,flags:1.4,belts:1.3,shoes:.83,
    chest:.75,cloth:.68,clock:1.01,sacks:.63,fan:1.2,straw:.55,pegs:1.1,
    basket:.61,jars:.94,fruit:.96,shade:1.49,roll:1.29,case:1.26}[kind]??.84
  return {kind,x,z,h}
}

export function visit(l){
  const at=(u,v)=>southPassagePoint(l,u,v),path=[]
  const {x,landing:z}=southStair(l)
  const flight=[at(0,z),at(x,z),at(x,-z),at(0,-z)]
  for(let i=0;i<l.levels;i++){
    if(i)path.push(...flight)
    const {x:u,z:v,h}=station(l,i)
    path.push([l.x,l.z,...at(u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.35])
  }
  if(l.levels===3)path.push([l.x,l.z,...at(0,20),-.09,0,1.7])
  for(let i=1;i<l.levels;i++)path.push(...flight.slice().reverse(),at(0,0))
  return path
}

export function tour(key,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    if(x===a&&z===b&&p.length===2)continue
    path.push(p.length>2?p:[x,z,a,b,.03])
    if(i===points.length-1)break
    const n=Math.ceil(Math.hypot(x-a,z-b)/18)
    for(let j=1;j<n;j++)path.push([x+(a-x)*j/n,z+(b-z)*j/n,a,b,.025])
  }
  return {id:'south-passage/walk/'+key,name,district:'朱雀门里外',path,budget:300}
}
