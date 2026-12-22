import motion from './mountMotion.json' with {type:'json'}
import {BufferGeometry,Float32BufferAttribute,Group,MathUtils,Mesh,MeshStandardMaterial,Quaternion,SphereGeometry,Vector3} from 'three'

const {PI,sin,cos}=Math
const {smoothstep,lerp}=MathUtils
const axisY=new Vector3(0,1,0),axisZ=new Vector3(0,0,1)
const point=o=>o.getWorldPosition(new Vector3())

// Convert a rotation about the horse's lateral axis to each joint's bind space.
function hinge(root,name,axis=axisZ){
  const joint=root.getObjectByName(name)
  const rest=joint.quaternion.clone()
  const local=axis.clone().applyQuaternion(joint.getWorldQuaternion(new Quaternion()).invert())
  const rotation=new Quaternion()
  return angle=>joint.quaternion.copy(rest).multiply(rotation.setFromAxisAngle(local,angle))
}

// Sample periodic tracks across the last/first key as well as within the clip.
function sample(frames,phase,out){
  const n=frames.length,u=phase*n,i=Math.floor(u),t=u-i
  const a=frames[(i+n-1)%n],b=frames[i],c=frames[(i+1)%n],d=frames[(i+2)%n]
  for(let k=0;k<b.length;k++){
    const v=(c[k]-a[k])*.5,w=(d[k]-b[k])*.5
    out[k]=lerp(b[k],c[k],t*t*(3-2*t))+t*(1-t)*((1-t)*v-t*w)
  }
}

function leg(root,chain,index,front){
  const joints=chain.map(name=>point(root.getObjectByName(name)))
  const hip=joints[0],[top,knee,hoof]=joints.slice(-3)
  const length=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
  const angle=(a,b)=>Math.atan2(b.x-a.x,a.y-b.y)
  const thigh=length(hip,top),a=length(top,knee),b=length(knee,hoof)
  const start=angle(top,knee),end=angle(knee,hoof),rest=angle(hip,top)
  const [upper,lower,foot]=chain.slice(-3).map(n=>hinge(root,n))
  const stifle=front?null:hinge(root,chain[0])
  // Authored phase of each touchdown. A diagonal pair converges for
  // trotting and separates again as the lead changes at canter.
  const touch=({3:.42,6:.92,9:.23,13:.73})[index]
  function plant(frame,cycle,stride,trot,canter){
    const phase=(cycle-touch+(front?0:trot*.25)+2)%1
    const duty=lerp(.55,.385,trot)
    const u=MathUtils.clamp((phase-duty)/(1-duty),0,1)
    const lift=sin(PI*u)
    const reach=stride*(duty*.5-phase+smoothstep(u,0,1))
    // Reconstruct the hoof centre in shoulder space. The swing folds
    // the carpus/hock, then levels the hoof before the next touchdown.
    const x=hoof.x-hip.x+reach
    frame[index]=lerp(x/1.08,frame[index],canter)
    frame[index+1]=lerp(lift*(front?.181:.15)/1.12,frame[index+1],canter)
    frame[index+2]=lerp(-lift*(front?1.16:.73),frame[index+2],canter)
    if(!front)frame[index+3]=lerp((.19+reach*.86+lift*.23+.18)/.72,frame[index+3],canter)
  }
  // Retarget the support window to distance at speed. Keep the source
  // motion for the suspension phase and shorten stance as speed rises.
  const centre=({3:.012,6:.843,9:.67,13:.485})[index]
  function galloping(frame,cycle,stride,canter,gallop,pitch){
    const lead=(index===6?-1:index===9?1:0)*.11*(1-gallop)
    const phase=(cycle+1.5-centre-lead)%1-.5
    const reach=-phase*stride
    const distance=Math.abs(reach)
    const load=canter*(1-smoothstep(distance,.417,.84))
    const h=frame[index+1]
    frame[index+1]=lerp(h,Math.max(h,.074),canter)
    if(!load)return
    const x=hoof.x-hip.x+reach-(1.478-hip.y)*sin(pitch)
    frame[index]=lerp(frame[index],x/1.08,load)
    frame[index+1]=lerp(frame[index+1],.002+Math.max(0,distance-.415)*.71,load)
    frame[index+2]*=1-load
    if(!front)frame[index+3]=lerp(frame[index+3],(.32+x*.94+.18)/.72,load)
  }
  function solve(frame,amount,pitch,bob,jump,ground){
    // Solve against the new bone lengths. Hind hocks bend opposite the carpus.
    const weight=amount+jump
    if(!weight){stifle?.(0);upper(0);lower(0);foot(0);return}
    const moving=amount/weight
    const first=front?0:lerp(.5,frame[index+3]*.72-.18,moving)
    const delta=first-rest-pitch
    stifle?.(delta*weight)
    const x=lerp(front ? -.14 : .24,frame[index]*1.08,moving)-thigh*sin(first)
    const y=hip.y-hoof.y+bob+hip.x*sin(pitch)-thigh*cos(first)-ground
      -lerp(front ? .4 : .24,frame[index+1]*1.12,moving)
    const dist=Math.min(a+b-.001,Math.hypot(x,y))
    const bend=Math.acos(MathUtils.clamp((dist*dist-a*a-b*b)/(2*a*b),-1,1))*(front?-1:1)
    const swing=Math.atan2(x,y)-Math.atan2(b*sin(bend),a+b*cos(bend))
    upper((swing-start-pitch-(front?0:delta))*weight)
    lower((bend-end+start)*weight)
    foot((end-swing-bend+.52*frame[index+2]*moving)*weight)
  }
  return {solve,plant,galloping,hoof,index,level:0}
}

