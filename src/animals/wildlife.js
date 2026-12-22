import {Vector3,Mesh,MeshBasicMaterial,PlaneGeometry,Sprite,SpriteMaterial,AdditiveBlending} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {insectLibrary,disposeInsectLibrary,makeSurface,makeInsectView,makeAnimalGroup,makeBird,
  makeFieldInsect,makeTwilight,makeUngulate} from './anima/runtime.js'
import {pigeonMotion,waterMotion} from './birds.js'
import {animal,senseAnimals,stepAnimal} from './life.js'
import {ground} from '../travel.js'
import {datum} from '../capital/relief.js'
import {poolDepth} from '../capital/hollows.js'
import {waterAnchor} from '../swimWake.js'
import {paint,shadeTexture} from '../craft.js'
import {sampleDelta} from '../simulation/cadence.js'

const {sin,cos,PI,hypot}=Math
const river=waterAnchor-.03
// Species, patch centre, capacity, behaviour, high detail distance (m).
export const habitats=[
  ['domestic-duck',28,9,4,'swim',6],
  ['domestic-goose',32,8,2,'swim',8],
  ['barn-swallow',30,6,4,'flight',4],
  ['feral-pigeon',-27,19,4,'ground',5],
  ['rooster',-2.5,44,1,'yard',6],
  ['chick',-3.55,42.9,4,'yard',3],
  ['water-buffalo',10,2865,1,'graze',13],
  ['common-blue',9,2862,6,'flutter',1.6],
  ['lesser-glow-worm',23,12.2,12,'signal',1.2]
]
const urls={
  'domestic-duck':new URL('./anima/domestic-duck.glb',import.meta.url),
  'domestic-goose':new URL('./anima/domestic-goose.glb',import.meta.url),
  'barn-swallow':new URL('./anima/barn-swallow.glb',import.meta.url),
  'feral-pigeon':new URL('./anima/feral-pigeon.glb',import.meta.url),
  rooster:new URL('./anima/rooster.glb',import.meta.url),
  chick:new URL('./anima/chick.glb',import.meta.url),
  'water-buffalo':new URL('./anima/water-buffalo.glb',import.meta.url),
  'common-blue':new URL('./anima/common-blue.glb',import.meta.url),
  'lesser-glow-worm':new URL('./anima/lesser-glow-worm.glb',import.meta.url)
}

export function sampler(model,patch,i,hen){
  const {key}=model,{mode,x,z,level}=patch
  const phase=i*2.4+patch.phase,r=key==='chick'?.49:mode==='flutter'?.29*Math.sqrt(i):.59*Math.sqrt(i)
  const px=x+r*cos(phase),pz=z+r*sin(phase)
  const surface=(y,offset=0)=>makeSurface({origin:new Vector3(px,y+offset,pz)})
  const options={model,phase,activity:mode}
  if(mode==='swim'){
    // Give each swimmer a separate lane so their elliptical paths never cross.
    const water=makeSurface({origin:new Vector3(x+(i%2)*1.94-.97,level,z+Math.floor(i/2)*1.25)})
    return waterMotion(options,water,patch)
  }
  if(mode==='flight'){
    const path=(t,out)=>{
      const u=t*(1.17+.085*sin(phase))+.19*sin(.84*t+phase)+phase
      return out.set(5.65*sin(u)+.29*sin(2*u+phase),-2.42*cos(u)+.16*sin(3*u))
    }
    return makeBird({...options,ground:surface(2+i*.45),path})
  }
  if(mode==='signal')return makeTwilight({...options,ground:surface(level,.42+.28*sin(phase))})
  const floor=ground(px,pz)+datum(px,pz)
  if(mode==='flutter'){
    const home=surface(floor,.54+.18*sin(phase)).frame
    const flutter=makeFieldInsect({...options,home,flower:()=>null})
    return input=>{
      const t=input.seconds+phase
      home.position.set(px+.16*sin(t*1.9),floor+.53+.13*sin(t*2.3),pz+.21*cos(t*1.4))
      return flutter({...input,seconds:t})
    }
  }
  if(mode==='graze'){
    const ground=makeSurface({origin:new Vector3(x,0,z),height:(u,v)=>datum(x+u,z+v)})
    const graze=makeUngulate({...options,ground,path:(t,out)=>out.set(0,0)})
    let attention=0,last
    return input=>{
      const elapsed=Math.max(0,input.seconds-(last??input.seconds))
      last=input.seconds
      attention+=(Number(patch.alert)-attention)*(1-Math.exp(-elapsed*4))
      return graze({...input,heading:-2.02+patch.phase,alarm:attention,
        lookDown:(1-attention)*(.93+.063*sin(input.seconds*1.79))})
    }
  }
  const a=animal(key,px,pz,200+patch.id*10+patch.yard.length,patch.flock)
  if(key==='chick')a.leader=hen
  patch.yard.push(a)
  if(mode==='ground')return pigeonMotion(model,a,phase)
  // Sample the tangent to the simulated route at the neighbouring footfalls.
  let time=0
  const path=(t,out)=>out.set(a.x+cos(a.yaw)*a.speed*(t-time),a.z-sin(a.yaw)*a.speed*(t-time))
  const bird=makeBird({...options,ground:makeSurface(),activity:'forage',path})
  const stride=key==='chick'?.111:.42
  return input=>{
    time=input.seconds
    const gait=a.goal?'walk':a.activity==='forage'?'forage':'alert'
    const pose=bird({...input,gait,heading:-a.yaw,stridePhase:a.distance/stride,
      strideSeconds:stride/Math.max(.01,a.speed)})
    pose.position.y+=a.y
    return pose
  }
}

