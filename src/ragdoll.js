import {sampleMotion,armMotion} from './motion/pose.js'
import {swingArc} from './motion/footTarget.js'
import {impactPose,standingPose,gripProps} from './impactPose.js'
import {Vector3,Quaternion,Matrix4,MathUtils} from 'three'

const step=1/90
const {smoothstep,clamp}=MathUtils
const vec=()=>new Vector3()
const location=bone=>bone.getWorldPosition(vec())
const mid=(a,b)=>a.clone().lerp(b,.5)

// Position-based dynamics. A tetrahedral frame couples shoulders and hips,
// with independent head, elbow, wrist, knee and ankle contacts. All lengths
// and initial directions come from the actual pose at the instant of impact.
export function ragdoll(root,impulse,floor,{tryStep=false,standClip,normal,height}={}){
  const pose=impactPose(root)
  const {origin,rest,hip,size,up,lateral,forward,bones,local,spine,head,
    restore,turn,aim,solve,plant}=pose
  const stance=standClip?standingPose(root,standClip):pose
  const props=gripProps(root)
  const soles=stance.soles??[2,8].map(i=>bones[i].getWorldQuaternion(new Quaternion()))
  const p=rest.map(v=>v.clone())
  const display=rest.map(v=>v.clone())
  const radii=[.128,.085,.075,.135,.08,.068,.128,.085,.075,.135,.08,.068,.148,.162]
    .map(r=>r*size)
  const weight=[.61,.26,.05,1,.78,.48,.61,.26,.05,1,.78,.48,1.13,.81]
  const prev=p.map((v,i)=>v.clone().addScaledVector(impulse,-step*weight[i]*size))
  let load=smoothstep(impulse.length(),3,4.95)
  let quiet=0,settle=Infinity,rise=Infinity,duration=Infinity
  const x=vec(),y=vec(),z=vec(),matrix=new Matrix4()
  function frame(points){
    x.subVectors(points[3],points[9]).normalize()
    y.addVectors(points[3],points[9]).sub(points[0]).sub(points[6]).normalize()
    z.crossVectors(x,y).normalize()
    x.crossVectors(y,z)
    return new Quaternion().setFromRotationMatrix(matrix.makeBasis(x,y,z))
  }
  const inverse=frame(rest).invert()
  let sidewaysFall=smoothstep(Math.abs(impulse.clone().normalize().dot(lateral)),.48,.92)
  const forwardFall=clamp(impulse.dot(forward)/2.9,0,1)
  const seated=root.userData.neighbour==='young-priestess'
  // A runner gives the unweighted leg time for a short catch step.
  // Seed its motion in the physical pose so the same contacts, joint
  // limits and gravity take over as soon as balance is lost.
  if(tryStep&&!seated){
    const across=impulse.dot(lateral)
    const lead=Math.abs(across)>.9?(across>0?0:6):(rest[2].y>rest[8].y?0:6)
    prev[lead+1].addScaledVector(impulse,-.47*step*size)
    prev[lead+2].addScaledVector(impulse,-.56*step*size)
    prev[lead+2].y-=.72*step*size
  }
  for(const a of [0,6]){
    const sign=a===0?1:-1
    prev[a+4].addScaledVector(lateral,-sign*.54*step*size)
    // Hands reach ahead on a forward fall. On a backwards fall they
    // spread to the sides instead of following the hips underneath.
    prev[a+5].addScaledVector(lateral,-sign*.88*step*size)
      .addScaledVector(forward,-forwardFall*2.45*step*size)
  }
  if(normal){
    const side=normal.dot(lateral),high=smoothstep((height??1.07)/size,.78,1.32)
    // A glance at shoulder level introduces torque without adding any
    // centre-of-mass velocity to the two shoulder particles.
    for(const i of [0,6]){
      const torque=(i===0?-1:1)*side*step*size
      prev[i+3].addScaledVector(impulse,torque*(.14+.26*high))
      prev[i].addScaledVector(impulse,torque*.17*(1-high))
    }
  }
  const links=[]
  function link(a,b,min=1,max=min){
    const length=p[a].distanceTo(p[b])
    links.push([a,b,length*min,length*max])
  }
  const torso=[0,6,3,9,13]
  for(const [i,a] of torso.entries())for(const b of torso.slice(i+1))link(a,b)
  for(const k of [0,6]){
    link(k,k+1)
    link(k+1,k+2)
    link(k+3,k+4)
    link(k+4,k+5)
    link(k+3,12)
    // Limit compression at knees and elbows and lateral swing at the hips.
    link(k,k+2,.74,1.12)
    link(k+3,k+5,.62,1.48)
    link(k+1,k+3,.68,1.1)
    // The leg must stay below the rib cage as the torso rolls onto a side.
    const reach=rest[k+3].distanceTo(rest[k])+rest[k].distanceTo(rest[k+1])+rest[k+1].distanceTo(rest[k+2])
    links.push([k+3,k+2,reach*.71,reach])
    link(k+4,13,.73,1.65)
    link(k+5,13,.55,2.35)
  }
  // Keep a long running stride from becoming the permissible sideways
  // separation of two resting legs.
  links.push([1,7,.11*size,.61*size],[2,8,.13*size,1.02*size])
  link(13,12,.97,1.015)
  const delta=vec(),velocity=vec(),contact=[]
  // Short lived, force-limited joint motors. While a foot can carry
  // the projected pelvis, resist the tilt. Let go as support is lost.
  // Shoulder drives reach ahead of the chest, then relax on contact.
  const balance=vec(),drive=vec(),error=vec(),relative=vec()
  const horizontal=impulse.clone().setY(0).normalize()
  function muscle(a,b,target,gain){
    error.subVectors(p[b],p[a])
    relative.subVectors(prev[b],prev[a]).sub(error)
    error.subVectors(target,error).multiplyScalar(62*step*step)
      .addScaledVector(relative,8*step).clampLength(0,step*step*12*size)
    p[b].addScaledVector(error,gain)
    p[a].addScaledVector(error,-gain)
  }
  function brace(time){
    if(time>.49||seated)return
    balance.addVectors(p[0],p[6]).multiplyScalar(.5)
    let support=0
    for(const a of [0,6]){
      const foot=p[a+2]
      const gap=foot.y-contact[a+2]
      const reach=Math.hypot(balance.x-foot.x,balance.z-foot.z)/size
      support=Math.max(support,(1-smoothstep(gap,.01,.13))*(1-smoothstep(reach,.16,.43)))
    }
    const strength=support*(1-smoothstep(time,.07,.32))*(1-.65*load)
    for(const a of [0,6]){
      muscle(a,a+3,drive.subVectors(rest[a+3],rest[a]),strength*.64)
      const hand=p[a+5]
      const free=smoothstep(hand.y-contact[a+5],0,.15)
      drive.copy(horizontal).multiplyScalar(.32*size).addScaledVector(lateral,(a?-.12:.12)*size)
      drive.y=-.43*size
      muscle(a+3,a+5,drive,free*.48*(1-smoothstep(time,.22,.49)))
    }
  }
  function integrate(time){
    const relax=smoothstep(time,.06,.42)
    const drag=.991-.104*smoothstep(time,.31,.59)
    for(const [i,v] of p.entries()){
      velocity.subVectors(v,prev[i]).multiplyScalar(drag).clampLength(0,step*5.1)
      // Contact can transfer the upper body's momentum into the feet. A
      // relaxed leg shouldn't kick back upwards faster than it came down.
      if(i===2||i===8)velocity.y=Math.min(velocity.y,step*.92)
      prev[i].copy(v)
      v.add(velocity)
      v.y-=9.81*step*step
      contact[i]=floor(v.x,v.z)+radii[i]
    }
    brace(time)
    for(let n=0;n<12;n++){
      for(const [a,b,min,max] of links){
        delta.subVectors(p[b],p[a])
        const d=delta.length()
        if(d<1e-7||d>=min&&d<=max)continue
        delta.multiplyScalar(.5*(1-clamp(d,min,max)/d))
        p[a].add(delta)
        p[b].sub(delta)
      }
      // A knee flexes forwards relative to the hip-to-ankle line.
      frame(p)
      for(const a of [0,6]){
        const side=a===0?1:-1
        const spread=delta.subVectors(p[a+2],p[a]).dot(x)*side
        const limit=.19*size
        // Apply equal and opposite corrections. Moving just the ankle or
        // knee here adds momentum every iteration and launches side falls.
        const pull=side*relax*(clamp(spread,-.06*size,limit)-spread)*.075*(1-x.y*x.y)
        p[a+2].addScaledVector(x,pull)
        p[a].addScaledVector(x,-pull)
        delta.addVectors(p[a],p[a+2]).multiplyScalar(.5).sub(p[a+1])
        const sideways=delta.dot(x)
        const back=Math.max(0,delta.dot(z)-.012*size)
        delta.copy(x).multiplyScalar((sideways-clamp(sideways,-.055*size,.055*size))*.22)
          .addScaledVector(z,back*.34)
        p[a+1].add(delta)
        p[a].addScaledVector(delta,-.5)
        p[a+2].addScaledVector(delta,-.5)
      }
      for(const [i,v] of p.entries()){
        if(v.y<contact[i])v.y=contact[i]
        if(n%4===3)floor.confine?.(v,prev[i],radii[i])
      }
    }
    let energy=0
    for(const [i,v] of p.entries()){
      if(v.y<=contact[i]+.0001)prev[i].lerp(v,.56)
      energy+=v.distanceToSquared(prev[i])
    }
    const supported=p[13].y-contact[13]<.16*size||p[12].y-contact[12]<.12*size
    quiet=supported&&energy<p.length*(step*.26*size)**2?quiet+step:0
    if(time>=1.48||time>=1.18&&quiet>.105){
      settle=time
      rise=Math.max(1.62,settle+.17)+load*.19
    }
  }

  const q=new Quaternion(),parent=new Quaternion(),identity=new Quaternion()
  const surfaces=[]
  root.traverse(o=>{
    if(o.isMesh&&!o.userData.handheld)surfaces.push(o)
  })
  // The authored hats, skirts and baskets can extend past the joint radii.
  // Bound the work on dense scans, and measure in deformed world space.
  function fitSurface(weight){
    root.updateMatrixWorld(true)
    let lift=-Infinity
    for(const mesh of surfaces){
      const count=mesh.geometry.attributes.position.count
      const stride=Math.max(1,Math.ceil(count/800))
      for(let i=0;i<count;i+=stride){
        mesh.getVertexPosition(i,delta).applyMatrix4(mesh.matrixWorld)
        lift=Math.max(lift,floor(delta.x,delta.z)-delta.y)
      }
    }
    root.position.y+=clamp(lift+.008,-.35,.88)*smoothstep(weight,0,.28)
  }
  // The standing pose is local. Its world anchor belongs to the landing.
  const landing=origin.clone(),offset=vec()
  const center=origin.clone(),skull=vec(),safe=vec()
  // Mirror displayed joints, including the IK recovery, in the street
  // contact world. The main capsule already covers the torso.
  const parts=[12,0,6,1,7,2,8,4,10,5,11].map(index=>({
    index,point:rest[index].clone(),radius:radii[index]
  }))
  function groundPose(weight){
    // Damping can leave the displayed head a little ahead of its
    // constrained particle. Keep the rendered pose on the same wall side.
    if(floor.confine){
      head.getWorldPosition(skull)
      safe.copy(skull)
      floor.confine(safe,origin,.13*size)
      root.position.x+=(safe.x-skull.x)*weight
      root.position.z+=(safe.z-skull.z)*weight
    }
    fitSurface(weight)
    props?.fit(floor)
    // Track the visible torso through the hand-off from simulation to IK.
    center.copy(location(bones[0])).lerp(location(bones[9]),.5)
    const standing=down?landing:origin
    center.lerp(standing,smoothstep(center.y-floor(center.x,center.z),.35,1.06))
    center.y=floor(center.x,center.z)+.032
    for(const part of parts)bones[part.index].getWorldPosition(part.point)
  }
  function place(swing,pivot,base=hip){
    root.position.sub(base).applyQuaternion(swing).add(pivot)
    root.quaternion.premultiply(swing)
  }
  // Impact impulses arrive at the fixed physics rate. Limit angular speed
  // at the output so an abrupt change of hinge plane cannot snap a joint.
  const filtered=local.map(q=>q.clone())
  const torsoRotation=new Quaternion()
  function damp(dt){
    for(let i=0;i<bones.length;i++){
      if(down&&(i===2||i===8))continue
      const joint=bones[i].quaternion
      const speed=i===0||i===6?7:12
      filtered[i].rotateTowards(joint,dt*speed)
      joint.copy(filtered[i])
    }
  }
  function fallPose(time,dt){
    restore()
    // A shoulder hitting first may flip the plane of the four torso
    // points. Preserve the tilt but limit twist about the spine.
    // Interpolate the 90 Hz states instead of alternating one and two
    // physics ticks per frame on a 60 Hz display.
    const alpha=time>=settle?1:clamp(time/step-ticks,0,1)
    display.forEach((v,i)=>v.lerpVectors(prev[i],p[i],alpha))
    const physical=frame(display).multiply(inverse)
    const tilt=q.setFromUnitVectors(up,y).rotateTowards(physical,.48)
    // Once the weight has landed, let the hips and chest share the
    // surface. Use the local grade rather than levelling to world zero.
    // A shoulder or head resting against a wall cannot lie flat.
    const headHeight=display[12].y-floor(display[12].x,display[12].z)
    const restWeight=smoothstep(time,.56,1.16)*(1-smoothstep(headHeight,.28*size,.58*size))
    const axis=up.clone().applyQuaternion(tilt)
    const level=axis.clone().setY(0).normalize()
    const base=mid(display[0],display[6])
    level.y=floor(base.x+level.x,base.z+level.z)-floor(base.x,base.z)
    tilt.premultiply(new Quaternion().setFromUnitVectors(axis,level.normalize()).slerp(identity,1-restWeight))
    const prone=smoothstep(-forward.clone().applyQuaternion(tilt).y,.13,.48)
    const settleFront=prone*smoothstep(time,.48,1.06)
    const swing=torsoRotation.rotateTowards(tilt,dt*5.5)
    place(swing,mid(display[0],display[6]))
    const brace=smoothstep(time,.025,.3)*(1-smoothstep(time,.43,.88))
    if(spine)turn(spine,.17*brace)
    for(const a of [0,6]){
      for(const i of [a,a+1,a+3,a+4]){
        aim(i,delta.subVectors(display[i+1],display[i]),i===a?1.58:2.05)
      }
    }
    // A limb folded under the chest can otherwise lever the entire body
    // off the floor. Relax the supporting elbow and knee after the impact.
    const roll=sidewaysFall*(1-prone)*smoothstep(time,.46,1.13)
    const lowSide=lateral.clone().applyQuaternion(swing).y
    const onSide=smoothstep(Math.abs(lowSide),.6,.89)*restWeight
    if(!seated&&(roll>0||settleFront>0||onSide>0)){
      const rear=level.setY(0).normalize().negate()
      const across=vec().set(-rear.z,0,rear.x)
      function relax(i,direction,amount){
        const bent=bones[i].quaternion.clone()
        bones[i].quaternion.copy(local[i])
        aim(i,direction,2.35)
        bones[i].quaternion.slerp(bent,1-amount)
      }
      for(const a of [0,6]){
        const sign=a===0?1:-1
        if(settleFront>0){
          const leg=rear.clone().addScaledVector(across,sign*.11)
          relax(a,leg.setY(-.14),settleFront)
          relax(a+1,leg.setY(.06),settleFront)
          turn(bones[a+2],.95*settleFront)
          const arm=across.clone().multiplyScalar(sign).addScaledVector(rear,.38)
          relax(a+3,arm.setY(-.24),settleFront)
          relax(a+4,rear.clone().negate(),settleFront)
        }
        if(roll>0){
          const out=across.clone().multiplyScalar(-sign)
          const bend=sign*horizontal.dot(lateral)>0?.12:.53
          const leg=rear.clone().addScaledVector(out,.18)
          relax(a,leg.setY(bend),roll)
          relax(a+1,leg.setY(-bend-.13),roll)
          relax(a+3,out.clone().addScaledVector(rear,.92).setY(-.21),roll)
          relax(a+4,rear.clone().addScaledVector(out,.28),roll)
        }
        if(onSide>0&&sign*lowSide<0){
          // Bring the lower arm out from under the ribs, in front of the face.
          const reach=forward.clone().applyQuaternion(swing).setY(0).normalize()
          relax(a+3,reach.clone().addScaledVector(rear,.25).setY(.09),onSide)
          relax(a+4,reach.addScaledVector(rear,-1.6).setY(.11),onSide)
        }
      }
    }
    const neck=delta.subVectors(display[12],mid(display[3],display[9])).normalize()
    q.setFromUnitVectors(up.clone().applyQuaternion(swing),neck)
    q.rotateTowards(identity,Math.max(0,q.angleTo(identity)-.35))
    head.parent.getWorldQuaternion(parent).invert()
    head.quaternion.premultiply(q.premultiply(parent).multiply(parent.invert()))
    turn(head,.24*brace)
    const backward=smoothstep(-horizontal.dot(forward),.42,.91)
    if(backward&&!seated&&time<.72){
      armMotion(pose,sampleMotion('back',time/.83),
        backward*.58*smoothstep(time,0,.16)*(1-smoothstep(time,.32,.72)))
    }
    damp(dt)
    groundPose(smoothstep(time,0,.085))
  }

  // Capture the last physical pose once. Classify by the *landed* chest
  // normal, since a lateral impulse may roll the actor onto either side.
  let down
  function capture(){
    const swing=torsoRotation.clone()
    const facing=forward.clone().applyQuaternion(swing).y
    const front=facing<-.38,side=Math.abs(facing)<=.38
    const support=lateral.clone().applyQuaternion(swing).y<0?0:6
    const pivot=mid(location(bones[0]),location(bones[6]))
    // Move the standing frame only as far as a full capsule can travel.
    // Use the displayed hip after damping and ground correction.
    landing.copy(origin)
    if(!seated){
      landing.add(pivot).sub(hip)
      landing.y=origin.y
      if(floor.stand)floor.stand(landing,root.userData.kind==='child'?.215:.29)
      else landing.y=floor(landing.x,landing.z)
    }
    offset.subVectors(landing,origin)
    const feet=[location(bones[2]),location(bones[8])]
    return {swing,front,side,support,pivot,feet,
      soles:[2,8].map(i=>bones[i].getWorldQuaternion(new Quaternion())),
      angles:bones.map(b=>b.quaternion.clone())}
  }

  function recoveryPose(t){
    // Use a balanced reference for both planted feet and the exit pose.
    // The hit pose still drives the physical phase and any later re-strike.
    const {restore,rest,local,hip,solve,plant,turn,forward,lateral}=stance
    restore()
    stance.apply?.(smoothstep(t,0,.31))
    const {front,side,support}=down
    const phase=(start,end)=>smoothstep(t,start,end)
    const prop=phase(0,front?.45:.51)
    const drive=phase(.27,.75),extend=phase(.55,1)
    const effort=prop*(1-extend)
    // Raise shoulders first. Push up from the palms when prone, or curl
    // forward over the planted foot from a seated / side-supported pose.
    const clip=!front&&!side&&!seated?sampleMotion('rise',t):null
    const swing=down.swing.clone().slerp(identity,prop)
    const pitch=seated?0:front?1.37-.55*phase(.36,.62):side?.67:.5
    swing.premultiply(q.setFromAxisAngle(lateral,pitch*effort))
    const standing=hip.clone().add(offset)
    const pivot=down.pivot.clone().lerp(standing,phase(.13,.86))
    let lift=.1*prop+.37*drive+.53*extend
    if(clip){
      // Follow the recorded sit-up, retaining both physical end poses.
      const height=clamp(((clip[0].y+clip[6].y)*.5-.096)/.84,0,1)
      lift=MathUtils.lerp(lift,height,.56*effort)
      const sideways=(clip[0].x+clip[6].x)*.5
      pivot.addScaledVector(lateral,sideways*size*effort)
    }
    pivot.y=MathUtils.lerp(down.pivot.y,standing.y,lift)
    pivot.addScaledVector(forward,-.095*size*effort)
    if(front)pivot.y+=.11*size*effort
    place(swing,pivot,mid(location(bones[0]),location(bones[6])))
    if(spine)turn(spine,(front?.025:.24)*phase(.01,.3)*(1-extend))
    head.quaternion.slerp(down.angles[12],1-prop)
    turn(head,(front?-.36:.31)*phase(0,.25)*(1-phase(.32,.78)))
    for(const a of [0,6]){
      const sign=a===0?1:-1
      const leading=a!==support
      const foot=rest[a+2].clone().add(offset)
      const ankle=clamp(foot.y-landing.y,.04*size,.084*size)
      foot.y=floor(foot.x,foot.z)+ankle
      const gather=leading?phase(.12,.5):phase(.29,.64)
      const start=down.feet[a/6]
      const target=start.clone().lerp(foot,gather)
      const lift=front?swingArc(gather):Math.sin(Math.PI*gather)
      const arc=clamp(start.distanceTo(foot)*.21,.075*size,.16*size)
      target.y=Math.max(target.y,floor(target.x,target.z)+ankle)+arc*lift
      plant(a,target,.012,front?0:.36*(1-phase(.34,.68)))
      // Keep a supporting wrist down through the weight transfer. The
      // other arm can reach forward for balance on a back or side rise.
      const push=front||!leading
      const hand=down.pivot.clone().addScaledVector(lateral,sign*.30*size)
        .addScaledVector(forward,(front?.25:-.08)*size)
      hand.y=floor(hand.x,hand.z)+.068*size
      const balance=standing.clone().addScaledVector(forward,.34*size)
        .addScaledVector(lateral,sign*.26*size)
      balance.y=location(bones[a+3]).y-.22*size
      hand.lerp(balance,push?phase(.36,.71):phase(.03,.39))
      const pole=lateral.clone().multiplyScalar(sign*.8).addScaledVector(forward,-1)
      pole.y=-.55
      solve(a+3,hand,pole)
      // Flex the wrist on contact instead of balancing on the fingertips.
      if(push)turn(bones[a+5],(front?-.68:1.03)*(1-phase(.3,.59)))
      // Transfer the weight before releasing the planted ankles.
      const footRelease=rest[a+2].y-origin.y>.11?.68:.87
      for(let i=a;i<a+6;i++){
        const release=i<a+3?phase(footRelease,1):phase(.62,1)
        bones[i].quaternion.slerp(local[i],release)
      }
    }
    if(clip)armMotion(stance,clip,.72*phase(.08,.32)*(1-phase(.62,.96)))
  }
  // Pick one fixed support pose before interpolating. Blending a constantly
  // changing IK solution against the fallen pose can cross 180 degrees and
  // reverse a wrist or ankle halfway through the motion.
  const catchAt=.31
  function stand(t,dt){
    if(t<catchAt&&!down.catch){
      recoveryPose(catchAt)
      down.catch=bones.map(b=>b.quaternion.clone())
    }
    recoveryPose(t)
    for(let i=0;i<12;i++){
      const joint=bones[i].quaternion
      if(t<catchAt)joint.copy(down.angles[i]).slerp(down.catch[i],smoothstep(t,0,catchAt))
      if(seated)joint.slerp(local[i],.72*smoothstep(t,0,catchAt))
    }
    damp(dt)
    // Keep the ankle orientation independent of the folding knee. A toe
    // trapped under the shin would lever the entire character off the floor.
    for(const a of [0,6]){
      const ankle=bones[a+2]
      const flat=down.front?smoothstep(t,.045,.34):smoothstep(t,0,.24)
      const sole=down.soles[a/6].clone().slerp(soles[a/6],flat)
      ankle.parent.getWorldQuaternion(parent).invert()
      ankle.quaternion.copy(parent).multiply(sole)
      filtered[a+2].rotateTowards(ankle.quaternion,dt*13.5)
      ankle.quaternion.copy(filtered[a+2])
    }
    groundPose(1-smoothstep(t,.55,1))
  }

  let elapsed=0,ticks=0,recovery=0
  root.userData.ragdoll='fall'
  function stop(completed=false){
    props?.release()
    stance.apply?.(0)
    restore()
    if(completed&&down)root.position.copy(landing)
    delete root.userData.ragdoll
  }
  // A new impact can interrupt a rise. Seed positions from what is
  // actually on screen, preserving local bone axes but discarding the old landing.
  function strike(hit){
    if(elapsed<.24||hit.impulse.length()<1.25)return false
    const kick=hit.impulse
    horizontal.copy(kick).setY(0).normalize()
    sidewaysFall=smoothstep(Math.abs(horizontal.dot(lateral)),.48,.92)
    load=smoothstep(kick.length(),2.3,4.95)
    for(let i=0;i<bones.length;i++){
      bones[i].getWorldPosition(p[i])
      filtered[i].copy(bones[i].quaternion)
    }
    p[13].addVectors(p[0],p[6]).add(p[3]).add(p[9]).multiplyScalar(.25)
    frame(p)
    p[12].addScaledVector(y,.105*size)
    for(const [i,v] of p.entries()){
      const localKick=i===hit.joint?.66:0
      prev[i].copy(v).addScaledVector(kick,-step*(weight[i]*.78+localKick)*size)
    }
    stance.apply?.(0)
    elapsed=ticks=recovery=quiet=0
    down=null
    landing.copy(origin)
    offset.setScalar(0)
    settle=rise=duration=Infinity
    root.userData.ragdoll='fall'
    return true
  }
  function update(dt){
    elapsed+=dt
    if(elapsed>=duration){recovery=1;stop(true);return false}
    while((ticks+1)*step<=Math.min(elapsed,settle)+1e-9)integrate(++ticks*step)
    const target=Math.min(elapsed,settle)
    root.userData.ragdoll=elapsed>=rise?'recover':elapsed>=settle?'down':'fall'
    if(!down){
      fallPose(target,dt)
      if(elapsed>=settle){
        down=capture()
        const effort=down.front?.06:down.side?.035:0
        duration=rise+1.27+effort+load*.09
        if(elapsed>=duration){recovery=1;stop(true);return false}
      }
    }
    if(elapsed>rise){
      recovery=(elapsed-rise)/(duration-rise)
      stand(recovery,dt)
    }
    return true
  }
  return {update,stop,strike,parts,points:p,origin,landing,center,elbows:[bones[4],bones[10]],restElbows:[rest[4],rest[10]],get recovery(){return recovery}}
}

