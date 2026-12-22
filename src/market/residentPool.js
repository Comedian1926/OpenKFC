import {residentTray} from '../cast150/motion/handContact.js'
import {occupationLook} from './occupationLook.js'
import {cityLook,cloneCitizen} from './cityLibrary.js'
import {residentBearing} from './residentBearing.js'
import {nativeClip,gaitFor} from '../motion/library.js'
import {motionController} from '../motion/controller.js'
import {bindShoes} from '../footing.js'
import {dyed} from './costume.js'
import {workPose} from './workPose.js'
import {vendorPose} from './vendorPose.js'
import {marketVisitor} from './npcLife.js'
import {courtOffset} from '../capital/scale.js'
import {wardrobe,marketIdle,residentLook} from './wardrobe.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shadeTexture} from '../craft.js'

const {PI,sin,cos}=Math
// The existing actor looks along +X. Keep sellers just outside each
// counter's footprint and leave the northern cart turnaround clear.
export const pitches=[
  [8.1,21.64,1.06,2],[13.09,21.92,.98,0],[18.98,21.96,.86,1],
  [24.2,21.65,1.32,3],[30.25,21.65,.95,4],[37.95,21.76,2.11,5],
  [46.9,21.67,2.1,7],[16.07,17.39,-1.16,6],[22.98,17.65,-1.91,2],
  [41.99,17.64,-1.99,3],[-60.64,-21.81,-.76,1],[-56.06,-21.08,-2.48,0],
  [-33.85,-21.37,-.89,2],[-11.87,-21.4,-1.08,4],
  [-4.51,37.65,.46,1],[4.57,52.18,2.6,6],[-4.58,63.22,-.54,3],
  [4.46,-50.51,-2.8,5],[-4.49,-64.21,.29,0]
]
export const shoppers=[
  [20.26,21.28,-2.59,3],[36.32,21.25,-.33,6],[13.98,21.2,-2.45,5],
  [-59.29,-21.16,2.73,7],[-17.12,-17.38,-2.09,2],[-42,-20.86,2.21,6],
  [3.84,53.27,1.29,4],[-3.69,36.82,-2.35,0]
]
// axis, straight endpoints, lane centre, turn radius, walkers, speed
export const routes=[
  ['x',6,54,19.55,.84,10,1.01],
  ['x',-52,-6,19.21,.79,5,.94],
  ['x',-66,-31,-19.20,.74,5,1.07],
  ['x',-21,-6,-19.14,.78,3,.89],
  ['z',-19,25,0,1.37,8,1.09],
  ['z',29,74,0,1.72,7,.98],
  ['z',-75,-27,0,1.58,6,1.03]
]
export async function dyeMaps(){
  const loader=new T.TextureLoader()
  const urls=[
    new URL('./dyes/indigo.webp',import.meta.url),new URL('./dyes/madder.webp',import.meta.url),
    new URL('./dyes/reed.webp',import.meta.url),new URL('./dyes/jade.webp',import.meta.url),
    new URL('./dyes/hemp.webp',import.meta.url),new URL('./dyes/plum.webp',import.meta.url),
    new URL('./dyes/willow.webp',import.meta.url),new URL('./dyes/ink.webp',import.meta.url),
    new URL('./dyes/peony.webp',import.meta.url),new URL('./dyes/peach.webp',import.meta.url),
    new URL('./dyes/sesame.webp',import.meta.url),new URL('./dyes/silver.webp',import.meta.url)
  ]
  return Promise.all(urls.map(async url=>{
    const t=await loader.loadAsync(url.href)
    t.colorSpace=T.SRGBColorSpace;t.flipY=false
    return t
  }))
}