export function createMount(model,rider){
  const root=new Group()
  root.name='坐骑'
  model.scale.setScalar(2.15)
  model.rotation.y=.772
  model.position.set(.17,0,-.034)
  const body=new Group()
  body.position.y=1.478
  model.position.y=-1.478
  body.add(model)
  root.add(body)
  model.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.frustumCulled=false}})
  root.updateMatrixWorld(true)
  const legs=[
    leg(root,['tripo0_Right_Limb_0','tripo0_Right_Limb_1','tripo0_Right_Limb_3'],3,true),
    leg(root,['bone_11','bone_12','bone_14'],6,true),
    leg(root,['tripo0_Left_Limb_0','tripo0_Left_Limb_1','tripo0_Left_Limb_2','tripo0_Left_Limb_3'],9,false),
    leg(root,['bone_19','tripo1_Left_Limb_0','tripo1_Left_Limb_1','tripo1_Left_Limb_2'],13,false)
  ]
  const neck=hinge(root,'tripoHead_1'),head=hinge(root,'tripoHead_3')
  const tail=hinge(root,'tripo1_Right_Limb_0',axisY),stream=hinge(root,'tripo1_Right_Limb_1')
  const leather=new MeshStandardMaterial({color:0x42251b,roughness:.75})
  const pad=new Mesh(new SphereGeometry(1,32,16),leather)
  pad.scale.set(.37,.084,.29)
  body.add(pad)
  const reins=rider?makeReins(root,rider,leather):null
  const frame=new Float32Array(motion.walk[0].length),fast=frame.slice()
  const offset=frame.slice()
  let time=0,cycle=0,jump=0,gallop=0,drive=0,trot=0,canter=0
  let slope=0,lastSpeed=0,brake=0,roll=0
  function terrain(dt,height,air){
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position
    let front=0,rear=0
    for(const leg of legs){
      const {x,z}=leg.hoof
      const y=height&&!air?height(p.x+c*x+s*z,p.z-s*x+c*z,p.y,.055,.6)-p.y:0
      leg.level=MathUtils.damp(leg.level,Math.abs(y)<.38?y:0,24,dt)
      if(x>0)front+=leg.level
      else rear+=leg.level
    }
    slope=Math.atan((front-rear)/2.1)
  }
  // The pad and this contact point share the animated back transform.
  const saddle={bob:0,lean:0,seat:new Vector3(),pitch:0}
  function pose(dt,speed,air,height,bank=0){
    time+=dt
    terrain(dt,height,air)
    brake=MathUtils.damp(brake,dt?MathUtils.clamp((lastSpeed-speed)/dt,0,24)/24:0,12,dt)
    lastSpeed=speed
    roll=MathUtils.damp(roll,bank*.64,13,dt)
    drive=MathUtils.damp(drive,smoothstep(speed,0,.72),16,dt)
    trot=MathUtils.damp(trot,smoothstep(speed,1.8,3.5),13,dt)
    canter=MathUtils.damp(canter,smoothstep(speed,4.3,6.8),11,dt)
    gallop=MathUtils.damp(gallop,smoothstep(speed,8,11.8),10,dt)
    jump=MathUtils.damp(jump,air?1:0,14,dt)
    const amount=drive*(1-jump)
    // Preserve one continuous phase through gear changes. At sprint the
    // cadence rises modestly above the source's 14 frames at 24 fps.
    const stride=lerp(lerp(.93,1.24,smoothstep(speed,.1,1.8)),1.77,trot)
    const cadence=lerp(Math.min(2.45,speed/stride),1.26+.065*speed+.145*gallop,canter)
    cycle=(cycle+dt*cadence*(1-jump))%1
    sample(motion.walk,cycle,frame)
    // Diagonal pairs share a beat in trot. In canter bring the
    // inner fore and opposite hind together into the middle beat.
    sample(motion.walk,(cycle+.25)%1,offset)
    for(let i=9;i<frame.length;i++)frame[i]=lerp(frame[i],offset[i],trot)
    sample(motion.gallop,cycle,fast)
    sample(motion.gallop,(cycle+.11)%1,offset)
    for(let i=6;i<9;i++)fast[i]=lerp(offset[i],fast[i],gallop)
    sample(motion.gallop,(cycle+.89)%1,offset)
    for(let i=9;i<13;i++)fast[i]=lerp(offset[i],fast[i],gallop)
    for(let i=0;i<frame.length;i++)frame[i]=lerp(frame[i],fast[i],canter)
    if(canter<.999)for(const leg of legs)leg.plant(frame,cycle,stride,trot,canter)
    const beat=cycle*2*PI
    const pitch=frame[1]*amount*.72-.052*brake
    const walkBob=-.047+.011*sin(beat*2-.4)
    if(canter>.001)for(const leg of legs){
      leg.galloping(frame,cycle,speed/Math.max(1,cadence),canter,gallop,pitch)
    }
    // Let the back travel in one smooth arc instead of dipping separately
    // for each of the four rapidly alternating contacts.
    const bob=lerp(walkBob,-.092+.034*cos(beat-.9)+.02*sin(beat*2-1.9),canter)*amount-.038*brake
    body.rotation.z=pitch+slope
    body.rotation.x=roll
    body.position.y=1.478/cos(slope)+bob
    for(const leg of legs){
      const residual=leg.level-leg.hoof.x*Math.tan(slope)+leg.hoof.z*roll
      leg.solve(frame,amount,pitch,bob,jump,MathUtils.clamp(residual,-.12,.12))
    }
    neck(.023*sin(time*2.2)+amount*frame[2]*.53-pitch*.45)
    head(-.033*sin(time*2.2)-amount*frame[2]*.27)
    tail(.13*sin(time*3.3)+amount*.14*sin(beat))
    stream(-.12-.39*amount+.06*sin(time*3.1))
    saddle.bob=bob
    saddle.gait=speed<.15?'idle':speed<2.65?'walk':speed<5.55?'trot':speed<9.9?'canter':'gallop'
    saddle.pitch=pitch+slope
    saddle.seat.set(.018,.17+.009*gallop*amount*sin(beat-.35),0)
    saddle.lean=amount*(.04+.06*canter+gallop*(.08+.045*sin(beat-.5)))+.2*jump-.105*brake
    return saddle
  }
  return {root,pose,reins,back:body}
}

