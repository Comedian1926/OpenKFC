import {Box3,Group,InstancedMesh,DynamicDrawUsage,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {watchStoresLots,watchStoresWalls} from './watchStoresPlan.js'
import {watchStoresKit} from './watchStoresKits.js'
import {redbirdLaneWallKit} from './redbirdLaneKits.js'
import {compactStatic} from './staticStreams.js'

export * from './watchStoresPlan.js'

function layer(root,group,tier,capacity){
  const rigid=[],parts=[]
  for(const part of group.children){
    const mesh=new InstancedMesh(part.geometry,part.material,capacity)
    mesh.name=group.name+'·'+part.name
    mesh.visible=false
    mesh.count=0
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.castShadow=tier==='body'&&part.castShadow
    mesh.receiveShadow=true
    if(tier==='detail')mesh.layers.set(1)
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    if(!part.geometry.attributes.windBind&&!part.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    root.add(mesh)
    parts.push(mesh)
  }
  linkWardParts(rigid)
  return {tier,parts,ids:[]}
}

export function watchStores(scene,art,low,solid,multiDraw=false){
  const root=new Group(),zones=[new Box3(),new Box3()],models=new Map(),batches=[],contacts=[],rows=[]
  root.name='内城东垣·军料与更铺'
  root.userData.lamps=[]
  root.visible=false
  scene.add(root)
  function place(model,id,x,z,yaw,length=1){
    const y=datum(x,z),matrix=new Matrix4().makeRotationY(yaw)
    matrix.scale(new Vector3(length,1,1)).setPosition(x,y,z)
    zones[z< -1000?0:1].expandByPoint(new Vector3(x,y,z))
    const row={id,x,y,z,matrix,tier:3}
    rows.push(row)
    model.items.push(row)
    return y
  }
  for(const lot of watchStoresLots){
    const {id,prototype,x,z}=lot,[c,s]=facing(lot)
    if(!models.has(prototype))models.set(prototype,{kit:watchStoresKit(art,lot),items:[]})
    const model=models.get(prototype),y=place(model,id,x,z,yawOf(lot))
    for(const [u,h,v,size] of model.kit.detail.userData.lamps??[])
      root.userData.lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    // All levels of the house have one datum. Preserve it even when the
    // centre of a tread and the centre of the landing sample different soil.
    for(const [u,v,w,d,h,min=0,roof] of model.kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s!==!!roof.turn}})
    }
  }
  const wall={kit:redbirdLaneWallKit(art),items:[]}
  models.set('wall',wall)
  for(const line of watchStoresWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/5)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      place(wall,line.id,x+(a-x)*t,z+(b-z)*t,x===a?Math.PI/2:0,len/n)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      const group=model.kit[tier]
      if(group)batches.push(model[tier]=layer(root,group,tier,model.items.length))
    }
    model.kit=null
  }
  const packed=multiDraw?packWards(root,root.children.slice(),{kit:true}):null
  for(const {parts} of batches)for(const mesh of parts)compactStatic(mesh.geometry)
  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function emit(batch,item){
    const index=batch.ids.push(item.id)-1
    for(const part of batch.parts)part.setMatrixAt(index,item.matrix)
  }
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(zones.every(bounds=>bounds.distanceToPoint(p)>range+22)){root.visible=false;return}
    const focus=Math.max(.85,Math.min(1.65,zoom))
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    anchor.copy(p)
    lastZoom=focus
    lastView=revision
    for(const b of batches)b.ids.length=0
    let active=false
    for(const model of models.values())for(const item of model.items){
      const {x,y,z}=item,r=model.detail?10:4
      const distance=Math.hypot(x-p.x,y+3-p.y,z-p.z),d=distance-r
      if(d>range||!view.inView(x,z,distance,r)){item.tier=3;continue}
      active=true
      item.tier=d<(low?13:19)*focus+(item.tier===0?3:0)?0:
        d<(low?35:58)*focus+(item.tier<=1?6:0)?1:2
      emit(item.tier===2?model.shell:model.body,item)
      if(!item.tier&&model.detail)emit(model.detail,item)
    }
    for(const {parts,ids} of batches)for(const mesh of parts){
      mesh.count=ids.length
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return {root,contacts,rows,batches,packed,cull}
}
