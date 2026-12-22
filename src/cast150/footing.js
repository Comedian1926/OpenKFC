import {stepCycle} from './motion/stepCycle.js'
import {MathUtils,Quaternion,Vector3} from 'three'

const {smoothstep,clamp,damp}=MathUtils
const {sin,cos,PI}=Math
const vec=()=>new Vector3()
const up=new Vector3(0,1,0),soleEnds=[.19,-.065]
export const gatherDuration=.38

// One tap commits to a short two-step pivot. Move the leading foot first,
// transfer weight, then bring the other foot around. Never steer the camera.
export function stationaryTurn(){
  let side=0,progress=0
  const step={pivot:0,angle:0,leftAngle:0,rightAngle:0,leftLift:0,rightLift:0,look:0}
  return (dt,input,standing,reset=false)=>{
    if(!standing||reset){
      side=progress=step.angle=step.pivot=0
      // Blend out a half step when the player starts walking.
      const fade=reset?0:Math.exp(-dt*21)
      step.leftAngle*=fade
      step.rightAngle*=fade
      step.leftLift*=fade
      step.rightLift*=fade
      step.look*=fade
      return step
    }
    if(!side&&input)side=input
    const before=smoothstep(progress,0,1)
    progress=side?Math.min(1,progress+dt/.44):0
    const amount=side*PI/5,body=smoothstep(progress,0,1)
    const first=smoothstep(progress,0,.5),last=smoothstep(progress,.5,1)
    step.pivot=side*progress
    step.angle=amount*(body-before)
    step.leftAngle=amount*((side>0?first:last)-body)
    step.rightAngle=amount*((side>0?last:first)-body)
    step.leftLift=.057*sin(PI*(side>0?first:last))
    step.rightLift=.057*sin(PI*(side>0?last:first))
    step.look=amount*.48*sin(PI*body)
    if(progress===1){side=0;progress=0}
    return step
  }
}

// Sample the unanimated source once. Nearest residents can enable their
// terrain solver halfway through a stride without inheriting a lifted foot.
export function bindShoes(root){
  const inverse=root.getWorldQuaternion(new Quaternion()).invert()
  return ['L','R'].map(side=>{
    const foot=root.getObjectByName(side+'_Foot')
    const height=root.worldToLocal(foot.getWorldPosition(vec())).y
    return {rotation:foot.getWorldQuaternion(new Quaternion()).premultiply(inverse),height}
  })
}

