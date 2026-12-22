import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardKitLists} from './wardPacking.js'
import {compactStatic} from './staticStreams.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {fruitHamletLots,fruitHamletWalls} from './fruitHamletPlan.js'
import {sericultureWallKit} from './sericultureKits.js'
import {fruitHamletKit} from './fruitHamletKits.js'

export * from './fruitHamletPlan.js'

function layer(root,source,tier,count){
  const parts=[],rigid=[],ids=[]
  source.traverse(part=>{
    if(!part.isMesh)return
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.name=source.name+'·'+part.name
    mesh.userData.fruitHamletIds=ids
    mesh.count=0
    mesh.visible=false
    mesh.castShadow=tier==='body'&&part.castShadow
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    if(tier==='detail')mesh.layers.set(1)
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    if(!part.geometry.attributes.windBind&&!part.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    root.add(mesh)
    parts.push(mesh)
  })
  linkWardParts(rigid)
  return {tier,ids,parts}
}

export function fruitHamlet(scene,art,low,solid,multiDraw=false){
  return farmstead(scene,art,low,solid,multiDraw,{
    id:'fruit-hamlet',name:'东郊·果农五院',lots:fruitHamletLots,walls:fruitHamletWalls,kit:fruitHamletKit
  })
}

// Keep separate bounds, contact owners and instance lists for the outlying
// roadside stops. They use the same low fences and terrain-relative floors.
export function farmstead(scene,art,low,solid,multiDraw,{id,name,lots,walls,kit}){
  const root=new Group(),models=new Map(),batches=[],contacts=[],lamps=[],bounds=new Box3()
  root.name=name
  root.userData={id,lamps,lots:lots.map(l=>l.id)}
  root.visible=false
  scene.add(root)
  function place(lot,build,radius,scale=1){
    const {x,z,id,prototype}=lot,[c,s]=facing(lot),y=datum(x,z)
    if(!models.has(prototype))models.set(prototype,{kit:build(),items:[]})
    const {kit,items}=models.get(prototype)
    const matrix=new Matrix4().makeRotationY(yawOf(lot)).scale(new Vector3(scale,1,1)).setPosition(x,y,z)
    items.push({id,x,y,z,matrix,radius,tier:3})
    bounds.expandByPoint(new Vector3(x,y,z))
    for(const part of [kit.body,kit.detail])for(const [a,h,b,r] of part.userData.lamps??[])
      lamps.push([x+c*a+s*b,y+h,z-s*a+c*b,r])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const lot of lots)
    place(lot,()=>kit(art,lot),Math.hypot(lot.w/2+1.2,lot.d/2+1.2,lot.h))
  for(const line of walls){
    const [x,z,a,b]=line,{id}=line,len=Math.hypot(a-x,b-z),side=x===a?1:0
    const n=Math.ceil(len/2.48)
    for(let i=0;i<n;i++){
      const f=(i+.5)/n
      place({x:x+f*(a-x),z:z+f*(b-z),side,id,prototype:'fence'},()=>sericultureWallKit(art,false),3,len/n)
    }
    const r=.076
    contacts.push({owner:id,x:(x+a)/2,z:(z+b)/2,w:side?r:len/2,d:side?len/2:r,h:1.26,min:0})
  }
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      model[tier]=layer(root,model.kit[tier],tier,model.items.length)
      batches.push(model[tier])
    }
    delete model.kit
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw)
  for(const {parts} of batches)for(const mesh of parts)compactStatic(mesh.geometry)
  const view=wardView(),anchor=new Vector3()
  let lastView,lastZoom
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const mesh of batch.parts)append(mesh,item.matrix)
  }
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y),focus=Math.max(.85,Math.min(1.65,zoom))
    if(bounds.distanceToPoint(p)>range+16){root.visible=false;return}
    const moved=!root.visible||lastZoom!==focus||anchor.distanceToSquared(p)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    lastView=revision
    lastZoom=focus
    anchor.copy(p)
    for(const {ids,parts} of batches){
      ids.length=0
      for(const mesh of parts)mesh.count=0
    }
    root.visible=false
    for(const model of models.values())for(const item of model.items){
      const {x,y,z,radius}=item,distance=Math.hypot(x-p.x,y+3-p.y,z-p.z),d=distance-radius
      if(d>range||!view.inView(x,z,distance,radius))continue
      item.tier=d<(low?22:35)*focus+(item.tier===0?4:0)?0:
        d<(low?66:98)*focus+(item.tier<=1?7:0)?1:2
      emit(item.tier===2?model.shell:model.body,item)
      if(item.tier===0)emit(model.detail,item)
      root.visible=true
    }
    for(const {parts} of batches)for(const mesh of parts){
      mesh.visible=mesh.count>0
      if(mesh.visible&&mesh.parent)publish(mesh)
    }
    packed?.flush()
  }
  return {root,cull,contacts,batches,packed}
}