// Derive a seated pose from the boy's bind axes. Save the underlying mixer
// pose before applying it so dismounting restores the ordinary walking rig.
export function ridingPose(root){
  root.updateMatrixWorld(true)
  const layers=[]
  function target(name,child,seated,step,cross){
    const joint=root.getObjectByName(name)
    const rest=point(root.getObjectByName(child)).sub(point(joint)).normalize()
    const world=joint.getWorldQuaternion(new Quaternion())
    layers.push({joint,rest,world,seated:seated.normalize(),step:step.normalize(),
      cross:cross.normalize(),base:new Quaternion()})
  }
  for(const side of [-1,1]){
    const s=side<0?'L_':'R_'
    const v=(x,y,z)=>new Vector3(x,y,z*side)
    target(s+'Thigh',s+'Calf',v(.24,-.28,.31),v(.38,.12,.09),v(-.31,-.24,.29))
    target(s+'Calf',s+'Foot',v(-.12,-.42,-.055),v(-.1,-.32,.03),v(-.38,-.025,.16))
    target(s+'Foot',s+'ToeBase',v(1,.04,.13),v(1,.1,0),v(.14,-1,.25))
    target(s+'Upperarm',s+'Forearm',v(.13,-.24,.024),v(.22,-.09,.04),v(.065,-.26,.035))
    target(s+'Forearm',s+'Hand',v(.22,-.042,-.085),v(.23,.11,-.04),v(.185,-.24,-.04))
  }
  const local=new Quaternion(),parent=new Quaternion(),dir=new Vector3()
  let active=false
  return {
    restore(){
      if(active)for(const layer of layers)layer.joint.quaternion.copy(layer.base)
      active=false
    },
    apply(t,side=1){
      active=true
      const lift=smoothstep(t,.22,.6),settle=smoothstep(t,.63,.94)
      for(const {joint,rest,world,seated,step,cross,base} of layers){
        const support=joint.name.startsWith(side>0?'L_':'R_')
        const arm=/arm/.test(joint.name)
        const weight=arm?smoothstep(t,0,.22):support?smoothstep(t,.02,.26):smoothstep(t,.26,.6)
        if(arm){
          dir.copy(step).lerp(cross,lift).lerp(seated,settle)
        }else if(support)dir.copy(step).lerp(seated,lift)
        else{
          dir.copy(cross)
          dir.z*=2*smoothstep(t,.41,.71)-1
          dir.lerp(seated,settle)
        }
        base.copy(joint.quaternion)
        parent.identity()
        for(let p=joint.parent;p&&p!==root;p=p.parent)parent.premultiply(p.quaternion)
        local.setFromUnitVectors(rest,dir.normalize()).multiply(world).premultiply(parent.invert())
        joint.quaternion.slerp(local,weight)
      }
    }
  }
}

