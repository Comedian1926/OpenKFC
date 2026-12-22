import {Vector3} from 'three'
import {datum} from '../capital/relief.js'
import {horseTransfer} from '../riding.js'
import {residentImpact} from './contact.js'

// Ecctrl supplies the desired velocity. Resolve it against the live street
// in a small horizontal world: vertical movement is owned by travel's
// bridge, roof, jump and swimming code. Local coordinates keep millimetre
// contacts even in the outer wards several kilometres from the origin.
export function streetBodies(R,travel){
  const world=new R.World({x:0,y:0,z:0})
  world.numSolverIterations=6
  const nearby=new Map()
  const horseStart=new Vector3(),horseEnd=new Vector3(),horseLast=new Vector3()
  const pose={}
  const v=new Vector3(),zero=new Vector3(),next=new Vector3()
  let population=[]
  let hero,mounted,down,planted,transfer,frame=0
  // The summon button runs between frames. Use the last committed positions,
  // including the actual resting chest of a fallen resident.
  travel.setOccupancy((x,z,y,r)=>{
    const level=y+datum(x,z)
    for(const a of population){
      if(!a.root.visible)continue
      const q=contactPoint(a)
      if(Math.abs(q.y-level)>.85)continue
      const radius=a.reaction?.center ? .34 : a.root.userData.kind==='child'?.215:.28
      if((q.x-x)**2+(q.z-z)**2<(r+radius+.025)**2)return true
      if(a.reaction?.parts?.some(({point,radius})=>(point.x-x)**2+(point.z-z)**2<(r+radius)**2))return true
    }
    return false
  })
  function body(fixed,radius,mass,halfHeight){
    const desc=fixed?R.RigidBodyDesc.kinematicPositionBased():R.RigidBodyDesc.dynamic()
    const rigid=world.createRigidBody(desc.lockRotations().enabledTranslations(true,false,true)
      .setCanSleep(false).setCcdEnabled(!fixed))
    const shape=R.ColliderDesc.capsule(halfHeight,radius).setMass(mass).setFriction(0).setRestitution(0)
    world.createCollider(shape,rigid)
    return rigid
  }
  function limbs(rigid,fall){
    const center=fall.center
    for(const [i,{point,radius}] of fall.parts.entries()){
      const shape=i+1<rigid.numColliders()?rigid.collider(i+1):
        world.createCollider(R.ColliderDesc.ball(radius).setFriction(0),rigid)
      shape.setTranslationWrtParent(v.set(point.x-center.x,0,point.z-center.z))
    }
  }
  function rider(ride,dx,dz,fall,start){
    const movingHorse=ride&&ride.mode!=='riding'
    const d=travel.state.departure
    const loose=d&&Math.hypot(d.x-start.x,d.z-start.z)<8&&Math.abs(d.y-start.y)<.75
    if(transfer&&(!movingHorse&&!loose||transfer.userData!==(ride||d))){
      world.removeRigidBody(transfer)
      transfer=null
    }
    if(movingHorse||loose){
      // Reserve both flanks while the feet leave/meet the ground. The
      // horse is a separate moving obstacle until the rider takes control.
      if(movingHorse)horseTransfer(ride,pose)
      const x=loose?d.x-start.x:dx+pose.x,z=loose?d.z-start.z:dz+pose.z
      horseEnd.set(x,0,z)
      if(!transfer){
        horseLast.set(start.x+x,0,start.z+z)
        transfer=body(true,.36,450,.48)
        transfer.userData=ride||d
        for(let i=0;i<2;i++)world.createCollider(R.ColliderDesc.capsule(.48,.36),transfer)
      }
      alignHorse(transfer,loose?d.heading:pose.heading)
      horseStart.set(horseLast.x-start.x,0,horseLast.z-start.z)
      transfer.setTranslation(horseStart,true)
      horseLast.set(start.x+x,0,start.z+z)
      ride=null
    }
    if(!hero||mounted!==!!ride||down!==!!fall){
      if(hero)world.removeRigidBody(hero)
      mounted=!!ride
      down=!!fall
      planted=down
      hero=body(down,down?.32:mounted?.36:.29,mounted?180:78,.55)
      if(mounted)for(let i=0;i<2;i++){
        world.createCollider(R.ColliderDesc.capsule(.48,.36).setMass(135).setFriction(0),hero)
      }
    }
    // A stationary player plants their feet. Walkers yield to them instead
    // of driving an idle controller down the street with their lane motors.
    // Stay dynamic beside a recovering or anchored NPC to allow separation.
    let brace=!dx&&!dz
    if(brace&&!down)for(const s of nearby.values()){
      if(s.fixed&&s.goal.lengthSq()<(s.body.numColliders()>1?2:mounted?1.28:.72)**2){
        brace=false
        break
      }
    }
    if(movingHorse)brace=true
    if(!down&&planted!==brace){
      planted=brace
      hero.setBodyType(brace?R.RigidBodyType.KinematicPositionBased:R.RigidBodyType.Dynamic,true)
    }
    hero.setTranslation(fall?v.set(fall.x-start.x,0,fall.z-start.z):zero,true)
    if(mounted)alignHorse(hero,ride.heading??Math.atan2(dx,-dz))
  }
  function alignHorse(rigid,heading){
    for(let i=1;i<=2;i++){
      const length=i===1?.45:-.38
      rigid.collider(i).setTranslationWrtParent(v.set(Math.sin(heading)*length,0,-Math.cos(heading)*length))
    }
  }

  // A vendor shifts weight over a fixed stance. Moving the capsule
  // with this visual recoil would tow the player forward and back.
  function contactPoint(a){
    return a.reaction?.center??(a.routeNow?null:a.reaction?.origin)??a.root.position
  }
  function sync(people,start,dt,y,endY,air,ride){
    frame++
    for(const a of people){
      if(!a.root.visible)continue
      const fall=a.reaction?.center
      const point=contactPoint(a)
      const dx=point.x-start.x,dz=point.z-start.z
      const child=a.root.userData.kind==='child'
      const clearance=air?(fall?.42:child?1.09:1.65):.68
      if(dx*dx+dz*dz>7*7||point.y>Math.max(y,endY)+.68||point.y<Math.min(y,endY)-clearance)continue
      const fixed=!!fall||!a.routeNow
      const mass=a.root.userData.mass??(child?32:72)
      const radius=fall?.34:child?.215:.28
      let slot=nearby.get(a)
      const id=a.root.userData.citizen.id
      if(!slot||slot.id!==id||slot.fixed!==fixed||slot.radius!==radius){
        if(slot)world.removeRigidBody(slot.body)
        const rigid=body(fixed,radius,mass,child?.31:.54)
        slot={id,body:rigid,fixed,radius,mass,previous:point.clone(),goal:new Vector3(),drive:new Vector3(),carry:new Vector3()}
        nearby.set(a,slot)
      }
      if(a.reaction?.parts)limbs(slot.body,a.reaction)
      slot.frame=frame
      slot.hit=null
      slot.clearance=clearance
      // Release on actual separation, with a margin for breathing / recoil.
      // A fall moving away under its own power must not auto-trigger again.
      const anchor=a.reaction?.origin??slot.previous
      const gap=ride?1.03:.5
      if(a.inContact&&(anchor.x-start.x)**2+(anchor.z-start.z)**2>(gap+radius)**2&&
          (point.x-start.x)**2+(point.z-start.z)**2>(gap+radius)**2&&
          !a.reaction?.parts?.some(({point:q,radius:r})=>(q.x-start.x)**2+(q.z-start.z)**2<(gap+r)**2))a.inContact=false
      const prev=slot.previous
      if(fixed&&prev.distanceToSquared(point)>1.5)prev.copy(point)
      slot.body.setTranslation(v.set(prev.x-start.x,0,prev.z-start.z),true)
      slot.goal.set(dx,0,dz)
      // A displaced walker returns at foot speed. A crowd must never pull
      // somebody through the player to catch up with the route clock.
      if(!fixed){
        // A balancing walker still has mass. Keep the animation offset
        // relative to the last corrected position until the step finishes.
        if(a.reaction&&slot.motion){
          slot.goal.add(slot.previous).sub(slot.motion)
          slot.goal.y=0
        }
        slot.motion=a.reaction?(slot.motion??new Vector3()).copy(point):null
        const drive=slot.drive.subVectors(slot.goal,v).multiplyScalar(1/dt).clampLength(0,2.8)
        // Do not fight an ongoing push to regain a route point behind
        // the player. Keep tangential steering and residual momentum.
        const d2=v.lengthSq()
        if(d2>1e-6&&drive.dot(v)<0){
          const d=Math.sqrt(d2)
          const limit=Math.max(0,d-radius-(ride?.86:.34))*6
          drive.addScaledVector(v,Math.max(0,-drive.dot(v)/d-limit)/d)
        }
      }
    }
    for(const [a,slot] of nearby)if(slot.frame!==frame){
      a.pushSteps=null
      world.removeRigidBody(slot.body)
      nearby.delete(a)
    }
  }

  function resolve(people,start,dt,ride,path,react,heroFall){
    population=people
    const fall=heroFall?.center
    if(fall)start=travel.state.p
    const transition=ride&&ride.mode!=='riding'
    if(!start||dt<=0||dt>.2||transition&&!Number.isFinite(ride.offset)){
      clear()
      return
    }
    const {p}=travel.state
    const dx=p.x-start.x,dz=p.z-start.z
    const y=start.y+datum(start.x,start.z),endY=travel.state.worldY
    const air=travel.state.air||travel.state.landed
    const distance=Math.hypot(dx,dz)
    if(distance>dt*(ride?15:10)+.001||!air&&Math.abs(endY-y)>.55+distance*.5){
      clear()
      return
    }
    sync(people,start,dt,y,endY,air,ride)
    if(!nearby.size&&!transfer&&!travel.state.departure)return
    rider(ride,dx,dz,fall,start)
    if(heroFall?.parts)limbs(hero,heroFall)
    const steps=Math.ceil(dt*90),h=dt/steps
    world.timestep=h
    const damping=Math.exp(-h*12)
    // Group 1 is the player, group 2 the crowd. Separate the player when their height intervals
    // stop overlapping. Re-evaluate within long frames on ramps and jumps.
    for(let i=0;i<hero.numColliders();i++)hero.collider(i).setCollisionGroups(0x00010002)
    for(let k=0;k<steps;k++){
      if(transfer){
        const u=(k+1)/steps
        if(transition)hero.setNextKinematicTranslation(v.set(dx*u,0,dz*u))
        transfer.setNextKinematicTranslation(v.lerpVectors(horseStart,horseEnd,u))
      }
      if(!planted)hero.setLinvel(v.set(dx/dt,0,dz/dt),true)
      for(const [a,s] of nearby){
        const pos=s.body.translation()
        const dy=y+(endY-y)*(k+.5)/steps-s.previous.y
        const overlaps=dy<=s.clearance&&dy>=-.68
        if(s.overlaps!==overlaps){
          s.overlaps=overlaps
          for(let i=0;i<s.body.numColliders();i++)
            s.body.collider(i).setCollisionGroups(overlaps?0x00020003:0x00020002)
        }
        if(s.fixed){
          next.lerpVectors(pos,s.goal,1/(steps-k))
          s.body.setNextKinematicTranslation(next)
        }else{
          // Reuse a single desired velocity throughout the substeps.
          // Targeting the end pose anew each tick amplifies the drive at low FPS.
          v.copy(s.drive).addScaledVector(s.carry,damping).clampLength(0,2.8)
          next.copy(pos).addScaledVector(v,h)
          s.body.setLinvel(v,true)
        }
        if(!overlaps||!path||a.inContact||s.hit||a.reaction&&!a.reaction.strike)continue
        // Classify with incoming speed, before the contact solver removes
        // the normal component. Only consider the next swept substep.
        const player=hero.translation()
        const reach=(mounted?.81:.29)+s.radius+path.speed*h+.02+(a.reaction?.parts?1.25:0)
        if((pos.x-player.x)**2+(pos.z-player.z)**2>reach*reach)continue
        const advance=1/steps+(mounted?.45/(path.speed*dt):0)
        const sweep={...path,x:start.x+player.x,z:start.z+player.z,
          y:path.y+path.dy*k/steps,dy:path.dy/steps,dt:h,
          dx:dx*advance,dz:dz*advance}
        const tx=next.x,tz=next.z
        const parts=a.reaction?.parts
        for(let i=-1;i<(parts?.length??0)&&!s.hit;i++){
          const part=parts?.[i],center=a.reaction?.center
          const ox=start.x+(part?part.point.x-center.x:0)
          const oz=start.z+(part?part.point.z-center.z:0)
          sweep.radius=(mounted?.36:.29)+(part?.radius??s.radius)+.012
          s.hit=residentImpact(sweep,v.set(ox+pos.x,s.previous.y,oz+pos.z),
            next.set(ox+tx,s.previous.y,oz+tz),0,s.mass)
          if(s.hit&&part)s.hit.joint=part.index
        }
        if(a.reaction&&s.hit?.strength<3.2)s.hit=null
      }
      world.step()
      for(const s of nearby.values())if(!s.fixed){
        s.carry.copy(s.body.linvel()).sub(s.drive).clampLength(0,2.6)
      }
    }
    // A tumbling torso can knock the next pedestrian off balance even
    // outside the player's sweep. Only propagate a closing impact once.
    for(const [source,s] of nearby){
      if(!source.reaction?.center||source.root.userData.ragdoll!=='fall')continue
      const x=s.goal.x+start.x-s.previous.x,z=s.goal.z+start.z-s.previous.z
      const speed=Math.hypot(x,z)/dt
      if(speed<1.35)continue
      for(const [other,o] of nearby){
        if(other.reaction||o.hit||o.inChain===source.reaction.center)continue
        const ax=o.previous.x-s.previous.x,az=o.previous.z-s.previous.z
        if(ax*ax+az*az>1.44||Math.abs(o.previous.y-s.previous.y)>.5)continue
        const hit=residentImpact({x:s.previous.x,z:s.previous.z,y:s.previous.y,
          dx:x,dz:z,dy:0,dt,radius:o.radius+s.radius+.035,speed:Math.min(5,speed)*.78,
          impulse:new Vector3(x,.1*speed*dt,z)},o.previous,other.root.position,0,o.mass)
        if(hit){
          o.hit=hit
          o.inChain=source.reaction.center
        }
      }
    }
    const result=hero.translation()
    if(!transition&&!down&&Math.abs(result.x-dx)+Math.abs(result.z-dz)>.00001)
      travel.resolveContact(start,result.x,result.z,hero.linvel())
    for(const [a,s] of nearby){
      const point=contactPoint(a)
      if(!s.fixed){
        const pos=s.body.translation()
        const x=start.x+pos.x,z=start.z+pos.z
        const error=Math.hypot(x-point.x,z-point.z)
        if(error>.0001){
          // Slow the shared lane clock if bodies prevent a step. Otherwise
          // the target would pass through the obstruction while feet wait.
          const lag=(point.x-x)*Math.cos(a.laneYaw)-(point.z-z)*Math.sin(a.laneYaw)
          if(lag>.045)a.clock.blocked=true
          const y=travel.worldHeight(x,z,point.y,.19,1.6)
          if(Math.abs(y-point.y)<.28){
            point.set(x,y,z)
          }else{
            point.copy(s.previous)
            s.carry.setScalar(0)
            a.clock.blocked=true
          }
          a.patch.position.copy(point)
          a.patch.position.y+=.026
        }
        if(a.pushSteps&&!a.pushSteps.apply(dt,a.reaction||error>.015))a.pushSteps=null
      }
      s.previous.copy(point)
      if(s.hit)react(a,s.hit)
    }
  }
  function clear(){
    for(const [a,s] of nearby){
      a.pushSteps=null
      world.removeRigidBody(s.body)
    }
    nearby.clear()
    if(transfer){world.removeRigidBody(transfer);transfer=null}
  }
  return {resolve,get count(){return nearby.size},dispose(){travel.setOccupancy(null);world.free()}}
}
