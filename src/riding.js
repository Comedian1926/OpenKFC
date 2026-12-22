import {MathUtils} from 'three'
const {smoothstep}=MathUtils
const gap=.76

// Shared ground path for the route probe, rendered horse and street bodies.
// Leave forwards. Ease the outward tangent in over the first two metres
// so the hindquarters clear the rider before the horse turns away.
function pathPoint(out,yaw,side,gap,d,leaving){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const along=leaving?d:-d
  const bend=leaving?Math.min(1,d/2):1
  const across=side*(gap+.19*(leaving?d*bend-bend*bend:d))
  out.x=c*across+s*along
  out.z=s*across-c*along
  out.heading=yaw+side*Math.atan(.19*(leaving?bend:-Math.min(1,d)))
  return out
}
export function horseTransfer(ride,out){
  return pathPoint(out,ride.yaw,ride.side,ride.gap,ride.offset,ride.mode==='leaving')
}

// Distances are measured from the rider's feet, in the camera's ground plane.
export function createRiding(state,height,velocity){
  const {p}=state
  let occupied
  function route(leaving){
    let best=null
    const point={}
    // Prefer the horse's left flank. On departure side describes the
    // landing spot, while on arrival it describes the horse's position.
    for(const side of leaving?[-1,1]:[1,-1]){
      const yaw=state.ride?.heading??state.yaw
      const x=Math.cos(yaw)*side,z=Math.sin(yaw)*side
      const landing=height(p.x+x*gap,p.z+z*gap,p.y,.48,2.65)
      if(Math.abs(landing-p.y)>.15||occupied?.(p.x+x*gap,p.z+z*gap,landing,.32))continue
      let length=-1
      for(let i=0;i<=24;i++){
        const d=i*.25
        pathPoint(point,yaw,leaving?-side:side,leaving?0:gap,d,leaving)
        const hx=p.x+point.x,hz=p.z+point.z
        const y=height(hx,hz,p.y,.42,2.45)
        const fx=Math.sin(point.heading),fz=-Math.cos(point.heading)
        if(occupied?.(hx,hz,y,.39)||occupied?.(hx+fx*.45,hz+fz*.45,y,.39)||
           occupied?.(hx-fx*.38,hz-fz*.38,y,.39))break
        if(Math.abs(y-p.y)>1.2||y>p.y+.46)break
        if(leaving&&height(hx+fx*.45,hz+fz*.45,y,.36,2.45)>y+.46)break
        length=d
      }
      if(!best||length>best.length)best={side,length,yaw}
    }
    return best
  }
  function toggle(){
    const ride=state.ride
    if(state.flight||state.air)return '请先落地'
    if(ride&&ride.mode!=='riding'){
      if(ride.mode==='calling'){state.ride=null;return '已取消召马'}
      return
    }
    if(!ride&&height(p.x,p.z,p.y,.44,2.65)>p.y+.46)return '请到开阔处召马'
    const path=route(!!ride)
    if(!path||path.length<(ride?.75:0)){
      return ride?'请到开阔处下马':'请到开阔处召马'
    }
    velocity.setScalar(0)
    state.thirdPerson=true
    state.zoom=1
    state.departure=null
    if(ride)path.side*=-1
    state.ride={...path,gap:ride?0:gap,mode:ride?'dismounting':'calling',time:0,
      seat:ride?1:0,offset:ride?0:path.length,speed:0}
    return ride?'下马':'召马　·　自动上马'
  }
  const point={}
  function depart(r,dt){
    // Keep the original dismount anchor as the player walks away. Reserve
    // braking distance ahead, including the chest, beyond the initial route.
    r.time+=dt
    if(!r.stopped){
      const end=Math.min(24,r.offset+2.25)
      let limit=r.offset
      for(let d=r.offset+.25;d<=end+.001;d+=.25){
        horseTransferAt(r,d)
        const x=point.x,z=point.z,y=height(x,z,r.y,.42,2.45)
        const fx=.48*Math.sin(point.heading),fz=-.48*Math.cos(point.heading)
        if(Math.abs(y-r.y)>.46||Math.abs(height(x+fx,z+fz,y,.36,2.45)-y)>.46||
           occupied?.(x,z,y,.39)||occupied?.(x+fx,z+fz,y,.39))break
        limit=d
      }
      const remaining=limit-r.offset
      const speed=Math.min(4.6,r.speed+dt*6,Math.sqrt(12*remaining))
      r.offset+=Math.min(remaining,speed*dt)
      r.speed=speed
      r.stopped=!remaining
      horseTransferAt(r,r.offset)
      Object.assign(r,point)
      r.y=height(r.x,r.z,r.y,.42,2.45)
    }
    if(r.offscreen&&r.time>.6){
      r.hidden+=dt
      if(r.hidden>.5)state.departure=null
    }else r.hidden=0
  }
  function horseTransferAt(r,d){
    pathPoint(point,r.yaw,r.side,r.gap,d,true)
    point.x+=r.originX
    point.z+=r.originZ
  }
  function advance(dt){
    if(state.departure)depart(state.departure,dt)
    const r=state.ride
    if(!r||r.mode==='riding')return false
    r.time+=dt
    if(r.mode==='calling'){
      const t=Math.min(1,r.time/(.26+r.length/8))
      const prev=r.offset
      r.offset=r.length*(1-t)**1.5
      r.speed=(prev-r.offset)*Math.hypot(1,.19)/dt
      if(t>=1)Object.assign(r,{mode:'mounting',time:0,speed:0})
    }else{
      const t=Math.min(1,r.time/1.04)
      // Descending starts slowly, then makes time for a knee catch.
      r.seat=r.mode==='mounting'?t:1-(.51*t+.49*smoothstep(t,0,1))
      // Transfer weight across the gap while the horse stays planted.
      const next=gap*(1-.33*smoothstep(r.seat,.1,.48)-.67*smoothstep(r.seat,.43,.79))
      const distance=(r.gap-next)*r.side
      p.x+=Math.cos(r.yaw)*distance
      p.z+=Math.sin(r.yaw)*distance
      r.gap=next
      if(t>=1){
        if(r.seat)Object.assign(r,{mode:'riding',time:0})
        else{
          Object.assign(r,{mode:'leaving',time:0,originX:p.x,originZ:p.z,y:p.y,hidden:0})
          horseTransferAt(r,0)
          state.departure=Object.assign(r,point)
          state.ride=null
        }
      }
    }
    return true
  }
  return {toggle,advance,setOccupancy:query=>{occupied=query}}
}