// A pair of curved leather straps, attached to the jaw and the rider's hands.
function makeReins(horse,rider,material){
  const jaw=horse.getObjectByName('tripoHead_3')
  const segments=16
  const sides=[-1,1].map(side=>{
    const geometry=new BufferGeometry(),indices=[]
    const position=new Float32BufferAttribute(new Float32Array((segments+1)*4*3),3)
    geometry.setAttribute('position',position)
    for(let i=0;i<segments;i++)for(let j=0;j<4;j++){
      const a=4*i+j,b=4*i+(j+1)%4
      indices.push(a,b,b+4,a,b+4,a+4)
    }
    geometry.setIndex(indices)
    const strap=new Mesh(geometry,material)
    strap.frustumCulled=false
    horse.add(strap)
    return {side,geometry,position,
      anchor:jaw.worldToLocal(new Vector3(1.2,1.6,-.059+side*.101))}
  })
  const start=new Vector3(),end=new Vector3(),rest=new Vector3()
  function update(seat){
    for(const {side,geometry,position,hand,anchor} of sides){
      horse.worldToLocal(jaw.localToWorld(end.copy(anchor)))
      horse.worldToLocal(hand.getWorldPosition(start))
      start.x+=.055
      start.y-=.025
      start.lerp(rest.set(.05,1.5,.22*side),1-seat)
      for(let i=0;i<=segments;i++){
        const t=i/segments,bow=sin(PI*t)
        for(let j=0;j<4;j++)position.setXYZ(4*i+j,
          lerp(start.x,end.x,t),lerp(start.y,end.y,t)-bow*.19+(j<2 ? .009 : -.009),
          lerp(start.z,end.z,t)+side*bow*.201+(j===1||j===2 ? .004 : -.004))
      }
      position.needsUpdate=true
      geometry.computeVertexNormals()
    }
  }
  update.setRider=root=>{
    for(const strap of sides)strap.hand=root.getObjectByName(strap.side<0?'L_Hand':'R_Hand')
  }
  update.setRider(rider)
  return update
}