export function citizenFactory(model,clips,maps){
  const library=maps instanceof Map?maps:null
  const clothes=library?null:maps.slice(0,8).map(map=>dyed(map,false))
  const portraits=library?null:maps.map(map=>dyed(map,true))
  const shadow=new T.Mesh(new T.PlaneGeometry(1.13,.87),new T.MeshBasicMaterial({
    map:shadeTexture(),transparent:true,opacity:.58,depthWrite:false
  }))
  shadow.rotation.x=-PI/2
  const walk=nativeClip(clips,'walk')
  const idle=marketIdle(model,nativeClip(clips,'idle'))
  const dress=library?null:wardrobe()
  function make(role,dye,kind,i,lookId=i,selected){
    const child=kind==='child'
    const asset=library?.get(selected??cityLook(role,kind,lookId))
    if(library&&!asset)throw new Error('缺少角色 '+(selected??role))
    if(asset&&kind==='child')throw new Error('角色库没有儿童模型')
    if(asset){
      // Library rig 2 has 33 joints. The two adult male rigs have 41.
      const skin=asset.scene.getObjectByProperty('isSkinnedMesh',true)
      kind=skin.skeleton.bones.length===33?'woman':'man'
    }
    const appearance=residentLook(kind,lookId,role,dye)
    const {height,width,girth,portrait}=appearance,size=height/1.82
    const root=asset?cloneCitizen(asset,/脚夫|验斛人/.test(role)):clone(model)
    const patch=shadow.clone()
    root.name=role+'·'+i
    root.userData.kind=kind
    root.userData.appearance=appearance
    root.userData.mass=child?Math.round(32*(size/.65)**2):Math.round(72*(size/.92)**2*width*girth)
    if(child)patch.scale.setScalar(.67)
    root.scale.setScalar(1.86*size)
    root.updateMatrixWorld(true)
    root.traverse(o=>{
      if(!o.isMesh)return
      if(!asset)o.material=[clothes[dye],portraits[portrait]??portraits[8+portrait%2]]
      o.castShadow=false;o.receiveShadow=true
      // Keep a conservative full-stride sphere in skin-local space. Both
      // the river and street cameras can reject it independently, including
      // on the arched bridge. A cached sphere of a single pose is too tight.
      if(o.isSkinnedMesh){
        const mount=o.matrixWorld.clone().invert().multiply(root.matrixWorld)
        o.boundingSphere=new T.Sphere(new T.Vector3(0,.5,0),.92).applyMatrix4(mount)
        o.frustumCulled=true
      }
    })
    dress?.(root,dye)
    if(asset)return {root,patch,size,walk:nativeClip(asset.animations,'walk'),idle:nativeClip(asset.animations,'idle')}
    return {root,patch,size,walk,idle}
  }
  return {make,walk,idle,shadow}
}

// Skins and the contact patch are private to this pool. GLB geometry,
// materials and decoded images stay with the source model until its last use.
function unbindCitizen({root,mixer}){
  mixer?.stopAllAction()
  mixer?.uncacheRoot(root)
  const skins=new Set(root.getObjectsByProperty('isSkinnedMesh',true).map(o=>o.skeleton))
  root.clear()
  for(const skin of skins)skin.dispose()
}

export function disposeCitizens(actors){
  const patches=new Set()
  for(const actor of actors){
    if(!actor)continue
    const {root,patch}=actor
    root.removeFromParent()
    patch.removeFromParent()
    if(actor.retireLook)actor.retireLook()
    else unbindCitizen(actor)
    patches.add(patch.geometry)
    patches.add(patch.material.map)
    patches.add(patch.material)
  }
  for(const resource of patches)resource?.dispose()
  actors.length=0
}

