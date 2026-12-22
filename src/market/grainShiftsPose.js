import {MathUtils,Quaternion,Vector3} from 'three'
import {motionController} from '../motion/controller.js'
import {footing,bindShoes} from '../footing.js'
import {meshWriter} from '../architecture/mesh.js'

const {smoothstep:ease,lerp,clamp}=MathUtils
const {sin,cos,PI}=Math

// The existing parcel pose assumes a waist-high counter. A dock sack
// starts at ankle height, and both wrists have to reach the same load.
function arms(root,art){
  const joint=name=>root.getObjectByName(name)
  const spine=joint('Spine01'),head=joint('Head')
  const sides=['R','L'].map(s=>['Upperarm','Forearm','Hand'].map(b=>joint(s+'_'+b)))
  const layers=[spine,head,...sides.flat()].map(j=>[j,new Quaternion()])
  const a=new Vector3(),b=a.clone(),c=a.clone(),end=a.clone(),elbow=a.clone()
  const axis=a.clone(),pole=a.clone(),from=a.clone(),to=a.clone()
  const inverse=new Quaternion(),q=new Quaternion()
  let active=false,scoop
  function aim(j,p,u,v){
    j.parent.getWorldQuaternion(inverse).invert()
    from.subVectors(u,p).normalize().applyQuaternion(inverse)
    to.subVectors(v,p).normalize().applyQuaternion(inverse)
    j.quaternion.premultiply(q.setFromUnitVectors(from,to))
  }
  function solve([upper,lower,hand],sign,x,y,z){
    upper.getWorldPosition(a)
    lower.getWorldPosition(b)
    hand.getWorldPosition(c)
    const u=a.distanceTo(b),v=b.distanceTo(c)
    end.set(x,y,sign*z).applyQuaternion(root.quaternion).add(root.position)
    axis.subVectors(end,a)
    const d=clamp(axis.length(),Math.abs(u-v)+.001,u+v-.002)
    axis.normalize()
    const along=(u*u+d*d-v*v)/(2*d)
    pole.set(-.24,-1,sign*.76).applyQuaternion(root.quaternion)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    elbow.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)))
    aim(upper,a,b,elbow)
    lower.getWorldPosition(b)
    hand.getWorldPosition(c)
    aim(lower,b,c,end)
  }
  function bow(bone,radians){
    bone.parent.getWorldQuaternion(inverse).invert()
    axis.set(0,0,1).applyQuaternion(root.quaternion).applyQuaternion(inverse)
    bone.quaternion.premultiply(q.setFromAxisAngle(axis,radians))
  }
  function restore(){
    if(active)for(const [j,rest] of layers)j.quaternion.copy(rest)
    active=false
  }
  function apply(p,sack,clock){
    const {grip=0,lift=0,base=0}=p
    if(!grip)return
    for(const [j,rest] of layers)rest.copy(j.quaternion)
    active=true
    let x,y,z,bend
    if(p.relay){
      x=.52;y=1.01;z=.23;bend=.56
    }else if(p.cart){
      x=.32;y=p.cart.y+.99-root.position.y;z=.26;bend=.21
    }else if(p.activity==='assay'){
      const sample=.5+.5*sin(clock*1.82)
      bend=.18+.13*sample
      x=.26+.18*sample;y=1.30-.10*sample;z=.11
      if(!scoop){
        const m=meshWriter(art)
        m.box(.177,0,0,.51,.032,.038,0xb68346)
        m.lathe(.461,-.036,0,[[0,0],[.077,0],[.113,.089],[.101,.089],[.083,.052],[0,.052]],0x854b2a,'wood',12)
        m.lathe(.461,.016,0,[[.083,0],[0,.042]],0xf2ce8e,'wood',12)
        scoop=m.finish('验斛人·取样木勺')
        scoop.scale.setScalar(1/root.scale.y)
        scoop.traverse(o=>{o.castShadow=false})
        root.add(scoop)
      }
      scoop.rotation.z=(p.pan?.52:.035)*sample+.12*(1-sample)
    }else{
      const low=base<.2
      bend=lerp(low?1.11:.59,.145,lift)
      const reach=lerp(p.reach,.49,lift)
      const bottom=lerp(base,.81+.017*sin(p.step*4*PI),lift)+.075*sin(PI*lift)
      // Brace the gathered shoulders while crouching, then tuck both
      // forearms below the widest part and bring the sack to the chest.
      x=reach-lerp(low?.123:.18,.137,lift)
      y=bottom+lerp(low?.436:.288,.213,lift)
      z=lerp(low?.218:.227,.252,lift)
      if(p.held)sack.set(reach,bottom,0).applyQuaternion(root.quaternion).add(root.position)
    }
    bow(spine,-bend)
    bow(head,.45*bend-.15)
    solve(sides[0],1,x,y,z)
    solve(sides[1],-1,x,y,z)
    if(grip<1)for(const [j,rest] of layers)j.quaternion.slerp(rest,1-grip)
    if(scoop){
      sides[0][2].getWorldPosition(a)
      scoop.position.copy(root.worldToLocal(a))
    }
  }
  return {restore,apply}
}

