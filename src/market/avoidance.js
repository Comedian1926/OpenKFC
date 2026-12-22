import {nearbyPairs} from '../simulation/spatial.js'

// Predict in the lane frame, before the sidestep. Using the displaced
// position as the next target would make two approaching walkers weave.
export function traffic(near,now=0,onPassing){
  const insert=nearbyPairs(3,pass)
  for(const a of near){
    const p=a.reaction?.center??a.reaction?.origin??a.root.position
    const yaw=a.laneYaw,side=a.routeNow&&!a.reaction?a.lateral:0
    const speed=a.routeNow&&!a.reaction&&!a.clock.paused&&!a.stopped?
      a.routeNow[6]*(a.visit?.speed??1):0
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const x=p.x-s*side,z=p.z-c*side
    insert({actor:a,x,z,c,s,vx:c*speed,vz:-s*speed,speed,now,onPassing})
  }
}

function pass(a,b){
  if(a.actor.clock===b.actor.clock||Math.abs(a.actor.root.position.y-b.actor.root.position.y)>.55)return
  // The helper is already stepping back from the person just assisted.
  // Diverting that family around their helper would cross the opposite lane.
  if(a.actor.task?.kind==='help'&&a.actor.task.victim?.clock===b.actor.clock||
     b.actor.task?.kind==='help'&&b.actor.task.victim?.clock===a.actor.clock)return
  const dx=b.x-a.x,dz=b.z-a.z,vx=a.vx-b.vx,vz=a.vz-b.vz
  const d2=dx*dx+dz*dz
  const t=(dx*vx+dz*vz)/Math.max(.001,vx*vx+vz*vz)
  if(t<0||t>1.25)return
  const gap=Math.hypot(dx-vx*t,dz-vz*t)
  const dot=a.c*b.c+a.s*b.s
  if(gap>.74){
    // Reuse the approaching pair before they pass, only when neither
    // pedestrian needs to give way. Social gestures never change traffic.
    if(a.onPassing&&a.speed&&b.speed&&dot<-.8&&t>.72&&gap<2.2)a.onPassing(a.actor,b.actor,a.now)
    return
  }
  // Opposing walkers both move inwards on their own loop. At crossings
  // only the later arrival gives way, with a stable tie-break per pair.
  if(a.speed&&b.speed&&dot<-.72){
    // Parallel centre lines may be offset. Reserve half of their signed
    // overlap for each pedestrian and hold the gap until shoulders pass.
    const normal=a.actor.routeNow[0]==='x'?-1:1
    const offset=((dx-vx*t)*a.s+(dz-vz*t)*a.c)*normal
    const space=.4+offset*.5
    yieldLane(a,space)
    yieldLane(b,space)
    a.actor.clock.keepSide=b.actor.clock.keepSide=a.now+.42
    return
  }
  const aAhead=dx*a.c-dz*a.s,bAhead=-dx*b.c+dz*b.s
  if(a.speed&&b.speed&&dot<.78){
    const diff=aAhead/a.speed-bAhead/b.speed
    const later=Math.abs(diff)<.12?a.actor.offset>b.actor.offset:diff>0
    yieldLane(later?a:b,.24,.18)
    return
  }
  const rear=!b.speed||a.speed&&aAhead>0?a:b
  if(rear.speed)yieldLane(rear,.64,Math.min(.93,Math.max(.16,(Math.sqrt(d2)-.62)*.92)))
}

function yieldLane({actor},space,pace=1){
  const clock=actor.clock
  clock.space=Math.max(clock.space,space)
  clock.limit=Math.min(clock.limit,pace)
}
