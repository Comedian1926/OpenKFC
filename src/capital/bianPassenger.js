import {atX,transitPose} from './bianCourse.js'
import {eastLandingSites} from './eastLandingPlan.js'

const north=eastLandingSites[0]
const [x,z]=north.point(-2.5,4.26)
export const passengerStops=[
  {name:'州桥西埠',x:-45,z:-12.6,y:-.064,yaw:Math.PI},
  {name:'州桥东埠',x:30,z:-12.6,y:-.064,yaw:Math.PI},
  {name:'东埠北客街',x,z,y:.1,yaw:Math.PI-north.yaw}
]

// The two central wharves already have freight moored in front. Cast
// off beside them, with room for the sweep behind either end of the punt.
// At the east pier, project the boarding plank onto the channel axis.
const berths=[atX(-32.5),atX(16.5),atX(north.point(-2.5,14)[0])]
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const routes=new Map()

// Sample once in downstream order. Measure the offset path itself, since
// the outside of a bend is longer than the convoy's track. The long
// north-south reach at x=224 has no useful X-based progress coordinate.
function course(a,b){
  const key=a*berths.length+b
  if(routes.has(key))return routes.get(key)
  const start=berths[a],end=berths[b],count=Math.ceil((end-start)*2)
  const path=[]
  let distance=0
  for(let i=0;i<=count;i++){
    const s=start+(end-start)*i/count
    const {x,z,u,v}=transitPose(s)
    // Close toward the crown of the low bridge and keep clear of
    // the grain boat lying off the north bank just beyond it.
    let offset=3.45+.75*smooth((Math.abs(x-94)-19)/15)
    const leave=smooth((s-start)/5),approach=smooth((end-s)/(b===2?13:5))
    offset+=(10.8-offset)*(1-leave)+((b===2?6.8:10.8)-offset)*(1-approach)
    const px=x+v*offset,pz=z-u*offset
    const prev=path.at(-1)
    if(prev)distance+=Math.hypot(px-prev.x,pz-prev.z)
    // Look along a chord through each bend. At the wharf, scull
    // sideways with the bow angled gently into the stream.
    const left=transitPose(s-5),right=transitPose(s+5)
    const yaw=Math.atan2(right.z-left.z,right.x-left.x)+
      1.4*leave*(1-leave)-(b===2?.8:1.4)*approach*(1-approach)
    path.push({x:px,z:pz,u:Math.cos(yaw),v:Math.sin(yaw),distance})
  }
  const speed=distance<100?6.3:8.8
  const route={path,distance,speed,duration:distance/speed+3}
  routes.set(key,route)
  return route
}

function routeFor(from,to){
  const a=passengerStops.indexOf(from),b=passengerStops.indexOf(to)
  if(a<0||b<0||a===b)return
  return course(Math.min(a,b),Math.max(a,b))
}
export const voyageDistance=(from,to)=>routeFor(from,to)?.distance??0
export const voyageDuration=(from,to)=>routeFor(from,to)?.duration??0

function place(pose,path,distance,dir){
  let l=0,r=path.length-1
  while(r-l>1){
    const m=(l+r)>>1
    if(path[m].distance<=distance)l=m
    else r=m
  }
  const a=path[l],b=path[r],t=(distance-a.distance)/(b.distance-a.distance)
  const u=a.u+t*(b.u-a.u),v=a.v+t*(b.v-a.v),k=dir/Math.hypot(u,v)
  pose.x=a.x+t*(b.x-a.x)
  pose.z=a.z+t*(b.z-a.z)
  pose.u=k*u
  pose.v=k*v
}

export function passengerService(){
  const pose={x:0,y:-.5,z:0,u:1,v:0}
  let route,dir,elapsed
  // Integrate the linear three-second ramps analytically so braking
  // begins at the same place regardless of frame rate or pause length.
  function sail(t){
    const {path,duration,distance,speed}=route
    const left=duration-t
    const travelled=t<3?speed*t*t/6:left<3?distance-speed*left*left/6:speed*(t-1.5)
    elapsed=t
    boat.remaining=distance-travelled
    boat.throttle=Math.min(1,t/3,left/3)
    boat.stroke=t*3.2
    boat.arrived=left===0
    place(pose,path,dir>0?travelled:boat.remaining,dir)
  }
  const boat={
    pose,from:null,to:null,remaining:0,arrived:false,throttle:0,stroke:0,
    get occupied(){return !!route},
    start(from,to){
      if(route)return false
      route=routeFor(from,to)
      if(!route)return false
      boat.from=from
      boat.to=to
      dir=from.x<to.x?1:-1
      sail(0)
      return true
    },
    step(dt){
      if(route&&!boat.arrived&&dt>0)sail(Math.min(route.duration,elapsed+dt))
    },
    finish(){
      if(route)sail(route.duration)
    },
    release(){
      route=boat.from=boat.to=null
      boat.arrived=false
      boat.remaining=boat.throttle=boat.stroke=0
    }
  }
  return boat
}
