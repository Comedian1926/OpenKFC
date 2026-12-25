import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {royalWalkLots,royalWalkWalls,royalWalkBeds,royalWalkTrim,royalWalkRailBays} from './royalWalkPlan.js'
import {royalWalkKit,royalWalkBed,royalWalkBracket,royalWalkRail} from './royalWalkKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './royalWalkPlan.js'

export function royalWalk(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],lamps=[],models=new Map(),batches=[],bounds=new Box3()
  root.name='御街·仪仗班院'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)

  function add(key,id,x,z,angle,span=1){
    if(!models.has(key))models.set(key,{items:[]})
    const model=models.get(key),y=datum(x,z)
    const matrix=new Matrix4().makeRotationY(angle)
    matrix.scale(new Vector3(span,1,1)).setPosition(x,y,z)
    model.items.push({id,x,y,z,matrix,tier:3})
    bounds.expandByPoint(new Vector3(x,y,z))
    return {model,y}
  }
  for(const lot of royalWalkLots){
    const {use,id,x,z}=lot,[c,s]=facing(lot)
    const {model,y}=add(use,id,x,z,yawOf(lot))
    const kit=model.kit??=royalWalkKit(art,lot)
    for(const group of [kit.body,kit.detail])
      for(const [u,h,v,size] of group.userData.lamps??[])
        lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const line of royalWalkWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/5)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const {model}=add('wall',line.id,x+(a-x)*t,z+(b-z)*t,x===a?Math.PI/2:0,len/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  for(const bed of royalWalkBeds){
    const {id,x,z,side}=bed
    const {model}=add('bed',id,x,z,yawOf(bed))
    model.kit??=royalWalkBed(art)
    contacts.push({x,z,w:side%2?.55:1.5,d:side%2?1.5:.55,h:.38,min:0})
    const [c,s]=facing(bed)
    contacts.push({x:x-c*.53,z:z+s*.53,w:s?.32:.63,d:s?.63:.32,h:1.4,min:.38})
  }
  // Follow the exact bay spacing of the two existing shade-frame families.
  // Only the avenue face of each aisle is dressed. Street traffic and roof
  // walking continue to use the original, immutable procession contacts.
  for(const {x,z,s,court,bays,length,id} of royalWalkTrim){
    for(let i=0;i<bays;i++){
      const v=z+length*((i+.5)/bays-.5)
      const {model}=add(court?'court':'street',id+'/bay/'+i,x,v,-s*Math.PI/2)
      model.kit??=royalWalkBracket(art,court)
    }
  }
  // Keep a separate shared prototype for the selected bays. The original
  // procession retains ownership of all posts, lamps and contacts.
  for(const {id,x,z,s,pitch} of royalWalkRailBays()){
    const {model}=add('black-rail/'+pitch,id,x,z,-s*Math.PI/2)
    model.kit??=royalWalkRail(art,pitch)
  }
  solid.push(...contacts)

  // One order per prototype and tier. Lamps with their own wind bindings
  // follow that order but keep their separate depth and vertex programs.
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      const source=model.kit[tier]
      if(!source)continue
      const parts=[],rigid=[],ids=[]
      for(const part of source.children){
        const mesh=new InstancedMesh(part.geometry,part.material,model.items.length)
        mesh.name=source.name+'·'+part.name
        mesh.count=0
        mesh.visible=false
        mesh.receiveShadow=true
        mesh.castShadow=tier==='body'&&part.castShadow
        if(tier==='detail')mesh.layers.set(1)
        if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
        mesh.instanceMatrix.setUsage(DynamicDrawUsage)
        if(!part.geometry.attributes.windBind&&!part.geometry.attributes.drop){
          streamedRigid.add(mesh)
          rigid.push([mesh,part.matrix])
        }
        root.add(mesh)
        parts.push(mesh)
      }
      linkWardParts(rigid)
      model[tier]={tier,ids,parts}
      batches.push(model[tier])
    }
  }
  const packed=multiDraw?packWards(root,root.children.slice()):null
  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const mesh of batch.parts)mesh.setMatrixAt(mesh.count++,item.matrix)
  }
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(bounds.distanceToPoint(p)>range+30){root.visible=false;return}
    const focus=Math.max(.85,Math.min(zoom,1.65))
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    lastView=revision
    lastZoom=focus
    anchor.copy(p)
    for(const {ids,parts} of batches){
      ids.length=0
      for(const mesh of parts)mesh.count=0
    }
    let active=false
    for(const model of models.values())for(const item of model.items){
      const {x,y,z}=item,r=model.shell&&model.detail?12:4
      const distance=Math.hypot(x-p.x,z-p.z,y+3-p.y),d=distance-r
      if(d>(model.shell?range:89*focus)||!view.inView(x,z,distance,r))continue
      item.tier=d<(low?19:31)*focus+(item.tier===0?4:0)?0:
        d<(low?57:88)*focus+(item.tier<=1?7:0)?1:2
      if(item.tier===2&&!model.shell)continue
      active=true
      emit(item.tier===2?model.shell:model.body,item)
      if(item.tier===0&&model.detail)emit(model.detail,item)
    }
    for(const {parts} of batches)for(const mesh of parts){
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