export function residentPool(scene,model,clips,maps,low,visitors){
  const group=new T.Group(),people=[]
  group.name='汴京市民'
  scene.add(group)
  const {make,walk,idle,shadow}=citizenFactory(model,clips,maps),shoes=bindShoes(model)
  let lookId=0,reserved=0
  function add(role,dye,kind,point,route,phase,visitor,spec){
    const i=people.length+reserved,look=lookId++
    const initial=make(role,dye,kind,i,look,spec?.library)
    const {root,patch}=initial
    if(spec){
      root.name=spec.name
      root.userData.neighbour=spec.id
    }
    group.add(root,patch)
    const visit=visitor?marketVisitor(visitor):null
    const actor={root,patch,pitches:spec?.pitches,point,route,phase,visit,offset:i*2.14,last:0}
    function bind({walk,idle,size},job){
      const animation=motionController(root,[walk,idle])
      const stride=walk.userData?.stride?walk.userData.stride*root.scale.y*walk.userData.cycles/walk.duration:1.1*size
      const lane=job?.route??route
      const action=animation.start(lane?'walk':'idle',job?.phase??(.61*i%1))
      action.timeScale=lane?lane[6]/stride:.75+.33*(.5+.5*cos(i*17))
      Object.assign(actor,{walk,tray:residentTray(root),shoes:maps instanceof Map?bindShoes(root):shoes,bearing:residentBearing(root),
        animation,mixer:animation.mixer,rest:animation.actions.idle,restClip:idle,action,stride,
        worker:role==='摊主'?workPose(root):null,vendor:role==='摊主'?vendorPose(root):null})
    }
    bind(initial)
    if(maps.roster&&!spec&&['行人','摊主','顾客'].includes(role)){
      const original=root.userData.library
      let target=original,lease
      // A slot keeps the same Group, address and lane clock. Meshes, pose
      // layers and shoe measurements always belong to one complete GLB.
      function retire(){
        // Retire only private skeletons. Geometry and materials belong to
        // the shared prototype and may still be bound by another slot.
        if(root.userData.library){
          unbindCitizen(actor)
          for(const key of ['feet','stridePose','step','gesture','tray','worker','vendor','bearing','animation',
            'mixer','rest','action','walk','restClip','shoes','vendorWeight'])actor[key]=undefined
          root.userData.library=undefined
        }
        lease?.release?.()
        lease=null
      }
      actor.retireLook=retire
      actor.suspendLook=()=>{
        if(lease?.release&&!actor.reaction)retire()
      }
      actor.selectLook=job=>{
        const data=root.userData
        const name=occupationLook(data.citizen,job,original)
        if(name!==target){
          target=name
          root.visible=patch.visible=false
          // A load can have completed after the last visible frame but
          // before the new rig was bound. The old lease still must end.
          if(lease||!name)retire()
        }
        data.requestedLibrary=name
      }
      // A just-loaded lease can participate immediately. showLook attaches
      // that rig in the same frame, after scheduling and visibility.
      actor.lookReady=()=>!!target&&(root.userData.library===target||maps.has(target))
      actor.showLook=job=>{
        if(!target)return false
        const data=root.userData
        const busy=!!(job.work||job.delivery||job.point?.towLoad||job.tasting)
        if(data.library!==target){
          if(data.library)retire()
          lease??=maps.roster.borrow(target)
          if(!lease?.asset)return false
          const next=make(role,dye,kind,i,look,target)
          root.add(...next.root.children.slice())
          root.scale.copy(next.root.scale)
          Object.assign(data,next.root.userData)
          root.updateMatrixWorld(true)
          bind(next,job)
          actor.poseClock.at=actor.lateral=undefined
          actor.last=0
          actor.gait=gaitFor(data.citizen,data.neighbour,data.appearance)
          actor.busy=undefined
        }
        if(actor.busy!==busy){
          root.traverse(o=>{if(o.name.endsWith('随身物件'))o.visible=!busy})
          actor.busy=busy
        }
        return true
      }
    }
    people.push(actor)
    return root
  }
  const womenAtStalls=new Set([1,2,5,7,9,12,15,17])
  pitches.forEach(([x,z,yaw,dye],i)=>add('摊主',dye,womenAtStalls.has(i)?'woman':'man',{x,z,yaw}))
  shoppers.forEach(([x,z,yaw,dye],i)=>add('顾客',dye,i%2?'woman':'man',{x,z,yaw}))
  const families=[]
  for(const [k,row] of routes.entries()){
    const count=low?Math.ceil(row[5]*.65):row[5]
    for(let j=0;j<count;j++){
      const phase=(j+.44+.16*sin(j*15+k))/count
      // Families keep shared arc progress even when assigned to another ward.
      const adult=add('行人',(j*3+k*5)%8,j%3===0?'woman':'man',null,row,phase,j>0?k*13+j:null)
      const actor=people.at(-1)
      actor.localId='street-'+k+'-'+j
      actor.basePhase=phase*count/row[5]
      if(j===0)families.push({adult,row,phase})
    }
    lookId+=row[5]-count
  }
  // Offset by arc length, not world coordinates, so children take the
  // same turns and bridge grade as their companion at either quality level.
  // There are no child rigs in the Chinese library. Keep their seven lane
  // partners and reserve the IDs so guards and named visitors do not shift.
  if(maps instanceof Map){
    lookId+=families.length
    reserved=families.length
  }else for(const [k,{adult,row,phase}] of families.entries()){
    const perimeter=2*(row[2]-row[1]+PI*row[4])
    const child=add('孩童',[1,2,5,3,0,6,1][k],'child',null,row,(phase+1-.91/perimeter)%1)
    child.userData.companion=adult.name
  }
  // Keep the court procession, side gates and centre of the stairs clear.
  for(const side of [-1,1]){
    const yaw=side<0?0:PI
    for(const z of [-110+courtOffset,-298+courtOffset])add('禁卫',1,'man',{x:side*6.25,z,yaw})
    add('内侍',5,'man',{x:side*6.42,z:courtOffset-192,yaw})
    add('禁卫',7,'man',{x:120+side*4.36,z:courtOffset-409,yaw})
  }
  for(const [x,z,yaw,dye] of [[-90,-565,.4,3],[-98,-651,2.9,5],[114,-548,3,1],[66,-643,0,6]])
    add('宫人',dye,'woman',{x,z:z+courtOffset,yaw})
  // Named visitors keep their own stalls or routes across ward changes.
  for(const [index,visitor] of visitors.entries()){
    if(visitor.library){
      if(visitor.library==='船夫'&&maps instanceof Map&&!maps.has(visitor.library)){
        reserved++
        lookId++
        continue
      }
      const {kind,point,route,phase}=visitor
      add('街坊',0,kind,point,route,phase,route?99+index:null,visitor)
      continue
    }
    const patch=shadow.clone()
    group.add(visitor.root,patch)
    // External film actors may already have a mixer and playing action.
    let animation=visitor.animation
    if(!animation&&visitor.action){
      const {action,root,mixer}=visitor
      const phase=action.time/action.getClip().duration
      animation=motionController(root,[action.getClip(),visitor.restClip??idle],{mixer})
      animation.start('walk',phase)
    }
    people.push({...visitor,animation,rest:animation?.actions.idle,patch,offset:people.length*2.14,last:0})
  }
  // A hidden resident already skips animation and the render list. Skip
  // its entire skeleton too, then propagate the current pose on re-entry.
  for(const {root} of people){
    const update=root.updateMatrixWorld
    root.updateMatrixWorld=function(force){
      if(this.visible)update.call(this,force)
    }
  }
  return {group,people,walk,idle,shoes}
}
