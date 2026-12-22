import {riderOffset} from '../simulation/rider.js'

const visitorPath={seconds:.8,width:1.05,height:1.8}

// A visitor borrows time from their normal lane clock to look at a stall.
// Repay it gradually, so nobody jumps ahead on leaving or bunches up each lap.
export function marketVisitor(id){
  return {id,delay:0,stop:0,turn:0,speed:1,pace:1,side:0,step:0,avoid:0,until:0,
    nextLook:0,last:null,activity:'walk'}
}

function chooseStop(id,point,pitches,wet,outside){
  // Compare the appeal of the stalls on this side with walking on.
  const {x,z,yaw}=point,c=Math.cos(yaw),s=Math.sin(yaw)
  let best=.44+wet*.68,turn=0
  for(const [px,pz,,trade] of pitches){
    const dx=px-x,dz=pz-z
    const ahead=c*dx-s*dz,across=s*dx+c*dz
    if(across*outside<.85||across*outside>3.6||ahead<.25||ahead>1.15)continue
    const interest=((id*7+trade*5)%11)/10
    const score=.36+.6*interest-.18*Math.abs(ahead-.75)
    if(score>best){
      best=score
      turn=-Math.atan2(across,ahead)
    }
  }
  return turn
}

export function stepVisitor(v,t,point,pitches,quiet,wet,player,ride,route,floor=0){
  // The outward normal reverses on north-south loops, even on rotated lots.
  const outside=route?.[0]==='z'?-1:1
  const dt=v.last===null?0:t-v.last
  if(dt<0||dt>.5){
    Object.assign(v,marketVisitor(v.id),{last:t})
    return
  }
  v.last=t
  const side=riderOffset(ride,point.x-player.x,player.y-floor,point.z-player.z,visitorPath)
  if(side!==null){
    // Stay on the chosen side and inside the swept strip checked by wardRoutes.
    const lateral=side*Math.sin(point.yaw+ride.heading)*outside
    if(v.step===0)v.side=outside*(lateral>.22 ? .1 : -Math.min(.68,route?.[4]??.68))
    v.until=t+.35
  }
  const yielding=t<v.until
  const open=!quiet&&wet<.7
  if(!open||v.delay>=3)v.stop=0
  if(open&&pitches?.length&&!point.turning&&!yielding&&t>=v.nextLook&&v.delay===0){
    v.nextLook=t+.2
    // A short shop loop may have just one walker. Vary their interest over
    // time so the same person doesn't always stop (or always walk past).
    const mood=Math.floor((t+v.id%17)/29)
    const turn=chooseStop(v.id+mood,point,pitches,wet,outside)
    if(turn){
      v.turn=turn
      v.stop=1.55+.28*(v.id%4)
      v.nextLook=t+19
    }
  }
  // An interruption preserves the unfinished visit. Closing time cancels it.
  if(!yielding)v.stop=Math.max(0,v.stop-dt)
  v.activity=yielding?'yield':v.stop>0?'browse':'walk'
  v.step=Math.max(0,Math.min(1,v.step+dt*(yielding?2.6:-2)))
  v.avoid=v.step*v.step*(3-2*v.step)
  const target=v.stop>0?0:1
  v.speed+=Math.max(-dt*3,Math.min(dt*3,target-v.speed))
  const previous=v.delay
  v.delay=Math.max(0,v.delay+dt*(v.speed<1?1-v.speed:-.14))
  if(dt>0)v.pace=1-(v.delay-previous)/dt
}
