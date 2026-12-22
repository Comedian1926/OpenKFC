import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {produceWards} from './produceWardPlan.js'
import {produceWardKit} from './produceWardKits.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardKitLists} from './wardPacking.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {compactStatic} from './staticStreams.js'

export * from './produceWardPlan.js'

function layer(root,source,tier,count){
  const parts=[],rigid=[]
  source.traverse(part=>{
    if(!part.isMesh)return
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.name=source.name+'·'+part.name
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
    parts.push(mesh)
    root.add(mesh)
  })
  linkWardParts(rigid)
  return {parts,ids:[],tier}
}

export function produceWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),bounds=new Box3(),models=new Map(),batches=[],lamps=[],contacts=[]
  root.visible=false
  root.name='东南外城·菜市里坊'
  root.userData.lamps=lamps
  scene.add(root)

  // Keep one small visibility box per street, one source per prototype.
  // Contact heights are relative to the foundation, even across a slope.
  const blocks=produceWards.map(ward=>{
    const items=[],box=new Box3()
    function place(lot,span=1){
      const {id,x,z,prototype}=lot,y=datum(x,z)
      let model=models.get(prototype)
      if(!model)models.set(prototype,model={kit:produceWardKit(art,lot),count:0})
      model.count++
      const matrix=new Matrix4().makeRotationY(yawOf(lot))
      matrix.scale(new Vector3(span,1,1)).setPosition(x,y,z)
      box.expandByPoint(new Vector3(x,y,z))
      const radius=lot.w?Math.hypot(lot.w/2+1.2,lot.d/2+1.2,lot.h):4
      items.push({id,x,y,z,matrix,model,radius,tier:3})
      if(!lot.w)return
      const [c,s]=facing(lot),{kit}=model
      for(const g of [kit.body,kit.detail])for(const [u,h,v,r] of g?.userData.lamps??[])
        lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,r])
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        contacts.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
          roof:roof&&{...roof,side:!!s}})
      }
    }
    for(const lot of ward.lots)place(lot)
    for(const line of ward.walls){
      const [x,z,a,b]=line,len=Math.hypot(a-x,b-z),side=x===a?1:0,n=Math.ceil(len/5)
      for(let i=0;i<n;i++){
        const t=(i+.5)/n
        place({id:line.id,use:'wall',prototype:'wall',x:x+(a-x)*t,z:z+(b-z)*t,side},len/n)
      }
      contacts.push({x:(x+a)/2,z:(z+b)/2,w:side?.22:len/2,d:side?len/2:.22,h:2.3,min:0})
    }
    bounds.union(box)
    return {box,items}
  })
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      const group=model.kit[tier]
      if(!group)continue
      model[tier]=layer(root,group,tier,model.count)
      batches.push(model[tier])
    }
    delete model.kit
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw,{growSources:true})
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
    let active=false
    for(const {box,items} of blocks){
      if(box.distanceToPoint(p)>range+16)continue
      for(const item of items){
        const {model,x,y,z,radius}=item
        const distance=Math.hypot(x-p.x,y+3-p.y,z-p.z),d=distance-radius
        if(d>range||!view.inView(x,z,distance,radius))continue
        item.tier=d<(low?21:33)*focus+(item.tier===0?4:0)?0:
          d<(low?60:87)*focus+(item.tier<=1?7:0)?1:2
        emit(item.tier===2?model.shell:model.body,item)
        if(item.tier===0&&model.detail)emit(model.detail,item)
        active=true
      }
    }
    for(const {parts} of batches)for(const mesh of parts){
      mesh.visible=mesh.count>0
      if(mesh.visible&&mesh.parent)publish(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,cull,batches,contacts,packed}
}
