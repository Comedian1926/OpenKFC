import {MathUtils} from 'three'
import {boardLevel,puntSize,rainbowStops} from '../capital/rainbowFerry.js'
import {rainbow} from '../capital/bridgeMarket.js'

const {clamp,lerp,smoothstep}=MathUtils
const {abs,hypot,atan2,sin,cos}=Math
const {half,deck}=puntSize
const rail=-.60,seat=1.46,pace=1.22

// Arc length from the gunwale to the shelter. The queue hugs the bench.
// Alighting passengers file past it on the outside, after the player.
function landing(stop){
  const {dir,lane}=stop
  const lip=abs(stop.berth-stop.x)-half
  const points=[[lip,lane-dir*.22],[7.35,lane],[6.53,lane],[6.19,lane+.34],
    [6.19,5.66],[5.94,5.96],[5.15,5.96],[4.62,6.12],[4.3,6.58],[4.3,11.6]]
  let length=0
  const path=points.map(([u,v],i)=>{
    if(i)length+=hypot(u-points[i-1][0],v-points[i-1][1])
    return {u,v,s:length}
  })
  const row=i=>8.06+i*1.38
  const place=i=>length-11.6+row(i)
  function sample(s,index){
    const passing=index?row(index):0
    let i=1
    while(i<path.length-1&&s>path[i].s)i++
    const a=path[i-1],b=path[i],t=(s-a.s)/(b.s-a.s)
    let u=lerp(a.u,b.u,t)
    const v=lerp(a.v,b.v,t)
    if(passing)u+=.84*smoothstep(v,6.02,6.99)*(1-smoothstep(v,passing-.97,passing))
    return {x:stop.x+dir*u,z:stop.z+dir*v,y:u<5.49?0:boardLevel(lane,v),stop}
  }
  return {stop,place,sample,line:[]}
}

// Follow the actual service, including empty calls and unscheduled reversals.
// There is only one boarding place. Never call, hold or advance the ferry.
export function ferryQueue(service,position){
  const banks=rainbowStops.map(landing)
  const actors=[0,1,2].map(id=>({id,distance:0,speed:0,yaw:0}))
  let rider=actors[0],last=service.docked,exit=false
  rider.a=service.docked?.dir===-1?seat:-seat
  rider.yaw=rider.a<0?.96:Math.PI-.96
  let berth=rider.a
  for(const [i,bank] of banks.entries()){
    const p=actors[i+1]
    bank.line.push(p)
    p.s=bank.place(0)
    p.yaw=bank.stop.dir===1?1.27:-1.87
  }
  // At a fresh approach the first traveller is already on the last planks.
  // A close cut to the deck must instead find the centre aisle unobstructed.
  const start=banks.find(b=>b.stop===last)
  if(start&&hypot(position.x-last.berth,position.z-service.pose.z)>8){
    rider.s=1.64
    rider.yaw=last.dir>0?0:Math.PI
    start.line[0].s=start.place(1)
    start.line.unshift(rider)
    rider=null
  }
  function aboard(a){
    const {x,z,u,v}=service.pose
    const b=lerp(rail,-.22,smoothstep(abs(a),2.14,half))
    return {x:x+u*a-v*b,z:z+v*a+u*b,y:deck,stop:null}
  }
  function update(dt,position,roots,night){
    const dock=service.docked
    if(last!==dock){
      exit=!!(rider&&dock)
      if(!dock&&rider)berth=rider.a<0?-seat:seat
      last=dock
    }
    // Give the player first use of the narrow end, including a call
    // from the opposite bank followed immediately by boarding.
    const crossing=dock&&abs(position.z-service.pose.z)<1.15&&
      abs(position.x-service.pose.x)<half+1.6&&abs(position.y-deck)<1.9
    if(night&&dock&&rider)exit=true
    function blocked(q){
      const close=o=>abs(o.y-q.y)<1.9&&(o.x-q.x)**2+(o.z-q.z)**2<.72**2
      return close(position)||roots.some(o=>o.visible&&close(o.position))
    }
    function advance(p,key,target,sample,activity,yaw){
      const old=p[key],gap=target-old
      const step=clamp(gap,-pace*dt,pace*dt)
      const next=sample(old+step)
      const yielding=p===rider&&exit&&crossing
      const move=step&&!yielding&&(!dock&&p===rider||!blocked(next))
      const q=move||!step?next:sample(old)
      if(move){
        const before=sample(old)
        p[key]=old+step
        p.distance+=hypot(q.x-before.x,q.z-before.z)
        yaw=atan2(before.z-q.z,q.x-before.x)
      }
      p.speed+=clamp((move?pace:0)-p.speed,-dt*7,dt*6)
      const diff=yaw-p.yaw
      p.yaw+=clamp(atan2(sin(diff),cos(diff)),-dt*4,dt*4)
      Object.assign(p,q,{activity})
      return p[key]===target
    }
    const previousRider=rider
    for(const bank of banks){
      const {line,stop,place,sample}=bank
      const active=stop===dock
      const {dir}=stop
      const unloading=line.some(p=>p.leaving)
      for(let i=0;i<line.length;i++){
        const p=line[i]
        // An empty call can leave nobody aboard to hold the line for the
        // player walking off. Keep the front ticket at the shelter until
        // the player has passed the turn and the first waiting place.
        const off=dir*(position.z-stop.z)
        const clear=!crossing&&(off<0||off>8.8||abs(position.x-stop.x)>15)
        const board=active&&!i&&!rider&&!unloading&&!night&&(clear||p.s<place(0))
        const target=board?0:place(i)
        const outside=p.leaving?i:0
        const done=advance(p,'s',target,s=>sample(s,outside),
          board?'boarding':p.leaving?'alighting':'waiting',dir>0?1.27:-1.87)
        if(!done)continue
        p.leaving=false
        if(board){
          line.shift()
          rider=p
          p.a=-dir*half
          berth=-dir*seat
          exit=false
          break
        }
      }
    }
    if(rider&&previousRider){
      const p=rider
      const target=exit?-dock.dir*half:berth
      const heading=-atan2(service.pose.v,service.pose.u)
      const look=1-smoothstep(abs(service.pose.x-rainbow.x),3,24)
      const yaw=heading+(berth<0?.96:Math.PI-.96)+look*(berth<0?-.59:.59)
      const done=advance(p,'a',target,aboard,exit?'alighting':p.a===target?'sailing':'boarding',yaw)
      if(done&&exit){
        const bank=banks.find(b=>b.stop===dock)
        p.s=0
        p.leaving=true
        bank.line.push(p)
        rider=null
        exit=false
      }
    }
    return actors
  }
  return {update}
}
