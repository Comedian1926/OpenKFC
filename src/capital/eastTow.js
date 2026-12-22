import {DynamicDrawUsage,Group,InstancedMesh,Matrix4} from 'three'
import {eastTowSites} from './eastTowPlan.js'
import {eastTowKit} from './eastTowKits.js'
import {datum} from './relief.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {compactStatic} from './staticStreams.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

function layer(root,source,tier,count){
  const ids=[],parts=[],rigid=[]
  for(const o of source.children){
    const mesh=new InstancedMesh(o.geometry,o.material,count)
    mesh.name='东纤道·'+source.name+'/'+o.name
    mesh.visible=false
    mesh.count=0
    mesh.castShadow=tier==='body'&&o.castShadow
    mesh.receiveShadow=true
    if(tier==='detail')mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    rigid.push([mesh,o.matrix])
    parts.push(mesh)
    root.add(mesh)
  }
  linkWardParts(rigid)
  return {tier,parts,ids}
}

export function eastTow(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],models=new Map(),batches=[]
  root.name='汴河东段·两岸纤道'
  root.visible=false
  scene.add(root)
  for(const {id,x,z,point,kind,yaw,axis} of eastTowSites){
    const tree=kind==='willow',variant=tree?x%2:0,key=kind+variant
    let model=models.get(key)
    if(!model)models.set(key,model={kit:eastTowKit(art,kind,variant),items:[],tree})
    const y=datum(x,z),matrix=new Matrix4().makeRotationY(yaw)
    // Vary pollard height while keeping the root flare and trunk on station.
    const height=tree?.95+(x%13)*.021:1
    matrix.scale({x:1,y:height,z:1}).setPosition(x,y,z)
    model.items.push({id,x,y,z,matrix,tier:3})
    for(const [s,t,w,d,h,min,slope] of model.kit.contacts){
      const [a,b]=point(s,t)
      const o={owner:id,x:a,z:b,w:w/2,d:d/2,h:h*height,min:min*height,axis,shift:y-datum(a,b)}
      if(slope){o.slope=slope;o.axis=[-axis[1],axis[0]]}
      contacts.push(o)
    }
  }
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      model[tier]=layer(root,model.kit[tier],tier,model.items.length)
      batches.push(model[tier])
    }
    delete model.kit
  }
  // Vine displacement needs instanceMatrix in world space. Preserve the
  // original foliage draws on both backends, including in the distance.
  const packed=multiDraw?packWards(root,root.children.filter(o=>o.material!==art.vine)):null
  for(const {parts} of batches)for(const mesh of parts)compactStatic(mesh.geometry)
  const view=wardView()
  let lastX,lastY,lastZ,lastFocus,lastView
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const part of batch.parts)part.setMatrixAt(part.count++,item.matrix)
  }
  function cull(p,zoom=1,camera){
    const {x,y=0,z}=p,range=skylineRange(low,y)
    if(x<1570-range||x>3160+range||z<380-range||z>505+range){
      root.visible=false
      return
    }
    const focus=Math.min(1.8,Math.max(.85,zoom))
    const moved=!root.visible||lastFocus!==focus||(x-lastX)**2+(y-lastY)**2+(z-lastZ)**2>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    lastX=x;lastY=y;lastZ=z;lastFocus=focus;lastView=revision
    for(const {parts,ids} of batches){
      ids.length=0
      for(const mesh of parts)mesh.count=0
    }
    let active=false
    for(const model of models.values())for(const item of model.items){
      const r=model.tree?6:10,distance=Math.hypot(item.x-x,item.y+3-y,item.z-z),d=distance-r
      if(d>range||!view.inView(item.x,item.z,distance,r))continue
      active=true
      item.tier=d<(low?22:36)*focus+(item.tier===0?4:0)?0:
        d<(low?63:102)*focus+(item.tier<=1?8:0)?1:2
      emit(item.tier===2?model.shell:model.body,item)
      if(!item.tier)emit(model.detail,item)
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
