import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {lanternWardKit,lanternWardWallKit} from './lanternWardKits.js'
import {lanternWards} from './lanternWardPlan.js'
import {streamedRigid,linkWardParts} from './instanceRoom.js'
import {skylineRange} from './skyline.js'
import {wardKitLists} from './wardPacking.js'
import {wardView} from './wardView.js'

// One prefix per kit and tier. Keep the source address of every selected
// instance, even for non-rigid lamp and cloth layers sharing that prefix.
function batch(root,source,tier,count){
  const parts=[],ids=[],rigid=[]
  source.traverse(o=>{
    if(!o.isMesh)return
    const mesh=new InstancedMesh(o.geometry,o.material,count)
    mesh.name=source.name+'·'+o.name
    mesh.count=0
    mesh.visible=false
    mesh.receiveShadow=true
    mesh.castShadow=tier==='body'&&o.castShadow
    if(tier==='detail')mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.userData.lanternWardIds=ids
    if(!o.geometry.attributes.windBind&&!o.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,o.matrix])
    }
    root.add(mesh)
    parts.push(mesh)
  })
  linkWardParts(rigid)
  return {ids,parts,tier}
}

export function lanternWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),lamps=[],contacts=[],batches=[],kits=new Map()
  const bounds=new Box3(),view=wardView(),anchor=new Vector3()
  root.name='东北里坊·灯棚后街'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  function model(use,lot){
    if(kits.has(use))return kits.get(use)
    const kit=lot?lanternWardKit(art,lot):lanternWardWallKit(art)
    const model={kit,count:0}
    kits.set(use,model)
    return model
  }
  function contact(o){
    solid.push(o)
    contacts.push(o)
  }
  const wards=lanternWards.map(court=>{
    const box=new Box3(),items=[]
    function add(model,id,x,z,yaw,length=1){
      const y=datum(x,z),matrix=new Matrix4().makeRotationY(yaw)
      matrix.scale(new Vector3(length,1,1)).setPosition(x,y,z)
      const item={model,id,x,y,z,matrix,radius:Math.max(10,length/2),tier:3}
      items.push(item)
      model.count++
      box.expandByPoint(new Vector3(x,y,z))
      return y
    }
    for(const lot of court.lots){
      const {id,x,z,use}=lot,[c,s]=facing(lot)
      const source=model(use,lot),{kit}=source,y=add(source,id,x,z,yawOf(lot))
      for(const part of [kit.body,kit.detail]){
        for(const [u,h,v,size] of part.userData.lamps??[])
          lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
      }
      for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
        const a=x+c*u+s*v,b=z-s*u+c*v
        contact({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
          roof:roof&&{...roof,side:!!s}})
      }
    }
    for(const line of court.walls){
      const [x,z,a,b]=line,u=(x+a)/2,v=(z+b)/2,length=Math.hypot(a-x,b-z)
      // Bound the UV stretch and follow the grade on long alley walls.
      const bays=Math.ceil(length/5.6),span=length/bays
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays
        add(model('wall'),line.id,x+(a-x)*t,z+(b-z)*t,x===a?Math.PI/2:0,span)
      }
      contact({x:u,z:v,w:x===a?.22:length/2,d:x===a?length/2:.22,h:2.3,min:0})
    }
    bounds.union(box)
    return {box,items}
  })
  for(const model of kits.values()){
    for(const tier of ['body','detail','shell'])if(model.kit[tier]){
      model[tier]=batch(root,model.kit[tier],tier,model.count)
      batches.push(model[tier])
    }
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw,{growSources:true})
  function emit(bucket,item){
    bucket.ids.push(item.id)
    for(const mesh of bucket.parts)append(mesh,item.matrix)
  }
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y),focus=Math.min(1.65,Math.max(.85,zoom))
    if(bounds.distanceToPoint(p)>range+44){
      root.visible=false
      return
    }
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>=4
    const next=view.sync(camera,null,'',moved)
    if(!moved&&next===lastView)return
    lastView=next
    lastZoom=focus
    anchor.copy(p)
    for(const {ids,parts} of batches){
      ids.length=0
      for(const mesh of parts)mesh.count=0
    }
    let active=false
    for(const {box,items} of wards){
      if(box.distanceToPoint(p)>range+44)continue
      for(const item of items){
        const {x,y,z,model,radius}=item
        const distance=Math.hypot(x-p.x,z-p.z,y+3-p.y),d=distance-radius
        if(d>range||!view.inView(x,z,distance,radius))continue
        active=true
        item.tier=d<(low?30:49)*focus+(item.tier===0?5:0)?0:
          d<(low?74:113)*focus+(item.tier<=1?8:0)?1:2
        emit(item.tier===2?model.shell:model.body,item)
        if(!item.tier&&model.detail)emit(model.detail,item)
      }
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
