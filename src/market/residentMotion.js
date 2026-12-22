import {deliveryPoint} from './innDelivery.js'
import * as T from 'three'
import {socialMotion} from './social.js'
import {stepVisitor} from './npcLife.js'
import {ground} from '../travel.js'
import {datum} from '../capital/relief.js'

const {PI,sin,cos}=Math
export const street=(x,z)=>ground(x,z)+datum(x,z)

export function lanePoint([axis,a,b,c,r,,,frame],fraction){
  const sign=fraction<.5?1:-1
  const d=(fraction%.5)*2*(b-a+PI*r)
  const angle=Math.max(0,d-(b-a))/r
  const along=(sign>0?a:b)+sign*(Math.min(b-a,d)+r*sin(angle))
  const across=c+sign*r*cos(angle)
  const yaw=angle+(sign>0?0:PI)
  const point=axis==='x'?{x:along,z:across,yaw}:{x:across,z:along,yaw:-PI/2-yaw}
  if(angle>0)point.turning=true
  if(!frame)return point
  if(frame.project)return frame.project(along,across,point.yaw)
  const [u,v]=frame.axis,x=point.x-frame.x,z=point.z-frame.z
  return {x:frame.x+x*u-z*v,z:frame.z+x*v+z*u,yaw:point.yaw-frame.bearing,turning:point.turning}
}

export function routeTarget(actor,job,t,frame){
  const {position,range,closed,wet,events,floor,displays}=frame
  const {route,phase}=job
  const {root,visit}=actor
  if(job.delivery)return deliveryPoint(job.delivery,t,position)
  let point=job.point
  if(route){
    const perimeter=2*(route[2]-route[1]+PI*route[4])
    const delay=visit?.delay??0
    point=lanePoint(route,(phase+(t-delay)*route[6]/perimeter)%1)
    if(visit&&Math.abs(position.x-point.x)<range+5&&Math.abs(position.z-point.z)<range+5){
      const stalls=job===actor?actor.pitches??displays:job.pitches
      stepVisitor(visit,t,point,stalls,
        closed||root.userData.routine==='收工赶路',wet,position,events.rider,route,floor)
      if(visit.delay!==delay)point=lanePoint(route,(phase+(t-visit.delay)*route[6]/perimeter)%1)
    }
  }
  return point
}

export function moveResident(actor,job,motion,frame){
  const {now,dt,position}=frame
  const {point:{x,z,yaw},y,t,d2,continuous}=motion
  const {root,visit,offset}=actor
  const {route}=job
  // Yield on the inside of each lane without drifting into a counter.
  const yieldToPlayer=route&&Math.abs(position.y-y)<1.8?
    1-T.MathUtils.smoothstep(d2,.15,2.5):0
  const space=actor.clock.clear||actor.stopped?0:actor.clock.space
  let lateral=route?(route[0]==='x'?-1:1)*Math.min(route[4],Math.max(space,.53*yieldToPlayer)):0
  if(visit)lateral=T.MathUtils.lerp(lateral,visit.side,visit.avoid)
  if(job.delivery)lateral=0
  if(actor.clock.paused&&continuous)lateral=actor.lateral
  // Keep the actual sidestep across a paused lane clock. Even if the
  // player left during the fall, walk back onto the lane at foot speed.
  if(route&&continuous&&lateral!==actor.lateral){
    const outward=Math.abs(lateral)>Math.abs(actor.lateral)
    // The early horse dodge already has its own easing curve.
    const limit=dt*(visit?.avoid?2.8:outward?1.55:1.05)
    const target=visit?.avoid?lateral:T.MathUtils.damp(actor.lateral,lateral,14,dt)
    lateral=actor.lateral+T.MathUtils.clamp(target-actor.lateral,-limit,limit)
  }
  actor.lateral=lateral
  const oldX=root.position.x,oldZ=root.position.z
  const returnFrom=actor.rejoin?.moving?root.position.clone():null
  root.position.set(x+sin(yaw)*lateral,y,z+cos(yaw)*lateral)
  root.rotation.y=yaw+(route||job.work||job.tasting||actor.pose?0:.105*sin(.71*t+offset))
  if(visit){
    root.rotation.y+=visit.turn*(1-visit.speed)*(1-visit.avoid)
    root.userData.activity=visit.activity
  }
  if(job.delivery)root.userData.activity=motion.point.activity
  if(actor.task||actor.twist||actor.shiftX||actor.shiftZ){
    socialMotion(actor,now,dt)
  }else actor.stepping=0
  if(returnFrom){
    // Rejoin the moving lane or walk back to a stall. Limit the lateral
    // correction separately so an advancing lane cannot cause a side snap.
    const dx=root.position.x-returnFrom.x,dz=root.position.z-returnFrom.z
    const along=dx*cos(yaw)-dz*sin(yaw),across=dx*sin(yaw)+dz*cos(yaw)
    const rate=route?route[6]+1.05:1.05
    const fraction=Math.min(1,dt*rate/Math.max(.00001,Math.abs(along)),
      dt*1.05/Math.max(.00001,Math.abs(across)))
    root.position.lerpVectors(returnFrom,root.position,fraction)
    actor.rejoin.moving=fraction<1
  }
  root.position.y=job.point?.floorY??street(root.position.x,root.position.z)
  motion.space=space
  motion.velocity=continuous&&dt>0?Math.hypot(root.position.x-oldX,root.position.z-oldZ)/dt:0
}