export function wildlife(parent,low,height,population,load=typeof document==='undefined'?null:
  url=>new GLTFLoader().loadAsync(url.href)){
  const patches=new Map(),assets=new Map()
  const hen=population.find(a=>a.type==='hen'&&a.homeZ===42.9)
  let disposed=false
  function add(id,key,x,z,count,leader){
    const [,,,,mode,near]=habitats.find(row=>row[0]===key)
    // Garden pools render 32 mm below their surveyed level. The canals and
    // Jinming Lake share the river plane even far outside the central quay.
    const depth=poolDepth(x,z)
    const level=depth>0?datum(x,z)+depth-.032:river
    const p={id,key,x,z,mode,near,level,leader,phase:id*2.39996%(2*PI),
      count:low?Math.ceil(count/2):count,clock:{},yard:[],flock:Symbol(key)}
    patches.set(id||key,p)
    return ()=>{
      patches.delete(id||key)
      p.group?.dispose()
    }
  }
  for(const [key,x,z,count] of habitats)add(0,key,x,z,count,hen)
  const shadow=new PlaneGeometry(),cameraView=makeInsectView({maxDistance:Infinity})
  const shade=new MeshBasicMaterial({map:shadeTexture(),transparent:true,opacity:.58,depthWrite:false})
  const wake=paint(128,ctx=>{
    const fade=ctx.createLinearGradient(0,0,128,0)
    fade.addColorStop(0,'#d7faff00')
    fade.addColorStop(.67,'#d7faffaa')
    fade.addColorStop(1,'#d7faff00')
    ctx.strokeStyle=fade
    for(const sign of [-1,1])for(const offset of [0,9,16]){
      ctx.lineWidth=offset?1.4:3
      ctx.beginPath()
      ctx.moveTo(126-offset,64)
      ctx.quadraticCurveTo(92-offset,64+sign*30,0,64+sign*(60-offset))
      ctx.stroke()
    }
  })
  const foam=new MeshBasicMaterial({map:wake,transparent:true,opacity:.31,depthWrite:false})
  const glow=paint(64,ctx=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#feffb4')
    g.addColorStop(.13,'#eaff75dc')
    g.addColorStop(.3,'#d5ff5844')
    g.addColorStop(1,'#caff5200')
    ctx.fillStyle=g
    ctx.fillRect(0,0,64,64)
  })
  const halo=new SpriteMaterial({map:glow,blending:AdditiveBlending,transparent:true,depthWrite:false})
  function attach(p,library){
    const model=library.get(p.key)
    const group=makeAnimalGroup(parent,model,p.count,{batchFar:true})
    p.group=group
    group.root.userData.species=p.key
    if(p.id)group.root.userData.address=p.id
    p.view={eye:new Vector3(),visible:()=>true}
    p.members=Array.from({length:p.count},(_,i)=>{
      const sample=sampler(model,p,i,p.leader)
      let effect
      if(p.mode==='signal')effect=new Sprite(halo)
      else if(p.mode==='swim')effect=new Mesh(shadow,foam)
      else if(['yard','graze','ground'].includes(p.mode))effect=new Mesh(shadow,shade)
      if(effect){
        if(effect.isMesh)effect.rotation.x=-PI/2
        group.root.add(effect)
      }
      return {sample,effect}
    })
    p.span=model.span
  }
  // Share one request and one geometry owner across all occupied addresses.
  // A response may arrive after the player has left its requesting district.
  function request(key){
    if(!load||disposed||!patches.has(key))return
    if(assets.has(key))return assets.get(key).pending
    const asset={}
    assets.set(key,asset)
    asset.pending=load(urls[key]).then(({scenes})=>{
      const library=insectLibrary({scenes:[scenes[0]]},{scenes:[scenes[1]]})
      if(disposed)return disposeInsectLibrary(library)
      asset.library=library
    }).catch(error=>console.warn('汴京动物加载失败',key,error))
    return asset.pending
  }
  async function prepare(key){
    await request(key)
    const patch=patches.get(key),library=assets.get(key)?.library
    if(library&&!patch.group)attach(patch,library)
  }
  const visible=[],yard=[]
  function collect(frame,active){
    const {viewer,now,zoom,time,wet}=frame
    visible.length=0
    let changed=false
    if(frame.camera)cameraView.update(frame.camera)
    for(const p of patches.values()){
      const d=hypot(viewer.x-p.x,viewer.z-p.z,viewer.y-datum(p.x,p.z))
      const insect=p.mode==='signal'||p.mode==='flutter'
      const range=(insect?13:low?23:32)*Math.max(1,zoom)
      const quiet=wet>=.7||time===3
      if(d>range+3||(p.mode==='signal'?(time!==3||wet>=.7):quiet&&(insect||p.mode==='flight'))){
        if(p.group)p.group.root.visible=false
        p.clock.at=undefined
        continue
      }
      if(!p.group){
        if(d>range)continue
        // Check authored obstacles as well as the baked parcel and bank survey.
        if(p.id){
          if(now<p.retry)continue
          const y=ground(p.x,p.z)
          const radius=p.mode==='graze'?1.65:p.mode==='ground'?1.39:p.mode==='yard'?.65:.35
          if(height(p.x,p.z,y,radius,p.mode==='graze'?1.95:.8)>y+.045){
            p.retry=now+2
            continue
          }
        }
        const library=assets.get(p.key)?.library
        if(!library){
          request(p.key)
          continue
        }
        attach(p,library)
      }
      if(p.clock.at===undefined&&p.yard.length){
        changed=true
        for(const a of p.yard)a.until=now+.75+2.35*a.variation
      }
      active.push(...p.yard)
      p.range=d
      p.quiet=quiet
      visible.push(p)
    }
    return changed
  }
  function step(frame,people){
    yard.length=0
    collect(frame,yard)
    senseAnimals(yard,frame,people,height)
    for(const a of yard)stepAnimal(a,frame,height)
    draw(frame)
  }
  function draw(frame){
    const {viewer,now,dt,zoom}=frame
    for(const p of visible){
      const d=p.range
      const flying=p.yard.some(a=>a.activity==='fly')
      const hz=d<10||p.mode==='flight'||flying?0:low?8:15
      const elapsed=sampleDelta(p.clock,now,dt,hz,0,p.clock.at!==undefined)
      if(elapsed===null)continue
      p.alert=d<(p.alert?4.6:4)
      const view=frame.camera?cameraView:p.view
      if(!frame.camera)view.eye.copy(viewer)
      view.nearSpans=p.near*(low?.62:1)*Math.max(1,zoom)/p.span
      p.group.reset(view)
      for(const {sample,effect} of p.members){
        const pose=sample({seconds:now,dt:Math.min(.25,elapsed)})
        const placed=p.group.place(pose)
        if(!effect)continue
        effect.visible=!!placed
        if(!placed)continue
        effect.position.copy(pose.position)
        if(p.mode==='signal')effect.scale.setScalar(.113*pose.glow)
        else if(p.mode==='swim'){
          effect.position.addScaledVector(pose.forward,-.32*p.span)
          effect.position.y=p.level+.024
          effect.rotation.z=Math.atan2(-pose.forward.z,pose.forward.x)
          effect.scale.set((.95+.05*sin(now*4))*p.span*pose.wake,.59*p.span*pose.wake,1)
        }else{
          const {x,z}=pose.position
          effect.position.y=ground(x,z)+datum(x,z)+.017
          const size=p.span/(1+Math.max(0,pose.position.y-effect.position.y-.12)*2)
          effect.scale.set(size*.76,size*.44,1)
        }
      }
      const stats=p.group.finish()
      Object.assign(p.group.root.userData,{activity:flying?'fly':p.alert&&p.mode==='graze'?'alert':p.yard[0]?.activity??p.mode,
        lod:stats.near?0:1,count:stats.visible})
    }
  }
  function dispose(){
    disposed=true
    for(const p of patches.values())p.group?.dispose()
    for(const asset of assets.values())if(asset.library)disposeInsectLibrary(asset.library)
    patches.clear()
    assets.clear()
    shadow.dispose();wake.dispose();shade.map.dispose();shade.dispose();foam.dispose();halo.map.dispose();halo.dispose()
  }
  return {step,collect,draw,dispose,prepare,add,has:key=>patches.has(key)}
}
