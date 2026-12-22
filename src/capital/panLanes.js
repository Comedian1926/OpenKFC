import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {facing,yawOf} from './bearing.js'
import {panLanesLots,panLanesWalls} from './panLanesPlan.js'
import {panLanesKit} from './panLanesKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {compactStatic} from './staticStreams.js'
import {packWards} from './wardBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './panLanesPlan.js'

function layer(root,group,tier,count){
  const rigid=[]
  const parts=group.children.map(part=>{
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.name=group.name+'·'+part.name
    mesh.count=0
    mesh.visible=false
    mesh.castShadow=tier==='body'&&part.castShadow
    mesh.receiveShadow=true
    if(tier==='detail')mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    if(!mesh.geometry.attributes.windBind&&!mesh.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    root.add(mesh)
    return mesh
  })
  linkWardParts(rigid)
  return {parts,ids:[],tier}
}

// This reach of the inner city is level. The renderer can discard a whole
// tier without changing the permanent lamps, stair treads or wall returns.
export function panLanes(scene,art,low,solid,multiDraw=false){
  const root=new Group(),models=new Map(),bounds=new Box3(),lamps=[],contacts=[],batches=[]
  root.name='潘楼街·珠帛后巷'
  root.visible=false
  root.userData.lamps=lamps
  scene.add(root)
  function place(key,id,x,z,yaw,span=1){
    let model=models.get(key)
    if(!model)models.set(key,model={items:[]})
    const matrix=new Matrix4().makeRotationY(yaw).scale(new Vector3(span,1,1)).setPosition(x,0,z)
    model.items.push({id,x,z,matrix,tier:3})
    bounds.expandByPoint(new Vector3(x,0,z))
    return model
  }
  for(const lot of panLanesLots){
    const {id,x,z,prototype}=lot,[c,s]=facing(lot)
    const model=place(prototype,id,x,z,yawOf(lot))
    const kit=model.kit??=panLanesKit(art,lot)
    for(const g of [kit.body,kit.detail])for(const [u,y,v,r] of g.userData.lamps??[])
      lamps.push([x+c*u+s*v,y,z-s*u+c*v,r])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts)
      contacts.push({x:x+c*u+s*v,z:z-s*u+c*v,w:(s?d:w)/2,d:(s?w:d)/2,h,min,
        roof:roof&&{...roof,side:!!s}})
  }
  for(const line of panLanesWalls){
    const [x,z,a,b]=line,len=Math.hypot(a-x,b-z),n=Math.ceil(len/5)
    for(let i=0;i<n;i++){
      const f=(i+.5)/n
      const model=place('wall',line.id,x+(a-x)*f,z+(b-z)*f,x===a?Math.PI/2:0,len/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const model of models.values())for(const tier of ['body','detail','shell']){
    if(!model.kit[tier])continue
    model[tier]=layer(root,model.kit[tier],tier,model.items.length)
    batches.push(model[tier])
  }
  const packed=multiDraw?packWards(root,root.children.slice()):null
  for(const {parts} of batches)for(const m of parts)compactStatic(m.geometry)
  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const m of batch.parts)m.setMatrixAt(m.count++,item.matrix)
  }
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(bounds.distanceToPoint(p)>range+24){root.visible=false;return}
    const scale=Math.max(.85,Math.min(1.65,zoom))
    const cold=!root.visible
    const moved=cold||scale!==lastZoom||anchor.distanceToSquared(p)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    lastView=revision
    lastZoom=scale
    anchor.copy(p)
    for(const {ids,parts} of batches){
      ids.length=0
      for(const m of parts)m.count=0
    }
    let active=false
    for(const model of models.values())for(const item of model.items){
      const {x,z}=item,r=model.detail?10:4,distance=Math.hypot(p.x-x,p.z-z,p.y-3),d=distance-r
      const tier=cold?3:item.tier
      if(d>range||!view.inView(x,z,distance,r)){item.tier=3;continue}
      active=true
      item.tier=d<(low?16:25)*scale+(tier===0?3:0)?0:d<(low?48:72)*scale+(tier<2?6:0)?1:2
      emit(item.tier===2?model.shell:model.body,item)
      if(item.tier===0&&model.detail)emit(model.detail,item)
    }
    for(const {parts} of batches)for(const m of parts){
      m.visible=m.count>0
      if(m.visible)publishWard(m)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
