import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {slantStreetLots,slantStreetWalls} from './slantStreetPlan.js'
import {slantStreetKit} from './slantStreetKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {compactStatic} from './staticStreams.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './slantStreetPlan.js'

// Matrices for one prototype share a prefix across material slots. Keep
// the source IDs addressable even after rigid parts have been packed.
function layer(root,source,tier,count){
  const ids=[],parts=[],rigid=[]
  for(const part of source.children){
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.name=source.name+'·'+part.name
    mesh.count=0
    mesh.visible=false
    mesh.castShadow=tier==='body'&&part.castShadow
    mesh.receiveShadow=true
    if(tier==='detail')mesh.layers.set(1)
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    if(!mesh.geometry.attributes.windBind&&!mesh.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    root.add(mesh)
    parts.push(mesh)
  }
  linkWardParts(rigid)
  return {tier,ids,parts}
}

export function slantStreet(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],lamps=[],models=new Map(),batches=[],bounds=new Box3()
  root.name='西城·斜街百作'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  function place(key,id,x,z,yaw,scale=1){
    let model=models.get(key)
    if(!model)models.set(key,model={items:[]})
    const y=datum(x,z),matrix=new Matrix4().makeRotationY(yaw)
    matrix.scale(new Vector3(scale,1,1)).setPosition(x,y,z)
    model.items.push({x,y,z,id,matrix,tier:3})
    bounds.expandByPoint(new Vector3(x,y,z))
    return {model,y}
  }
  for(const lot of slantStreetLots){
    const {use,id,x,z,axis}=lot,[c,s]=facing(lot),swap=lot.side%2
    const {model,y}=place(use,id,x,z,yawOf(lot))
    const kit=model.kit??=slantStreetKit(art,lot)
    for(const group of [kit.body,kit.detail])
      for(const [u,h,v,size] of group.userData.lamps??[])
        lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({x:a,z:b,axis,w:(swap?d:w)/2,d:(swap?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!swap}})
    }
  }
  for(const line of slantStreetWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/5)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const {model}=place('wall',line.id,x+(a-x)*t,z+(b-z)*t,Math.atan2(z-b,a-x),len/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({x:(x+a)/2,z:(z+b)/2,axis:[(a-x)/len,(b-z)/len],w:len/2,d:.25,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      if(!model.kit[tier])continue
      model[tier]=layer(root,model.kit[tier],tier,model.items.length)
      batches.push(model[tier])
    }
  }
  const packed=multiDraw?packWards(root,root.children.slice()):null
  for(const {parts} of batches)for(const mesh of parts)compactStatic(mesh.geometry)
  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const part of batch.parts)part.setMatrixAt(part.count++,item.matrix)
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
      const {x,y,z}=item,r=model.detail?13:4
      const distance=Math.hypot(x-p.x,z-p.z,y+3-p.y),d=distance-r
      if(d>range||!view.inView(x,z,distance,r))continue
      active=true
      item.tier=d<(low?18:28)*focus+(item.tier===0?3:0)?0:
        d<(low?55:84)*focus+(item.tier<=1?6:0)?1:2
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
