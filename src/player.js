import {loadLibraryModel,releaseLibraryModel} from './market/libraryImages.js'
import {fitHero} from './heroFit.js'
import {nativeClip} from './motion/library.js'
import {mountSupport} from './motion/mountSupport.js'
import {strideLayer} from './motion/matching.js'
import {ragdoll,contactFloor,fallShadow} from './ragdoll.js'
import {datum} from './capital/relief.js'
import {createMount,ridingPose} from './mount.js'
import {horseTransfer} from './riding.js'
import {MathUtils,CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {swimPose} from './swim.js'
import {footing,stationaryTurn,gatherDuration} from './footing.js'
import {animateHero,takeoffPose} from './heroAnimation.js'

const {smoothstep}=MathUtils

export function loadPlayer(withResidents=true){
  const url=new URL('./market/library/主角.glb',import.meta.url)
  const loader=new GLTFLoader()
  const acquired=[],controller=new AbortController()
  async function read(url){
    const asset=await loadLibraryModel(loader,url.href,{signal:controller.signal})
    if(controller.signal.aborted){
      releaseLibraryModel(asset)
      controller.signal.throwIfAborted()
    }
    acquired.push(asset)
    return asset
  }
  return Promise.all([
    read(url),loader.loadAsync(new URL('./mount.glb',import.meta.url).href),
    withResidents?read(new URL('./market/library/药铺伙计.glb',import.meta.url)):undefined
  ]).catch(error=>{
    controller.abort()
    for(const asset of acquired)releaseLibraryModel(asset)
    throw error
  })
}

export async function createPlayer(scene,{state,height,worldHeight,ridgeSupport,keys},onAvatar,assets=loadPlayer()){
  const [hero,horse,resident=hero]=await assets
  onAvatar?.(resident.scene,resident.animations)
  fitHero(hero)
  const mount=createMount(horse.scene,hero.scene)
  mount.root.visible=false
  const {scene:root,animations}=hero
  const rider=ridingPose(root)
  root.name='主角'
  root.scale.setScalar(1.86)
  root.traverse(o=>{
    if(o.isMesh)o.receiveShadow=true
    if(o.isSkinnedMesh)o.material.userData.courtHero=true
  })
  const pelvis=root.getObjectByName('Hip'),support=mountSupport(root)
  const standClip=nativeClip(animations,'idle')
  const motion=strideLayer(root,worldHeight),feet=footing(root,worldHeight,ridgeSupport)
  const swimmer=swimPose(root),animate=animateHero(root,animations),takeoff=takeoffPose(root)
  let changed=false
  // A moving silhouette would be frozen in the city's cached shadow maps.
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  const fade=ctx.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'#0009')
  fade.addColorStop(1,'#0000')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,64,64)
  const shadow=new Mesh(new PlaneGeometry(1.25,.96),new MeshBasicMaterial({
    map:new CanvasTexture(canvas),transparent:true,depthWrite:false
  }))
  shadow.rotation.x=-Math.PI/2
  const horseShadow=shadow.clone()
  horseShadow.scale.set(2.1,1.27,1)
  scene.add(root,shadow,mount.root,horseShadow)
  const idle={jumpId:0,air:false,flight:false,passive:true}
  let fall
  function topple(){
    if(fall||state.onPunt||state.swimming||state.ride||state.air||state.flight)return false
    state.thirdPerson=true
    const impulse=state.p.clone().set(-Math.sin(facing),.14,-Math.cos(facing)).multiplyScalar(2.9)
    fall=ragdoll(root,impulse,contactFloor(root.position,worldHeight),{standClip})
    state.ragdoll=true
    return true
  }
  function cancel(){
    fall?.stop()
    fall=null
    state.ragdoll=false
  }
  const pivot=stationaryTurn()
  const stride={side:0,back:0}
  let wasGrounded=false
  const seatPoint=state.p.clone(),hipPoint=seatPoint.clone()
  const transfer={}
  let previousRide=null,bank=0,lastSpeed=0,compression=0,bracing=false,blockedFor=0,clearFor=0,blockFacing=0
  const last=state.p.clone()
  let facing=-state.yaw
  function poseHorse(dt,ride,mounted,air){
    const horse=mount.root
    if(ride.mode==='leaving'){
      horse.position.set(ride.x,ride.y,ride.z)
      horse.rotation.y=Math.PI/2-ride.heading
    }else if(mounted){
      horse.position.copy(state.p)
      horse.rotation.y=root.rotation.y
    }else{
      horseTransfer(ride,transfer)
      const x=state.p.x+transfer.x,z=state.p.z+transfer.z
      horse.position.set(x,height(x,z,state.p.y,.42,2.45),z)
      horse.rotation.y=Math.PI/2-transfer.heading
    }
    horse.position.y+=datum(horse.position.x,horse.position.z)
    const saddle=mount.pose(dt,ride.speed,air,worldHeight,mounted?bank:0)
    ride.gait=saddle.gait
    horseShadow.position.copy(horse.position)
    horseShadow.position.y+=.045
    horseShadow.rotation.order='YXZ'
    horseShadow.rotation.y=horse.rotation.y
    horseShadow.visible=!air
    return saddle
  }
  function update(dt){
    const {p,air,flight,ride,departure}=state
    mount.root.visible=horseShadow.visible=!!(ride||departure)
    if(departure){
      poseHorse(dt,departure,false,false)
      mount.reins(0)
    }
    const dx=p.x-last.x,dz=p.z-last.z
    last.copy(p)
    const distance=Math.hypot(dx,dz)
    const warp=distance>dt*26+.01
    if(fall){
      if(!state.ragdoll||warp||ride||air||flight)cancel()
      else if(fall.update(dt)){
        // Ease the camera/controller anchor to the validated standing spot.
        // Travel ignores input while down. Do not report this as walking.
        if(fall.recovery){
          p.lerpVectors(fall.origin,fall.landing,smoothstep(fall.recovery,0,.8))
          p.y=worldHeight(p.x,p.z,p.y,.24,1.76)
          if(Math.abs(p.y-fall.origin.y)>.65)p.y=fall.origin.y
          p.y-=datum(p.x,p.z)
          last.copy(p)
        }
        root.visible=shadow.visible=state.thirdPerson
        state.action=root.userData.ragdoll==='recover'?'GetUp':'Ragdoll'
        fallShadow(shadow,fall)
        return
      }else{
        p.copy(root.position)
        p.y-=datum(p.x,p.z)
        last.copy(p)
        fall=null
        state.ragdoll=false
        feet.reset()
        changed=true
      }
    }
    const speed=warp||state.onPunt||!dt?0:distance/dt
    const onFoot=!ride&&!state.swimming
    // Foot IK plants against world-space terrain, not a moving deck.
    const grounded=onFoot&&!air&&!flight&&!state.immersion&&state.boatYaw===undefined
    const reset=changed||warp||!!ride!==!!previousRide
    const jumping=onFoot&&air&&!flight&&!state.glide&&!state.immersion
    // Do not turn solver recoil into another forward stride. Keep a
    // short dead band for contact chatter, but let a real sidestep through.
    const pressure=state.pressure??0
    // A blocked runner needs two footfalls to gather. Solver chatter must
    // not restart the run, but stepping away or turning is always allowed.
    const pivoting=keys?.has('KeyQ')||keys?.has('KeyE')
    const steering=state.inputFacing!==undefined
    const redirected=steering&&Math.cos(state.inputFacing-blockFacing)<.5
    if(!grounded||reset||pivoting||bracing&&pressure<.1&&redirected){
      bracing=false
    }else if(bracing){
      blockedFor+=dt
      clearFor=steering&&pressure<.16&&speed>.24?clearFor+dt:0
      if(clearFor>.045||speed>1.65||blockedFor>=gatherDuration&&pressure<.65)bracing=false
    }else if(pressure>.45&&(speed<.85||pressure>.9&&speed<1.65)){
      bracing=true
      blockFacing=state.contactFacing??facing
      blockedFor=clearFor=0
    }
    const nudged=grounded&&state.passivePush&&speed<.85
    const gaitSpeed=bracing||nudged?0:speed
    const standing=grounded&&!reset&&state.thirdPerson&&speed<.07
    const input=keys?Number(keys.has('KeyQ'))-Number(keys.has('KeyE')):0
    const step=pivot(dt,input,standing,reset||!grounded)
    const previousFacing=facing
    // Walking sideways or backing away keeps the view-facing posture.
    // Sprinting still turns the whole body into the direction of travel.
    const walk=(grounded||jumping)&&state.thirdPerson&&gaitSpeed>.07&&speed<1.4&&keys&&
      !keys.has('ShiftLeft')&&!keys.has('ShiftRight')&&!state.pressure
    const lateralSpeed=walk?(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw))/distance:0
    const along=walk?(dx*Math.sin(state.yaw)-dz*Math.cos(state.yaw))/distance:1
    const strafe=walk&&(along<-.45||Math.abs(lateralSpeed)>.65)
    if(ride&&ride.mode!=='riding')facing=-ride.yaw
    else if(ride&&Number.isFinite(ride.heading))facing=-ride.heading
    else if(state.boatYaw!==undefined)facing=-state.boatYaw
    else if(warp)facing=-state.yaw
    else if(step.angle)facing+=step.angle
    else if(!bracing&&!nudged&&(state.pressure||speed>.07)){
      const delta=(state.pressure?state.contactFacing:strafe?-state.yaw:Math.atan2(-dx,-dz))-facing
      const angle=Math.atan2(Math.sin(delta),Math.cos(delta))
      const limit=dt*(speed>2?10:13)
      facing+=MathUtils.clamp(angle*(1-Math.exp(-dt*21)),-limit,limit)
    }
    const aligned=strafe?Math.max(0,Math.cos(facing+state.yaw)):0
    stride.side=reset?0:MathUtils.damp(stride.side,lateralSpeed*aligned,13,dt)
    stride.back=reset?0:MathUtils.damp(stride.back,along<-.45?aligned:0,13,dt)
    root.position.copy(p)
    root.position.y+=datum(p.x,p.z)
    // The uploaded rig faces +X. The city uses -Z for forward.
    root.rotation.x=root.rotation.z=0
    root.rotation.y=facing+Math.PI/2
    root.visible=state.thirdPerson&&(state.boatYaw===undefined||state.cameraDistance>.65)
    shadow.visible=root.visible&&!air&&!flight
    shadow.position.copy(root.position)
    shadow.position.y+=.045
    const airborne=jumping&&root.visible&&!reset
    if(airborne&&wasGrounded)takeoff.capture()
    wasGrounded=grounded&&root.visible
    takeoff.restore()
    feet.restore()
    motion.restore()
    swimmer.restore()
    rider.restore()
    const mounted=ride?.mode==='riding'
    const turn=dt>0&&!reset&&!state.onPunt?(facing-previousFacing)/dt:0
    state.action=animate(dt,ride?idle:state,onFoot?gaitSpeed:0,reset,turn,step.look,stride)
    if(!grounded||reset||!root.visible){
      feet.reset()
      compression=0
    }else{
      const braking=Math.max(0,lastSpeed-gaitSpeed)
      const landing=smoothstep(state.landingSpeed??0,5,24)
      compression=Math.min(.135,compression*Math.exp(-dt*10)+braking*.012+landing*.13)
    }
    // A quick reversal can pass through idle for just one frame, even
    // without a collision. Keep the foot handoff through that whole turn.
    stride.gather=lastSpeed>.07&&gaitSpeed<=.07||
      lastSpeed>1.45&&gaitSpeed<=1.45&&lastSpeed-gaitSpeed>8*dt
    lastSpeed=grounded?gaitSpeed:0
    if(grounded&&root.visible&&!reset&&!strafe&&!bracing&&!step.angle)motion.apply(dt,gaitSpeed)
    else motion.reset()
    takeoff.apply(dt,airborne)
    if(grounded&&root.visible){
      feet.apply(dt,step,gaitSpeed,compression,stride,bracing)
      if(step.angle)state.action=step.angle>0?'Turn_Left':'Turn_Right'
    }
    if(!ride&&state.immersion){
      swimmer.apply(state,animate.swimWeight)
      shadow.visible=false
      if(state.swimming)state.action=state.swimSpeed>.08?'Swim':'TreadWater'
    }
    changed=false
    previousRide=ride
    bank=mounted?MathUtils.damp(bank,MathUtils.clamp(-turn*speed*.009,-.15,.15),8,dt):0
    if(!ride){
      if(state.hardLanding){
        state.hardLanding=false
        if(state.thirdPerson&&!warp)topple()
      }
      return
    }
    const {seat,side,mode}=ride
    if(mounted){
      ride.heading=-facing
      ride.speed=speed
    }
    const horse=mount.root
    const saddle=poseHorse(dt,ride,mounted,air)
    shadow.visible=shadow.visible&&seat<.28
    if(seat>0){
      rider.apply(seat,side)
      const brace=smoothstep(seat,0,.23),rise=smoothstep(seat,.22,.62)
      const settle=smoothstep(seat,.69,.96)
      const lean=.38*brace-.38*settle+(saddle.lean-.38*saddle.pitch)*settle
      root.position.y+=-.061*brace+1.05*rise-.233*settle+saddle.bob*rise
      root.rotation.order='YXZ'
      // Turn toward the saddle before stepping up. Unwind as the free
      // leg passes behind the rider, independent of the horse's heading.
      root.rotation.y-=side*1.37*smoothstep(seat,0,.2)*(1-smoothstep(seat,.24,.55))
      root.rotation.z=-lean
      const roll=side*.22*smoothstep(seat,.21,.43)*(1-smoothstep(seat,.43,.76))
      root.rotation.x=roll+bank*settle
      root.position.x-=Math.sin(root.rotation.y)*Math.sin(roll)*.88
      root.position.z-=Math.cos(root.rotation.y)*Math.sin(roll)*.88
      // Pivot the forward lean at the hips, keeping the seat on the saddle.
      root.position.x-=Math.cos(root.rotation.y)*Math.sin(lean)*.88
      root.position.z+=Math.sin(root.rotation.y)*Math.sin(lean)*.88
      // Blend from the authored mounting arc onto the pad. Cancel the
      // idle clip's hip drift in all axes after leaning and cornering.
      if(settle){
        mount.back.localToWorld(seatPoint.copy(saddle.seat))
        pelvis.getWorldPosition(hipPoint)
        root.position.addScaledVector(seatPoint.sub(hipPoint),settle)
      }
      if(!mounted){
        if(mode==='dismounting'){
          const catchWeight=smoothstep(seat,0,.12)*(1-smoothstep(seat,.12,.28))
          root.position.y-=.073*catchWeight
        }
        support(horse,seat,side,worldHeight)
      }
      state.action=mounted?(speed>.15?'Ride_Run':'Ride_Idle'):'Mount'
    }
    mount.reins(smoothstep(seat,.08,.32))
  }
  update.walkingRoot=()=>root.visible&&!fall&&!state.ride&&!state.flight&&
    !state.air&&!state.swimming&&state.p.y<.18?root:null
  update.activeFall=()=>fall
  update.topple=topple
  return update
}
