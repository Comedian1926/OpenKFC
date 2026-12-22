import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

const urls={
  cat:new URL('./cat.glb',import.meta.url),
  dog:new URL('./dog.glb',import.meta.url),
  hen:new URL('./hen.glb',import.meta.url),
  sparrow:new URL('./sparrow.glb',import.meta.url)
}
const {sin,cos,PI}=Math
const sizes={cat:.88,dog:.92,hen:.93,sparrow:1.08}
const detail={cat:8,dog:12,hen:7,sparrow:4}
const footprints={cat:.59,dog:1.08,hen:.47,sparrow:.18}

// Only start a request when this species is in range. Cache both levels
// together so a camera cut can never cause a second network request.
export function animalLibrary(load=typeof document==='undefined'?null:
  url=>new GLTFLoader(new T.LoadingManager()).loadAsync(url.href)){
  const assets=new Map(),pending=new Map()
  let disposed=false
  function release({scene,far}){
    const {geometry,material,skeleton}=scene.getObjectByName('Near')
    geometry.dispose()
    far.dispose()
    skeleton.dispose()
    material.map?.dispose()
    material.map?.image?.close?.()
    material.dispose()
  }
  function prepare(type){
    if(disposed||!load||assets.has(type))return
    if(pending.has(type))return pending.get(type)
    const task=load(urls[type]).then(({scene,animations})=>{
      const other=scene.getObjectByName('Far')
      const near=scene.getObjectByName('Near')
      other.removeFromParent()
      other.skeleton.dispose()
      near.receiveShadow=true
      near.boundingSphere=new T.Sphere(new T.Vector3(0,.3,0).multiplyScalar(footprints[type]),footprints[type])
      const asset={scene,animations,near:near.geometry,far:other.geometry}
      if(disposed)release(asset)
      else assets.set(type,asset)
    }).catch(error=>{
      console.warn('动物模型加载失败，使用简化模型',type,error)
      if(!disposed)assets.set(type,false)
    }).finally(()=>pending.delete(type))
    pending.set(type,task)
    return task
  }
  function ready(type){
    return !disposed&&!prepare(type)
  }
  function dispose(){
    disposed=true
    for(const asset of assets.values())if(asset)release(asset)
    assets.clear()
  }
  return {ready,prepare,get:type=>assets.get(type),dispose}
}

function sparrow(a,model,clips){
  const mixer=new T.AnimationMixer(model)
  const actions=Object.fromEntries(clips.map(c=>[c.name,mixer.clipAction(c)]))
  // Different birds in one flock should not peck or beat in lockstep.
  const offset=(a.id*.618034)%1
  let current
  return (_,dt)=>{
    const flight=a.lift>1.68?'Glide':'Fly'
    const name=a.activity==='fly'&&a.lift>.01?flight:a.activity==='walk'?'Walk':
      a.activity==='forage'?'Peck':a.activity==='alert'?'Call':'Idle'
    const action=actions[name]
    if(action!==current){
      const fade=(a.activity==='fly'||current===actions.Fly) ? .065 : .15
      current?.fadeOut(fade)
      action.reset()
      action.time=offset*action.getClip().duration
      if(current)action.fadeIn(fade)
      action.play()
      current=action
    }
    action.timeScale=name==='Fly'?1.65+.26*offset:name==='Walk'?a.speed/.19:.86+.24*offset
    mixer.update(dt)
  }
}

