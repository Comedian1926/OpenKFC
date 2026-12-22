import {Float32BufferAttribute,MathUtils,Vector3} from 'three'

const {clamp,smoothstep}=MathUtils
// A damped spring with a fixed maximum substep. Angular and linear inputs
// are expressed in the character frame so the same gust can hit either side.
export function spring(frequency,damping){
  let x=0,v=0
  return (target,dt,reset)=>{
    if(reset){x=target;v=0;return x}
    const n=Math.ceil(dt*120)
    for(let i=0;i<n;i++){
      const h=dt/n
      v+=h*frequency*((target-x)*frequency-2*damping*v)
      x+=h*v
    }
    return x
  }
}

// Build relative shape keys once. Only scalar weights change each frame.
// A profile provides the model-specific masks and the attachment limits.
export function bindShapes(root,profile,mesh=root.getObjectByProperty('isSkinnedMesh',true)){
  if(!mesh||!profile)return
  const geometry=mesh.geometry.clone()
  const shapes=profile.shapes(geometry,mesh.skeleton)
  if(!shapes){geometry.dispose();return}
  mesh.geometry=geometry
  const names=Object.keys(shapes)
  geometry.morphTargetsRelative=true
  geometry.morphAttributes.position=names.map(name=>{
    const attr=new Float32BufferAttribute(shapes[name],3)
    attr.name=name
    return attr
  })
  mesh.updateMorphTargets()
  const weights=mesh.morphTargetInfluences
  const set=(name,value)=>{weights[mesh.morphTargetDictionary[name]]=value}
  return set
}

export function secondaryMotion(root,profile){
  const set=bindShapes(root,profile)
  if(!set)return
  const mesh=root.getObjectByProperty('isSkinnedMesh',true)
  const weights=mesh.morphTargetInfluences
  const hair=spring(12,.51),trail=spring(10,.56),sword=spring(15,.58)
  const skirt=spring(14,.59),back=spring(11,.64)
  const legs=['L','R'].map(side=>({
    hip:root.getObjectByName(side+'_Thigh'),knee:root.getObjectByName(side+'_Calf'),
    cloth:spring(21,.58),name:side+'Panel'
  }))
  const a=new Vector3(),b=new Vector3(),axis=new Vector3(),wind=new Vector3()
  let elapsed=0,prior=0
  function reset(){weights.fill(0);prior=elapsed=0}
  function apply(dt,speed,turn,weather,resetPose,stride){
    if(dt<=0)return
    const snap=resetPose||dt>.15
    elapsed+=dt
    const accel=snap?0:clamp((speed-prior)/dt,-10,10)
    prior=speed
    const strength=.75+1.88*(weather?.climate.value.x??0)
    const time=weather?.windTravel.value??elapsed*.75
    const gust=.68+.24*Math.sin(time*2.1+root.position.x*.24)+.14*Math.sin(time*4.7+root.position.z*.13)
    wind.set(-1,0,-.42).multiplyScalar(gust*strength)
    axis.set(1,0,0).applyQuaternion(root.quaternion)
    const cross=wind.z*axis.x-wind.x*axis.z
    const drag=speed-wind.dot(axis)
    // Keep the springs alive through flight. Rising pins loose fabric down,
    // descent lifts it, and the heavier sword lags behind the hips.
    const airLift=clamp(-(stride?.vertical??0)/12,-1,1)
    const spin=stride?.spin??0
    if(mesh.morphTargetDictionary.fist!=null)set('fist',stride?.fist??0)
    const sway=clamp(turn*.13+cross*.18+spin*.6,-1,1)
    set('tailSide',clamp(hair(sway,dt,snap),-1,1))
    set('tailBack',clamp(trail(drag*.16+accel*.035+airLift*.44,dt,snap),0,1))
    set('scabbard',clamp(sword(.08*accel+.06*turn+.04*speed+.48*airLift-.31*spin,dt,snap),-1,1))
    set('hemSide',clamp(skirt(sway*.78+spin*.22,dt,snap),-1,1))
    set('hemBack',clamp(back(.15*drag+.025*accel+.45*airLift,dt,snap),0,1))
    // Measure knee lift relative to the rotating costume.
    if(stride?.orbit)axis.applyQuaternion(stride.orbit)
    let separation=0
    for(const leg of legs){
      leg.hip.getWorldPosition(a)
      leg.knee.getWorldPosition(b)
      const angle=b.sub(a).normalize().dot(axis)
      separation+=leg===legs[0]?angle:-angle
      const lift=smoothstep(angle,.12,.67)
      // A unilateral contact: the knee drives the front panel immediately;
      // after the knee drops the cloth continues moving under its own inertia.
      const free=leg.cloth(lift+.045*drag+.09*Math.abs(spin),dt,snap)
      set(leg.name,clamp(Math.max(lift,free),0,1))
    }
    set('lining',smoothstep(Math.abs(separation),.14,.66))
  }
  return {apply,reset}
}
