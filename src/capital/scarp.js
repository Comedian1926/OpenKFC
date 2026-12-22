import {barbicans} from './barbicanPlan.js'
import {embankments,moatRuns,inMoat} from './moatPlan.js'
import {walls,contains,distance,nearWater} from './survey.js'
import {lineIndex} from './lineIndex.js'
import {nearbyRoads} from './course.js'
import {rng} from '../craft.js'
import {addressKey} from './trades.js'

const adjacent=lineIndex(embankments,([a,b])=>[...a,...b])
export function onEmbankment(x,z){
  return adjacent(x,z).some(loop=>contains(loop,x,z))
}

// The landward track stays between the wall buttresses and existing rural
// lots. Leave the sluices open and bend out to the gate approach roads.
export const watchLanes=[]
const turns=new Map(),q=10.1
const outer=walls.filter(w=>!w.ring)
const mitre=(a,b)=>q*(a.u*b.v-a.v*b.u)/(1+a.u*b.u+a.v*b.v)
for(const w of outer){
  const {x,z,u,v,edge,len,portals}=w
  const point=(k,r=q)=>[x+k*u+r*v,z+k*v-r*u]
  let prev=point(-mitre(outer[(edge+3)%4],w))
  const line=(p,width=3.8)=>{
    if(prev)watchLanes.push([...prev,...p,width])
    prev=p
  }
  for(const {k,name,water,w:width} of portals){
    if(water){
      line(point(k-width/2-5))
      prev=point(k+width/2+5)
      continue
    }
    const gate=barbicans.find(b=>b.name===name)
    if(!gate)continue
    const {radius:r,reach}=gate
    const approach=sign=>[point(k+sign*(r+17)),point(k+sign*(r+6),reach+(name==='南薰门'?-1.4:1)),point(k+sign*(r+4),reach+5.8)]
    const left=approach(-1),right=approach(1).reverse()
    // The South Gate is on a narrow artificial spit. Its abutments
    // touch the moat, so end each towpath at the side of the foregate.
    if(name==='南薰门'){
      line(left[0]);line(left[1])
      prev=right[1];line(right[2])
    }else{
      const path=[...left,...right]
      for(const p of path)line(p)
      turns.set(name,path)
    }
  }
  line(point(len+mitre(w,outer[(edge+1)%4])))
}

export function watchTour(name){
  const {radius,point}=barbicans.find(g=>g.name===name)
  const path=[point(-radius-93,-q),point(-radius-51,-q),...turns.get(name),
    point(radius+53,-q),point(radius+102,-q)]
  // Give the walking controller a target within its 15-second leg
  // timeout even for the coarse mobile simulation step.
  return path.flatMap(([x,z],i)=>{
    const [a,b]=i===2||i===7?point(0,-16):i===4?point(0,-3):i===5?point(0,-46):path[i+1]??point(0,-16)
    const row=[x,z,a,b,i===4?.21:i===5?-.062:.095,0,[4,5,9].includes(i)?.95:0]
    const [u,v]=path[i-1]??path[0]
    return Math.hypot(x-u,z-v)>31?[[(x+u)/2,(z+v)/2,x,z,.08],row]:[row]
  })
}

export const tracks=lineIndex(watchLanes)
export const nearLane=(x,z)=>tracks(x,z).some(l=>distance(x,z,l)<l[4]/2+1.4)
const seeds=new Map()
for(const {loop:[a,b],length,edge} of moatRuns){
  const {u,v,portals}=outer[edge]
  const n=Math.floor(length/9.7)
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t
    const random=rng(addressKey(px,pz))
    if(random()<.33+.21*Math.sin(px*.074+pz*.067))continue
    const k=random()*4.7-2.35,r=3.1+random()*7.4
    const x=px+u*k-v*r,z=pz+v*k+u*r
    const i=Math.floor(x/144),jz=Math.floor(z/144)
    if(Math.abs(x-i*144-72)>68||Math.abs(z-jz*144-72)>68)continue
    if(portals.some(p=>Math.hypot(p.x-x,p.z-z)<(p.water?28:39)))continue
    if(nearLane(x,z)||inMoat(x,z,2.9)||nearWater(x,z)||nearbyRoads(x,z).some(l=>distance(x,z,l)<l[4]/2+4))continue
    const id=i*256+jz
    if(!seeds.has(id))seeds.set(id,[])
    seeds.get(id).push({x,z})
  }
}

// Append after ordinary parcels have consumed their random stream. The
// distant canopy baker and local collision grid see exactly the same trees.
export function scarpTrees(i,j,lots){
  const result=lots.filter(o=>o.type>=0||!(inMoat(o.x,o.z,1.55)||nearLane(o.x,o.z)))
  for(const {x,z} of seeds.get(i*256+j)??[]){
    if(result.some(o=>Math.abs(o.x-x)<o.w+6&&Math.abs(o.z-z)<o.d+6))continue
    result.push({x,z,w:.28,d:.28,h:4,min:0,type:-1,side:0,pad:1.7,group:'scarp'})
  }
  return result
}