function groundPose(a,skin,scale){
  const dog=a.type==='dog',hen=a.type==='hen'
  const stride=(dog?.88:hen?.21:.43)*scale
  const bones=skin.skeleton
  const head=bones.getBoneByName('Head'),tail=bones.getBoneByName('Tail')
  const body=bones.getBoneByName('Body')
  const skull=bones.getBoneByName('Skull'),crown=skull.position.clone()
  const neck=head.position.clone(),base=tail.position.clone()
  const feed=new T.Vector3(.246,.064,0)
  const legs=Array.from({length:hen?2:4},(_,i)=>{
    const knee=bones.getBoneByName('Knee'+i),paw=bones.getBoneByName('Foot'+i)
    return {knee,paw,mid:knee.position.clone(),foot:paw.position.clone()}
  })
  let nod=0,gait=0,rest=0,groom=0,stretch=0,turn=0,lastDistance=0,cycle=0,alert=0,stalk=0,wag=0
  return (now,dt)=>{
    const t=now*(1-.12*a.variation)+a.id*1.78
    const response=1-Math.exp(-dt*16)
    // Keep the phase continuous when a trot lengthens into a run. A tight
    // pivot still needs little foot lifts even before the first forward step.
    const run=Math.max(0,Math.min(1,(a.speed-a.traits.walk)/(a.traits.run-a.traits.walk)))
    const length=stride*(1+run*(hen?.48:.66))
    turn+=(Math.min(1,Math.abs(a.turnRate)/4)-turn)*response
    cycle+=Math.max(0,a.distance-lastDistance)/length+turn*dt*1.85
    lastDistance=a.distance
    const phase=cycle*2*PI
    const searching=a.activity==='forage'&&sin(t*1.31+.4)>-.48
    const peck=searching?Math.max(0,sin(t*(hen?5.3:2.3)))**(hen?2:1):0
    alert+=((a.activity==='alert'?1:0)-alert)*response
    nod+=(peck*(hen?1:.73)-nod)*(1-Math.exp(-dt*32))
    gait+=(Math.min(1,a.speed/a.traits.walk)-gait)*response
    rest+=((a.activity==='rest'?1:0)-rest)*response
    groom+=((a.activity==='groom'?1:0)-groom)*response
    stretch+=((a.activity==='stretch'?1:0)-stretch)*response
    wag+=((dog&&a.watchingCitizen?1:0)-wag)*response
    stalk+=((a.prey?1:0)-stalk)*(1-Math.exp(-dt*6))
    const lick=groom*(.5+.5*sin(t*7))
    const bob=(.004*sin(3*t)+gait*(.011+.009*run)*sin(2*phase))*(dog?1:.64)
    const dy=bob-.034*stalk-rest*(dog?.07:hen?.026:.04)-nod*(dog?.073:hen?.029:.062)
    body.position.y=dy
    body.rotation.z=-nod*(hen?.32:.18)-stretch*.21
    head.position.copy(neck)
    head.position.y+=dy-nod*(dog?.055:hen?.043:.028)
    head.position.x+=nod*(hen?.045:dog?.05:.032)
    head.rotation.z=-nod*(dog?1.63:hen?1.62:1.48)-rest*.22+.035*sin(4*t)
    head.position.y-=.025*stalk+stretch*.105+groom*.033
    head.rotation.z-=stretch*.38+groom*.46+lick*.24
    head.rotation.y=.1*sin(2.2*t)*(1-nod)+groom*.32+a.gaze*.73
    // The neck bends further than the skull. Keep the eyes above the
    // muzzle, and turn the source's sideways glance into the travel axis.
    skull.position.copy(crown).sub(neck).applyQuaternion(head.quaternion).add(head.position)
    if(hen)skull.position.lerp(feed,nod)
    const yaw=dog?.31:hen?0:-.72
    skull.rotation.set(0,yaw*(.62+.38*nod)+head.rotation.y,
      -nod*(dog?1.04:hen?.99:.87)-rest*.24-stretch*.3-groom*.32-lick*.21+.03*sin(4*t)+alert*.08,'ZYX')
    tail.position.copy(base)
    tail.position.y+=dy+nod*(hen?.033:.023)
    tail.rotation.y=(dog?.36+.23*alert+.24*wag:.21)*(1-.62*rest)*sin(t*(dog?7:3)+.38*sin(1.6*t))
    tail.rotation.z=.22*wag-.32*stalk+.08*sin(2*t)+(dog?-.27:hen?-.14:.28)*gait
    for(let i=0;i<legs.length;i++){
      const {knee,paw,mid,foot}=legs[i]
      const front=i<2
      const p=phase+(i%2)*PI+(front?0:PI)
      // Stance travels backward at street speed. Swing returns the foot
      // through the air. Opposite diagonal pairs share a phase.
      const advance=length/scale*gait*Math.asin(cos(p))/(2*PI)
      const lift=Math.max(gait,turn*.56)*(dog?.085:hen?.032:.049)*Math.max(0,-sin(p))
      paw.position.copy(foot)
      paw.position.x+=advance+(front?1:-1)*rest*(hen?.01:.03)
      const raised=i===0?groom*.116:0
      paw.position.x+=(front?stretch*.106:0)+raised*.71
      paw.position.y+=lift+raised
      knee.position.copy(mid)
      knee.position.x+=advance*.5+(front?-1:1)*(lift*.43-dy*.28)
      knee.position.y+=(lift+dy+raised)*.5-(front?stretch*.06:0)
    }
  }
}

export function detailedAnimal(a,asset,low,root,patch){
  const {type,id}=a
  const model=clone(asset.scene)
  const skin=model.getObjectByName('Near')
  const scale=sizes[type]*(1+.065*sin(id*2.33))
  const bird=type==='sparrow'
  if(bird)model.rotation.y=PI/2
  model.scale.setScalar(scale)
  root.add(model,patch)
  const pose=bird?sparrow(a,model,asset.animations):groundPose(a,skin,scale)
  const threshold=detail[type]*(low?.62:1)
  let near=false
  function place(zoom=1){
    model.position.y=a.lift+.001
    const length=footprints[type]*scale/(1+a.lift*2)
    patch.scale.set(length,length*.52,1)
    near=a.range/Math.max(1,zoom)<threshold*(near?1.14:1)
    skin.geometry=near?asset.near:asset.far
    root.userData.lod=near?0:1
  }
  return {skin,pose,place}
}