export function shiftActor(factory,shoes,height,role,dye,look,art){
  const {root,patch,walk,idle}=factory.make(role,dye,'man',look,look)
  if(root.userData.library)shoes=bindShoes(root)
  const motion=motionController(root,[walk,idle]),feet=footing(root,height,null,shoes),hands=arms(root,art)
  const {cycles=1,leftContact=0}=walk.userData??{}
  const scale=root.scale.y/1.86
  const step={leftAngle:0,rightAngle:0,angle:0,leftLift:0,rightLift:0}
  const stride={scale,phase:0,side:0,back:0,stride:1,weight:0}
  const sack=new Vector3()
  let last,phase=0
  function pose(p,clock){
    const dt=clock-last
    if(dt===0&&root.position.x===p.x&&root.position.z===p.z){
      root.visible=patch.visible=true
      return sack
    }
    const continuous=root.visible&&dt>0&&dt<.21
    hands.restore()
    feet.restore()
    if(!continuous)feet.reset()
    const {x,z,yaw,grip,lift=0,base}=p
    const dx=x-root.position.x,dz=z-root.position.z
    const d=continuous?Math.hypot(dx,dz):0
    const speed=continuous?d/dt:0
    const moving=ease(speed,.025,.55)
    root.visible=patch.visible=true
    root.userData.activity=p.activity
    root.position.set(x,height(x,z),z)
    root.rotation.y=yaw
    patch.position.copy(root.position)
    patch.position.y+=.026
    stride.stride=(walk.userData?.stride??.72)*root.scale.y*((p.held||p.cart) ? .83 : .94)
    phase=continuous?phase+d/stride.stride:(p.distance??0)/stride.stride
    p.step=p.distance/stride.stride
    stride.phase=phase%1
    stride.weight=moving
    stride.side=d>1e-6?clamp((dx*sin(yaw)+dz*cos(yaw))/d,-1,1):0
    stride.back=dx*cos(yaw)-dz*sin(yaw)<0?1:0
    motion.blend('idle',moving)
    motion.actions.walk.time=(phase/cycles+leftContact)%1*walk.duration
    motion.actions.idle.time=(clock*.83+look)%idle.duration
    motion.advance(0)
    const turn=(p.pivot??0)*4
    step.leftLift=.065*(1-moving)*Math.max(0,sin(PI*turn))
    step.rightLift=.065*(1-moving)*Math.max(0,-sin(PI*turn))
    const compression=grip*(base<.2?.30*(1-lift):0)+(p.held?.028*lift:0)
    feet.apply(continuous?dt:0,step,speed,compression,stride)
    hands.apply(p,sack,clock)
    last=clock
    return sack
  }
  root.visible=patch.visible=false
  return {root,patch,pose,mixer:motion.mixer}
}
