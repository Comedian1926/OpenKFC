import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {loomWards} from './loomWardPlan.js'
import {loomWardKit} from './loomWardKits.js'
import {reserveInstances,publishWard,streamedRigid,linkWardParts} from './instanceRoom.js'
import {skylineRange} from './skyline.js'
import {packWardKits} from './wardPacking.js'
import {wardView} from './wardView.js'
import {compactStatic} from './staticStreams.js'

function batch(root,group,use,tier,count){
  const ids=[],parts=[],rigid=[]
  group.traverse(o=>{
    if(!o.isMesh)return
    const mesh=new InstancedMesh(o.geometry,o.material,count)
    mesh.name=group.name+'·'+o.name
    mesh.count=0
    mesh.visible=false
    mesh.castShadow=tier==='body'&&o.castShadow
    mesh.receiveShadow=true
    mesh.userData.loomWardIds=ids
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    if(tier==='detail')mesh.layers.set(1)
    if(!o.geometry.attributes.windBind&&!o.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,o.matrix])
    }
    parts.push(mesh)
    root.add(mesh)
  })
  linkWardParts(rigid)
  return {use,tier,ids,parts}
}

export function loomWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),lamps=[],contacts=[],batches=[],models=new Map()
  const bounds=new Box3(),anchor=new Vector3(),view=wardView()
  root.name='西南外城·织造街坊'
  root.visible=false
  root.userData.lamps=lamps
  scene.add(root)

  // Build collision once, including the terrain delta from the centre
  // of each contact to the shared level foundation of its room.
  function contact(o){
    contacts.push(o)
    solid.push(o)
  }
  const wards=loomWards.map(ward=>{
    const box=new Box3(),items=[]
    function add(lot,span=1){
      const {id,x,z,use}=lot,y=datum(x,z)
      if(!models.has(use))models.set(use,{kit:loomWardKit(art,lot),count:0})
      const model=models.get(use),{kit}=model
      model.count++
      const matrix=new Matrix4().makeRotationY(yawOf(lot))
      matrix.scale(new Vector3(span,1,1)).setPosition(x,y,z)
      box.expandByPoint(new Vector3(x,y,z))
      const radius=lot.w?Math.hypot(lot.w/2+1,lot.d/2+1,lot.h-1):Math.max(3,span/2+1)
      items.push({model,matrix,x,y,z,id,radius,tier:3})
      if(use==='wall')return
      const [c,s]=facing(lot)
      for(const part of [kit.body,kit.detail])for(const [u,h,v,size] of part?.userData.lamps??[])
        lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        contact({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
          roof:roof&&{...roof,side:!!s}})
      }
    }
    for(const lot of ward.lots)add(lot)
    for(const prop of ward.props)add(prop)
    for(const line of ward.walls){
      const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),side=x===a?1:0
      const count=Math.ceil(len/5.6)
      for(let i=0;i<count;i++){
        const f=(i+.5)/count
        add({id:line.id,use:'wall',side,x:x+(a-x)*f,z:z+(b-z)*f},len/count)
      }
      contact({x:(x+a)/2,z:(z+b)/2,w:side?.22:len/2,d:side?len/2:.22,h:2.3,min:0})
    }
    bounds.union(box)
    return {box,items}
  })
  for(const [use,model] of models){
    for(const tier of ['body','detail','shell']){
      const group=model.kit[tier]
      if(group){
        model[tier]=batch(root,group,use,tier,model.count)
        batches.push(model[tier])
      }
    }
    delete model.kit
  }
  const packed=multiDraw?packWardKits(root,{growSources:true}):null
  for(const {parts} of batches)for(const mesh of parts)compactStatic(mesh.geometry)

  function emit(batch,item){
    const index=batch.ids.length
    batch.ids.push(item.id)
    for(const mesh of batch.parts){
      if(index===mesh.instanceMatrix.count){
        mesh.count=index
        reserveInstances(mesh)
      }
      mesh.setMatrixAt(index,item.matrix)
    }
  }
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y),focus=Math.min(1.65,Math.max(.85,zoom))
    if(bounds.distanceToPoint(p)>range+16){
      root.visible=false
      return
    }
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>=4
    const next=view.sync(camera,null,'',moved)
    if(!moved&&next===lastView)return
    anchor.copy(p)
    lastZoom=focus
    lastView=next
    for(const batch of batches)batch.ids.length=0
    let active=false
    for(const {box,items} of wards){
      if(box.distanceToPoint(p)>range+16)continue
      for(const item of items){
        const {x,y,z,radius,model}=item
        const distance=Math.hypot(x-p.x,y+3-p.y,z-p.z),d=distance-radius
        if(d>range||!view.inView(x,z,distance,radius))continue
        item.tier=d<(low?28:42)*focus+(item.tier===0?5:0)?0:
          d<(low?65:94)*focus+(item.tier<=1?8:0)?1:2
        if(item.tier===2&&!model.shell)continue
        emit(item.tier===2?model.shell:model.body,item)
        if(!item.tier&&model.detail)emit(model.detail,item)
        active=true
      }
    }
    for(const {ids,parts} of batches)for(const mesh of parts){
      mesh.count=ids.length
      mesh.visible=mesh.count>0
      // Detached sources only supply matrices to packWards.flush().
      if(mesh.visible&&mesh.parent)publishWard(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,cull,batches,contacts,packed}
}
