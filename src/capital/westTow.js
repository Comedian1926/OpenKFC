import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {westTowLots,westTowWalls} from './westTowPlan.js'
import {westTowKit} from './westTowKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardKitLists} from './wardPacking.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './westTowPlan.js'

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

export function westTow(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],lamps=[],models=new Map(),batches=[],bounds=new Box3()
  root.name='OpenKFC·西堤铺院'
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
  for(const lot of westTowLots){
    const {use,id,x,z}=lot,[c,s]=facing(lot)
    const {model,y}=place(use,id,x,z,yawOf(lot))
    const kit=model.kit??=westTowKit(art,lot)
    for(const group of [kit.body,kit.detail])
      for(const [u,h,v,size] of group.userData.lamps??[])
        lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const line of westTowWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/5)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const {model}=place('wall',line.id,x+(a-x)*t,z+(b-z)*t,x===a?Math.PI/2:0,len/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      if(!model.kit[tier])continue
      model[tier]=layer(root,model.kit[tier],tier,model.items.length)
      batches.push(model[tier])
    }
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw)
  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const mesh of batch.parts)append(mesh,item.matrix)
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
      if(Math.abs(x-p.x)>range+r)continue
      const distance=Math.hypot(x-p.x,z-p.z,y+3-p.y),d=distance-r
      if(d>range||!view.inView(x,z,distance,r))continue
      active=true
      item.tier=d<(low?16:24)*focus+(item.tier===0?3:0)?0:
        d<(low?47:73)*focus+(item.tier<=1?6:0)?1:2
      emit(item.tier===2?model.shell:model.body,item)
      if(item.tier===0&&model.detail)emit(model.detail,item)
    }
    for(const {parts} of batches)for(const mesh of parts){
      mesh.visible=mesh.count>0
      if(mesh.visible)publish(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