// Follow the local street or bridge grade without snapping to the roof of
// a nearby stall. A cached contact grid avoids querying city lots per solver
// iteration and is discarded as soon as this actor gets up.
export function contactFloor(origin,height){
  const {x,y,z}=origin,cache=new Map()
  function sample(i,j){
    const key=i*4096+j
    if(!cache.has(key)){
      const h=height(x+i*.32,z+j*.32,y,.04,.25)
      cache.set(key,Math.abs(h-y)<.65?h:y)
    }
    return cache.get(key)
  }
  function floor(u,v){
    const a=(u-x)/.32,b=(v-z)/.32,i=Math.floor(a),j=Math.floor(b)
    return MathUtils.lerp(MathUtils.lerp(sample(i,j),sample(i+1,j),a-i),
      MathUtils.lerp(sample(i,j+1),sample(i+1,j+1),a-i),b-j)
  }
  // The supporting surface deliberately ignores high obstacles. Keep
  // their sides as contacts too, so a falling torso cannot pass through
  // a wall or counter. Cache small cells only for the life of this fall.
  const sides=new Map()
  function solid(u,v,bottom){
    const i=Math.round((u-x)*16),j=Math.round((v-z)*16)
    const key=i*4096+j
    if(!sides.has(key))sides.set(key,height(x+i/16,z+j/16,y,.11,.46))
    const top=sides.get(key)
    return top>y+.45&&top>bottom
  }
  floor.confine=(point,old,radius)=>{
    const bottom=point.y-radius
    if(!solid(point.x,point.z,bottom)||solid(old.x,old.z,bottom))return
    // The visual pose and recovery steps can span several cells. Keep
    // the last clear point instead of snapping all the way to the origin.
    if(Math.abs(point.x-old.x)+Math.abs(point.z-old.z)>.12){
      let lo=0,hi=1
      for(let k=0;k<7;k++){
        const u=(lo+hi)*.5
        if(solid(old.x+(point.x-old.x)*u,old.z+(point.z-old.z)*u,bottom))hi=u
        else lo=u
      }
      point.x=old.x+(point.x-old.x)*lo
      point.z=old.z+(point.z-old.z)*lo
      return
    }
    // Preserve tangential motion at a glancing contact.
    if(!solid(old.x,point.z,bottom))point.x=old.x
    else if(!solid(point.x,old.z,bottom))point.z=old.z
    else{point.x=old.x;point.z=old.z}
  }
  floor.stand=(point,radius)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(point.x-x,point.z-z)/.1))
    const dx=(point.x-x)/n,dz=(point.z-z)/n
    point.set(x,y,z)
    let last=y
    for(let i=1;i<=n;i++){
      const u=x+dx*i,v=z+dz*i
      const h=height(u,v,last,radius,1.76)
      if(!Number.isFinite(h)||Math.abs(h-last)>.24||Math.abs(h-floor(u,v))>.21)break
      point.set(u,h,v)
      last=h
    }
  }
  return floor
}

export function fallShadow(patch,fall){
  patch.position.copy(fall.center)
}
