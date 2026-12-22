// The crowd moves first. Read the last completed animal scan on the next
// street tick, without retaining the streamed animal. Match the current resident too.
const sightings=new WeakMap()

export function noticeAnimal(root,a,now,d){
  const previous=sightings.get(root)
  if(previous?.at===now&&previous.d<=d)return
  sightings.set(root,{at:now,d,x:a.x,z:a.z,id:a.id,type:a.type,citizen:root.userData.citizen})
}

export function passAnimal(actor,now,quiet){
  const {root,clock,routeNow:route}=actor
  const q=sightings.get(root)
  if(!q||q.citizen!==root.userData.citizen||now<q.at||now-q.at>.25||
     !route||actor.task||actor.reaction||actor.danger||actor.stopped||actor.duty||
     actor.rejoin||actor.pushSteps||actor.turning||actor.visit?.avoid||clock.paused||
     actor.visit&&actor.visit.activity!=='walk'){
    actor.animalLook=null
    return
  }
  const dx=q.x-root.position.x,dz=q.z-root.position.z
  const s=Math.sin(actor.laneYaw),c=Math.cos(actor.laneYaw)
  const ahead=dx*c-dz*s
  if(ahead<-.25||dx*dx+dz*dz>7)return
  // Measure from the lane centre, so the sidestep itself never reverses
  // the choice of side. Use the same surveyed inside strip as foot traffic.
  const across=(dx*s+dz*c+actor.lateral)*(route[0]==='x'?-1:1)
  if(ahead<1.6&&Math.abs(across)<.68){
    clock.limit=Math.min(clock.limit,across>.12?.66:.82)
    if(across<=.12){
      clock.space=Math.max(clock.space,.64)
      clock.keepSide=Math.max(clock.keepSide,now+.36)
    }
  }
  if(quiet||actor.distance>12){
    actor.animalLook=null
    return
  }
  const look=actor.animalLook
  if(look&&look.id===q.id&&look.type===q.type&&now<look.end){
    look.x=q.x
    look.z=q.z
  }else if(ahead>.42&&now>=(actor.nextAnimalLook??0)){
    const child=root.userData.kind==='child'
    actor.animalLook={x:q.x,z:q.z,id:q.id,type:q.type,start:now,end:now+(child?1.65:1.1)}
    actor.nextAnimalLook=now+(child?4:7)
  }
}