export function footing(root,height,ridgeSupport,shoes){
  const bone=name=>root.getObjectByName(name)
  const hip=bone('Hip')??bone('hip'),base=vec()
  const leg=(prefix,main,han)=>bone(prefix+main)??bone(han+prefix[0])
  const legs=['L_','R_'].map(prefix=>({
    thigh:leg(prefix,'Thigh','thigh_'),calf:leg(prefix,'Calf','leg_'),foot:leg(prefix,'Foot','foot_'),
    a:vec(),b:vec(),c:vec(),target:vec(),anchor:vec(),lock:vec(),planted:false,
    last:vec(),stop:vec(),landed:vec(),caught:false,ridgeShift:vec(),sole:new Quaternion(),normal:vec().copy(up),offset:0,
    predicted:vec(),from:vec(),lastSole:new Quaternion(),fromSole:new Quaternion()
  }))
  // Player rigs are prepared in bind pose. The two shoes have different
  // ankle origins, particularly on the traveler's asymmetrical rig.
  const placeStep=stepCycle()
  for(const [i,leg] of legs.entries()){
    if(shoes){
      leg.neutral=shoes[i].rotation
      leg.clearance=shoes[i].height*root.scale.y+.002
      continue
    }
    leg.neutral=root.getWorldQuaternion(new Quaternion()).invert()
      .multiply(leg.foot.getWorldQuaternion(new Quaternion()))
    leg.clearance=clamp(leg.foot.getWorldPosition(leg.c).y-root.position.y,.004,.052)+.002
  }
  const layers=legs.flatMap(l=>[l.thigh,l.calf,l.foot]).map(joint=>({joint,q:new Quaternion()}))
  const flat=new Quaternion(),q=new Quaternion(),parent=new Quaternion(),identity=new Quaternion()
  const ray=vec(),pole=vec(),knee=vec(),from=vec(),to=vec(),normal=vec(),forward=vec(),shift=vec()
  let active=false,previousY,hipOffset=0,stopTime=0,release=0,first
  let plantedBlend=0,pivotShift=0,starting=false,previousSpeed=0
  const balance=vec(),lateral=vec()
  let alignment=0
  let transferTime=Infinity,transferLength=0,supportLeg
  function restore(){
    if(!active)return
    hip.position.copy(base)
    for(const layer of layers)layer.joint.quaternion.copy(layer.q)
    active=false
  }
  function reset(){
    alignment=0
    previousY=undefined
    release=stopTime=0
    transferTime=Infinity
    predicted=false
    plantedBlend=pivotShift=previousSpeed=0
    starting=false
    hipOffset=0
    for(const leg of legs){leg.offset=0;leg.normal.copy(up);leg.planted=false;leg.lock.setScalar(0)}
  }
  function aim(joint,start,end,goal){
    joint.parent.getWorldQuaternion(parent).invert()
    from.subVectors(end,start).normalize().applyQuaternion(parent)
    to.subVectors(goal,start).normalize().applyQuaternion(parent)
    joint.quaternion.premultiply(q.setFromUnitVectors(from,to))
  }
  function solve({thigh,calf,foot,a,b,c,target,sole},capture,kneeBias=0,shoeAngle,align=0){
    const upper=a.distanceTo(b),lower=b.distanceTo(c)
    const d=clamp(ray.subVectors(target,a).length(),Math.abs(upper-lower)+.001,upper+lower-.0002)
    ray.normalize()
    const along=(d*d+upper*upper-lower*lower)/(2*d)
    // Near extension the measured bend plane is unstable. Bias it toward
    // the front of the character, without twisting a flexed knee inward.
    pole.subVectors(b,a)
    pole.addScaledVector(ray,-pole.dot(ray))
    if(capture){
      // Fade out the measured plane before a near-straight knee can
      // reverse it. Project the preferred direction into the bend plane.
      const trust=smoothstep(pole.dot(forward),0,.095)
      pole.multiplyScalar(trust).addScaledVector(forward,.085*(1-trust))
    }else{
      if(pole.dot(forward)<0)pole.setScalar(0)
      pole.addScaledVector(forward,Math.max(0,.06-pole.length()))
    }
    if(shoeAngle!==undefined){
      // The resident idle rigs have nearly straight or reversed knees.
      // Follow the shoe through the pivot, keeping a small outward bend.
      pole.copy(forward).applyAxisAngle(up,shoeAngle*.72+(foot===legs[0].foot ? .08 : -.08))
    }
    if(align){
      // Keep knee flexion in the leg's forward plane even when the
      // captured swing is deeply folded. Leave the shoe rotation alone.
      to.crossVectors(lateral,ray).normalize()
      to.addScaledVector(lateral,foot===legs[0].foot?-.035:.035)
      pole.normalize().lerp(to,align)
    }
    if(kneeBias){
      // A planted defence or strike must bend toward the planted shoe,
      // even when the original capture had the opposite leg leading.
      const side=foot===legs[0].foot?-1:1
      to.copy(forward)
      to.x-=forward.z*.28*side
      to.z+=forward.x*.28*side
      pole.lerp(to.multiplyScalar(.24),kneeBias)
    }
    pole.addScaledVector(ray,-pole.dot(ray)).normalize()
    knee.copy(a).addScaledVector(ray,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)))
    aim(thigh,a,b,knee)
    calf.getWorldPosition(b)
    foot.getWorldPosition(c)
    aim(calf,b,c,target)
    foot.parent.getWorldQuaternion(parent).invert()
    foot.quaternion.copy(parent).multiply(sole)
  }
  let predicted=false
  // Prepare each boot on its own predicted patch. These rotations are
  // restored by the airborne pose layer; never latch a world lock in air.
  function anticipate(direction,speed,vx,vz){
    const t=direction.approachTime
    if(!t)return
    predicted=t<.08
    const mix=1-smoothstep(t,.012,.21),run=smoothstep(speed,2.5,5)
    const origin=root.position
    forward.set(1,0,0).applyQuaternion(root.quaternion)
    const x=origin.x+vx*t,z=origin.z+vz*t
    const floor=height(x,z,origin.y,.24,1.84)
    for(const leg of legs){
      const {a,b,c,sole,target}=leg
      const left=leg===legs[0],lead=left===direction.leadLeft
      leg.thigh.getWorldPosition(a)
      leg.calf.getWorldPosition(b)
      leg.foot.getWorldPosition(c)
      leg.foot.getWorldQuaternion(sole)
      flat.multiplyQuaternions(root.quaternion,leg.neutral)
      sole.slerp(flat,mix)
      target.copy(c)
      if(lead){
        shift.copy(origin).addScaledVector(forward,.285)
        shift.x-=forward.z*(left?-.10:.10)
        shift.z+=forward.x*(left?-.10:.10)
        target.lerp(shift,run)
      }
      const ground=height(target.x+vx*t,target.z+vz*t,origin.y,.035,.42)
      const rise=clamp(ground-floor,-.12,.19)
      target.y=origin.y+leg.clearance+.022+rise+(lead?0:.14*run)
      target.lerp(c,1-mix)
      leg.predicted.copy(target).sub(origin)
      solve(leg,true)
    }
  }
  function apply(dt,step,speed=0,compression=0,direction,braking=false){
    const origin=root.position,y=origin.y
    const roof=ridgeSupport?.(origin)
    if(!direction?.touchdown||speed>.07||step.angle)predicted=false
    const snap=previousY===undefined
    const rise=snap?0:y-previousY
    previousY=y
    // Keep controller steering immediate. The new gait can start on the
    // opposite foot, so hand off the last two world targets independently.
    const stopping=direction?.gather&&transferTime>=transferLength
    if(braking||step.angle)transferTime=Infinity
    else if(!snap&&(stopTime>0&&stopTime<gatherDuration||stopping)){
      supportLeg=legs[0].last.y<legs[1].last.y?legs[0]:legs[1]
      transferTime=0
      transferLength=direction?.stanceWidth ? .38 : roof?.32:direction?.captured&&speed<.07?.34:.29
      for(const leg of legs){
        leg.from.copy(leg.last)
        leg.fromSole.copy(leg.lastSole)
        leg.caught=leg.planted=false
        leg.lock.setScalar(0)
      }
    }
    // The idle clip may place the feet in the opposite order to the
    // interrupted stride. Finish the free step, then gather the support.
    if(braking&&!snap&&dt>0){
      if(!stopTime){
        first=legs[0].last.y>legs[1].last.y?legs[0]:legs[1]
        for(const leg of legs){
          leg.stop.copy(leg.last)
          leg.caught=false
        }
      }
      stopTime+=dt
      release=.2
    }else{
      stopTime=0
      release=step.angle?0:Math.max(0,release-dt)
    }
    forward.set(1,0,0).applyQuaternion(root.quaternion)
    const capture=direction?.captured
    if(direction?.stanceWidth){
      if(previousSpeed===0&&speed>0&&!snap){
        legs[0].anchor.copy(legs[0].last)
        starting=true
      }
      if(!speed||step.angle||(direction.weight&&direction.phase>.58))starting=false
      previousSpeed=speed
    }
    const moving=capture?smoothstep(speed,.03,.7):0
    // Keep a reserve in the support knee until the free foot lands.
    const load=capture&&transferTime<transferLength
      ?Math.max(moving,1-smoothstep(transferTime/transferLength,.35,.92)):moving
    // Transfer weight over the support foot while the other shoe pivots.
    // Keep the collision origin and both foot targets in world space.
    if(capture){
      plantedBlend=clamp(plantedBlend+(speed>.03||step.angle?dt*12:-dt*2),0,1)
      pivotShift=damp(pivotShift,(step.leftLift-step.rightLift)*(direction?.stanceWidth ? .36 : .65),22,dt)
      if(Math.abs(pivotShift)<.0001)pivotShift=0
    }
    balance.set(-forward.z,0,forward.x).multiplyScalar(pivotShift)
    // On the residents the pelvis is forward of the model origin by
    // different amounts. Centre the hips over the stance before solving.
    if(direction?.stanceWidth){
      balance.addScaledVector(forward,-direction.hipSetback+(direction.weightShift??0))
      const sway=-.014*Math.sin(2*PI*(direction.phase??0))*moving
      balance.x-=forward.z*sway
      balance.z+=forward.x*sway
    }
    const fit=direction?.legAlignment
    if(fit){
      // The singer's captured hip midpoint sits left of the travel axis.
      // Recenter it gradually and leave authored idle and combat poses intact.
      const weight=step.angle||direction.stance||direction.touchdown?0:moving
      alignment=snap?0:damp(alignment,weight,15,dt)
      if(alignment<.001)alignment=0
      lateral.set(-forward.z,0,forward.x)
      balance.addScaledVector(lateral,alignment*(fit.center??0))
    }else alignment=0
    let correction=0,needed=!!pivotShift||!!alignment
    for(const leg of legs){
      const {thigh,calf,foot,a,b,c,target,sole}=leg
      const left=leg===legs[0]
      const twist=left?step.leftAngle:step.rightAngle,lift=left?step.leftLift:step.rightLift
      foot.getWorldPosition(c)
      target.subVectors(c,origin).applyAxisAngle(up,twist).add(origin)
      foot.getWorldQuaternion(sole)
      if(direction?.stance){
        const {stance,plant}=direction.stance
        const base=stance[left?0:1]
        target.lerp(base.position,plant)
        sole.slerp(base.rotation,plant)
        needed=true
      }
      let cycle=direction?.weight??0
      if(direction?.stanceWidth){
        // Start both contacts from the same neutral stance, independent
        // of the short mixer fade into a full-length captured stride.
        target.copy(origin).addScaledVector(forward,left?.018:-.018)
        target.x-=forward.z*(left?-1:1)*direction.stanceWidth
        target.z+=forward.x*(left?-1:1)*direction.stanceWidth
        target.sub(origin).applyAxisAngle(up,twist).add(origin)
        target.y=y+leg.clearance
        sole.multiplyQuaternions(root.quaternion,leg.neutral)
        if(cycle){
          cycle=Math.max(smoothstep(speed,.035,.85),direction.corner??0)*(direction.startBlend??1)
        }
        needed=true
      }
      if(cycle>0||direction?.run>0){
        placeStep(leg,left,root,forward,direction,cycle)
        needed=true
      }
      if(alignment&&fit.walk){
        // During toe-off the raw capture can cross the centerline before
        // the next planted target takes over. Correct lateral travel only.
        const width=MathUtils.lerp(fit.walk,fit.run,smoothstep(speed,1.25,3))
        const offset=shift.subVectors(target,origin).dot(lateral)
        const swing=smoothstep(target.y-y-leg.clearance,.035,.16)
        const lane=left?-width:width
        const drift=clamp(offset+fit.center-lane,-.04,.04)*.18*swing
        target.addScaledVector(lateral,alignment*(lane+drift-offset))
      }
      // Keep the first support foot fixed through the mixer's idle fade.
      // Release it during toe-off, before the next regular contact.
      if(starting&&left){
        const w=direction.weight?smoothstep(direction.phase,.41,.58):0
        target.x=MathUtils.lerp(leg.anchor.x,target.x,w)
        target.z=MathUtils.lerp(leg.anchor.z,target.z,w)
      }
      // World-space stance anchor. Unlock on toe-off or before crossing
      // the legs in a sharp turn. Bound the release speed to avoid a pop.
      const ankle=c.y-y
      const walking=!direction?.stanceWidth&&cycle<.05&&!direction?.run&&!step.angle&&!twist&&!lift&&dt>0&&dt<.15
      if(!walking||ankle>.105||speed>6.5||speed<.04)leg.planted=false
      else if(!leg.planted&&ankle<.063&&speed>.065){
        leg.anchor.copy(target).add(leg.lock)
        leg.planted=true
      }
      if(leg.planted){
        shift.subVectors(leg.anchor,target).setY(0)
        if(shift.lengthSq()>.115**2)leg.planted=false
        else leg.lock.copy(shift)
      }
      // Carry any residual contact offset through the walk-to-run blend.
      if(!leg.planted)leg.lock.multiplyScalar((walking||capture&&speed>.07)?Math.exp(-dt*26):0)
      if(leg.lock.lengthSq()>1e-8){
        target.add(leg.lock)
        needed=true
      }
      if(stopTime&&stopTime<gatherDuration){
        const free=leg===first
        const half=gatherDuration/2
        const u=free?smoothstep(stopTime,0,half):smoothstep(stopTime,half,gatherDuration)
        const span=Math.hypot(target.x-leg.stop.x,target.z-leg.stop.z)
        const fromY=free?leg.stop.y:MathUtils.lerp(leg.stop.y,.039,smoothstep(stopTime,0,.085))
        target.x=MathUtils.lerp(leg.stop.x,target.x,u)
        target.z=MathUtils.lerp(leg.stop.z,target.z,u)
        target.y=y+MathUtils.lerp(fromY,target.y-y,u)+Math.min(.082,span*.36)*Math.sin(PI*u)
        needed=true
      }
      if(direction&&release>0){
        // Once the first catch step lands, keep it in world space while
        // the second foot comes through. Let the ankle roll off gradually.
        if(braking&&!leg.caught&&stopTime>=(leg===first?gatherDuration/2:gatherDuration)){
          leg.landed.copy(target)
          leg.caught=true
        }
        if(leg.caught){
          const span=Math.hypot(target.x-leg.landed.x,target.z-leg.landed.z)
          const lift=1-smoothstep(target.y-y,.065,.17)
          const w=lift*smoothstep(release,0,.12)*(1-smoothstep(span,.31,.52))
          target.x=MathUtils.lerp(target.x,leg.landed.x,w)
          target.z=MathUtils.lerp(target.z,leg.landed.z,w)
        }
      }
      if(direction&&(release>0||cycle>0&&cycle<.999)){
        // A walk-to-idle blend can leave the trailing toe pointing down
        // even after the catch foot is already on the pavement.
        const loaded=1-smoothstep(target.y-y,.06,.24)
        flat.multiplyQuaternions(root.quaternion,leg.neutral)
        sole.slerp(flat,loaded*(release>0?smoothstep(release,0,.08):1-cycle))
        target.y=Math.max(target.y,y+leg.clearance)
        needed=true
      }
      // Keep both ankles over the cap. Beside it, keep the whole sole
      // on the current pitch so a toe cannot hoist the opposite hip.
      let onCap=false
      shift.setScalar(0)
      if(roof){
        const {nx,nz,across,width,crest}=roof
        const side=across+(target.x-origin.x)*nx+(target.z-origin.z)*nz
        const facing=forward.x*nx+forward.z*nz
        const limit=Math.min(.065,width*.64)
        const edge=Math.sign(across)
        const shoeWidth=.151*Math.sqrt(Math.max(0,1-facing*facing))
        const inset=Math.max(.145,width)+.02+shoeWidth+Math.max(-edge*facing*.19,edge*facing*.065)
        // On a crossing stride the leading foot may already be on the
        // other pitch. Keep its support independent of the root height.
        const crossing=smoothstep(speed*Math.abs(facing),.12,.65)
        const stand=crest?clamp(side,-limit,limit):edge*Math.max(inset,edge*side)
        const goal=MathUtils.lerp(stand,side,crossing)
        onCap=crossing>.5?Math.abs(side)<width:crest
        shift.set(nx*(goal-side),0,nz*(goal-side))
      }
      if(snap)leg.ridgeShift.copy(shift)
      else leg.ridgeShift.add(shift.sub(leg.ridgeShift).clampLength(0,dt*1.85))
      if(leg.ridgeShift.lengthSq()>1e-9){
        target.add(leg.ridgeShift)
        needed=true
      }
      if(onCap&&direction&&speed<.04&&!step.angle){
        // Keep the medial edge of the shoe on the crest even when the
        // original idle toes point out over a steep slope.
        const d=(target.x-origin.x)*roof.nx+(target.z-origin.z)*roof.nz+roof.across
        const heel=(forward.x*roof.nx+forward.z*roof.nz)*.046
        target.x-=roof.nx*(d*.72+heel)
        target.z-=roof.nz*(d*.72+heel)
        target.y=y+leg.clearance
        sole.multiplyQuaternions(root.quaternion,leg.neutral)
        needed=true
      }
      if(transferTime<transferLength){
        const planted=leg===supportLeg
        const start=planted?transferLength*.38:0
        const end=planted?transferLength:transferLength*.72
        const u=smoothstep(transferTime,start,end)
        const span=Math.hypot(target.x-leg.from.x,target.z-leg.from.z)
        target.x=MathUtils.lerp(leg.from.x,target.x,u)
        target.z=MathUtils.lerp(leg.from.z,target.z,u)
        target.y=MathUtils.lerp(y+leg.from.y,target.y,u)+Math.min(direction?.stanceWidth ? .035 : .075,span*.19)*sin(PI*u)
        sole.slerp(leg.fromSole,1-u)
        needed=true
      }
      if(direction?.touchdown){
        // Pin the first running foot in world space until push-off. The
        // opposite leg is already swinging through into its next contact.
        const {carry,catchTime,leadLeft}=direction
        const lead=left===leadLeft
        // Input can stop between the last airborne frame and contact.
        // Keep the lead boot under load and lower the free boot separately.
        if(predicted&&!speed&&catchTime<.3&&!roof&&!step.angle){
          const release=lead?smoothstep(catchTime,.12,.30):smoothstep(catchTime,0,.14)
          target.x=MathUtils.lerp(origin.x+leg.predicted.x,target.x,release)
          target.z=MathUtils.lerp(origin.z+leg.predicted.z,target.z,release)
        }
        if(carry&&catchTime<.225){
          if(left===leadLeft){
            if(catchTime===0){
              leg.landed.copy(origin).addScaledVector(forward,.285)
              leg.landed.x-=forward.z*(left?-.10:.10)
              leg.landed.z+=forward.x*(left?-.10:.10)
            }
            leg.landed.y=y+leg.clearance
            target.lerp(leg.landed,carry*(1-smoothstep(catchTime,.105,.225)))
          }else{
            target.y+=carry*.125*(1-smoothstep(catchTime,.075,.21))
          }
        }
        const weight=direction.touchdown*(1-smoothstep(target.y-y,.05,.22))
        flat.multiplyQuaternions(root.quaternion,leg.neutral)
        sole.slerp(flat,weight)
        const floor=y+leg.clearance+.009*weight
        target.y=Math.max(floor,MathUtils.lerp(target.y,floor,weight*(1-direction.catchRelease)))
        if(predicted&&!speed&&!lead&&!step.angle&&!roof&&catchTime<.14)
          target.y=Math.max(target.y,y+MathUtils.lerp(leg.predicted.y,leg.clearance,.15+.85*smoothstep(catchTime,0,.14)))
        if(carry&&left===leadLeft&&catchTime<.26){
          const release=smoothstep(catchTime,.095,.17)*(1-smoothstep(catchTime,.17,.26))
          target.y+=.10*carry*release
        }
        needed=true
      }
      // A tilted boot can put its toe below the surface even with a
      // clear ankle. Project heel and toe from the final blended sole.
      if(capture&&(direction.run||direction.settle)&&target.y-y<.26){
        flat.multiplyQuaternions(root.quaternion,leg.neutral).invert()
        const pitch=ray.copy(forward).applyQuaternion(flat).applyQuaternion(sole).y
        const clearance=leg.clearance+.003+Math.max(-pitch*.21,pitch*.078)
        const engage=direction.run?1:direction.settle
        target.y+=Math.max(0,y+clearance-target.y)*engage
        needed=true
      }
      // Hold the support shoe in world space through the turn. During
      // toe-off give the ankle room to rotate back under the pelvis.
      if(direction?.stanceWidth&&!snap&&dt>0&&dt<.1){
        const corner=direction.corner??0
        target.y=Math.min(target.y,y+leg.last.y+dt*(.26+1.6*(1-corner)))
        const h=target.y-y-leg.clearance
        const gap=Math.hypot(target.x-leg.last.x,target.z-leg.last.z)
        const grip=smoothstep(corner,.05,.48)*(1-smoothstep(h,.008,.033))*(1-smoothstep(gap,.10,.195))
        const hold=Math.max(grip,corner*Math.max(0,1-dt*(.55+2.8*smoothstep(h,.003,.05))/Math.max(.001,gap)))
        target.x=MathUtils.lerp(target.x,leg.last.x,hold)
        target.z=MathUtils.lerp(target.z,leg.last.z,hold)
        sole.slerp(leg.lastSole,hold*(1-smoothstep(sole.angleTo(leg.lastSole),.34,.65)))
      }
      leg.lastSole.copy(sole)
      leg.last.copy(target)
      leg.last.y-=y
      const {x,z}=target
      // Narrow ankle, toe and side probes. Ignore walls, railings and
      // drops beyond the character controller's climbable step height.
      let px=x,pz=z
      if(onCap){
        const {nx,nz,across}=roof
        const d=across+(x-origin.x)*nx+(z-origin.z)*nz
        px-=nx*d
        pz-=nz*d
      }
      // Distant walkers already have a ground height from their route.
      // Keep the gait solver but omit the six extra probes per shoe.
      const flatStreet=direction?.flatGround&&!roof
      const floor=flatStreet?0:height(px,pz,y,.027,.42)-y
      const ground=Math.abs(floor)<=(roof ? .75 : .45)?floor:0
      const probe=roof ? .025 : .13
      if(flatStreet)normal.copy(up)
      else if(onCap){
        const {nx,nz}=roof
        const slope=(height(px+nz*probe,pz-nx*probe,y,.02,.42)-y-ground)/probe
        normal.set(-nz*slope,1,nx*slope).normalize()
      }else{
        const dx=(height(px+probe,pz,y,.02,.42)-y-ground)/probe
        const dz=(height(px,pz+probe,y,.02,.42)-y-ground)/probe
        const maxGrade=roof?1.35:.085/.13
        normal.set(Math.abs(dx)<maxGrade?-dx:0,1,Math.abs(dz)<maxGrade?-dz:0).normalize()
      }
      const support=1-smoothstep(target.y-y,.09,.29)
      const mix=snap?1:1-Math.exp(-dt*32)
      leg.normal.lerp(normal,mix).normalize()
      // Filter in world space so a controller step cannot lift both feet.
      // Catch the riser before the ankle crosses it, and keep the
      // heel supported until it has cleared the edge on the way down.
      let stair=ground
      const grade=-(forward.x*normal.x+forward.z*normal.z)/normal.y
      if(!roof&&!flatStreet)for(const along of soleEnds){
        const edge=height(x+forward.x*along,z+forward.z*along,y,.022,.42)-y
        if(edge-ground-along*grade>.085&&Math.abs(edge)<=.45)stair=Math.max(stair,edge)
      }
      const goal=stair*(stair>0?1:support)
      const prior=leg.offset-rise
      const next=MathUtils.lerp(prior,goal,mix)
      // A trailing shoe can still be high on the roof after the capsule
      // leaves the ridge. Ease down to the ordinary step limit.
      const limit=roof ? .72 : Math.max(.4,Math.abs(leg.offset)-dt*1.65)
      const filtered=clamp(next,prior-dt*1.65,roof?prior+dt*3.5:Infinity)
      leg.offset=clamp(snap?goal:filtered,-limit,limit)
      target.y+=leg.offset+lift
      if(Math.abs(leg.offset)+Math.abs(twist)+lift+1-leg.normal.y>.0001)needed=true
      thigh.getWorldPosition(a)
      calf.getWorldPosition(b)
      sole.premultiply(q.setFromAxisAngle(up,twist))
      sole.premultiply(q.setFromUnitVectors(up,leg.normal).slerp(identity,1-support))
      a.add(balance)
      b.add(balance)
      c.add(balance)
      const reach=a.distanceTo(b)+b.distanceTo(c)
      // Distribute the last few centimetres of reach between the pelvis
      // and the swinging leg. A planted shoe never follows the pelvis.
      const reserve=direction?.stanceWidth ? .007+.002*load : load*.014
      if(load){
        const distance=ray.subVectors(target,a).length()
        const excess=Math.max(0,distance-reach+reserve*2)
        const shorten=excess*excess/(excess+reserve*2)
        target.addScaledVector(ray,-shorten*smoothstep(target.y-y-leg.clearance,.002,.078)/Math.max(distance,.001))
      }
      const horizontal=(a.x-target.x)**2+(a.z-target.z)**2
      const supportY=direction?.stanceWidth?target.y-lift:target.y
      correction=Math.min(correction,supportY+Math.sqrt(Math.max(0,(reach-reserve)**2-horizontal))-a.y)
    }
    transferTime+=dt
    correction-=compression
    // The controller already supplies the vertical impact. Ease the pelvis
    // through one compression instead of stacking it with the clip's crouch.
    if(direction?.touchdown){
      const offset=direction.catchHeight-(hip.getWorldPosition(shift).y-y)
      correction=MathUtils.lerp(offset,correction,direction.catchRelease)
    }
    hipOffset=snap?correction:damp(hipOffset-rise,correction,20,dt)
    // Load quickly at contact, then release more slowly through toe-off.
    if(direction?.touchdown)hipOffset=MathUtils.lerp(correction,hipOffset,direction.catchRelease)
    if(direction?.stanceWidth)hipOffset=Math.min(hipOffset,correction+.004)
    else if(load)hipOffset=Math.min(hipOffset,correction+compression+.011)
    hipOffset=clamp(hipOffset,roof?-.65:-.32,roof?.48:.23)
    if(!needed&&Math.abs(hipOffset)<.0001)return
    active=true
    base.copy(hip.position)
    for(const layer of layers)layer.q.copy(layer.joint.quaternion)
    hip.getWorldPosition(shift)
    shift.add(balance)
    shift.y+=hipOffset
    hip.position.copy(hip.parent.worldToLocal(shift))
    for(const leg of legs){
      leg.a.y+=hipOffset;leg.b.y+=hipOffset;leg.c.y+=hipOffset
      if(alignment||leg.target.distanceToSquared(leg.c)>1e-9||leg.normal.y<.99999){
        const blend=capture&&!direction?.stanceWidth&&!moving&&!step.angle&&!roof
          ?Math.max(direction.settle??0,smoothstep(plantedBlend,0,.45),smoothstep(leg.target.distanceTo(leg.c),.002,.026)):1
        solve(leg,capture,direction?.stance?.kneeBias,direction?.stanceWidth?(leg===legs[0]?step.leftAngle:step.rightAngle):undefined,alignment*(fit?.pole??1))
        // The resting knee has a different bend plane. Fade into it
        // instead of discarding the pole on the last frame of a stop.
        if(blend<1){
          const start=leg===legs[0]?0:3
          for(let i=start;i<start+3;i++)layers[i].joint.quaternion.slerp(layers[i].q,1-blend)
        }
      }
    }
  }
  return {apply,anticipate,restore,reset}
}
