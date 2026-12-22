import {Mesh,MeshLambertMaterial,Box3,Group,InstancedMesh,DynamicDrawUsage,Matrix4,Vector3} from 'three'
import {mergeRigid} from './mergeRigid.js'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {wineAvenueLots,wineAvenueWalls} from './wineAvenuePlan.js'
import {wineAvenueKit} from './wineAvenueKits.js'
import {redbirdLaneWallKit} from './redbirdLaneKits.js'
import {compactStatic} from './staticStreams.js'

export * from './wineAvenuePlan.js'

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

export function wineAvenue(scene,art,low,solid,multiDraw=false){
  const root=new Group(),bounds=new Box3(),models=new Map(),batches=[],contacts=[],rows=[]
  const distant=new MeshLambertMaterial({name:'御街酒市·远景',vertexColors:true})
  root.name='御街·酒肆与瓦舍'
  root.userData.lamps=[]
  root.visible=false
  scene.add(root)
  function place(model,id,x,z,yaw,length=1){
    const y=datum(x,z),matrix=new Matrix4().makeRotationY(yaw)
    matrix.scale(new Vector3(length,1,1)).setPosition(x,y,z)
    bounds.expandByPoint(new Vector3(x,y,z))
    const row={id,x,y,z,matrix,tier:3}
    rows.push(row)
    model.items.push(row)
    return y
  }
  for(const lot of wineAvenueLots){
    const {id,use,x,z}=lot,[c,s]=facing(lot)
    if(!models.has(use))models.set(use,{kit:wineAvenueKit(art,lot),radius:Math.hypot(lot.roof.hw,lot.roof.hd,lot.h+lot.rise-2),items:[]})
    const model=models.get(use),y=place(model,id,x,z,yawOf(lot))
    for(const group of [model.kit.body,model.kit.detail])for(const [u,h,v,size] of group.userData.lamps??[])
      root.userData.lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    // All levels of the house have one datum. Preserve it even when the
    // centre of a tread and the centre of the landing sample different soil.
    for(const [u,v,w,d,h,min=0,roof] of model.kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s}})
    }
  }
  const wall={kit:redbirdLaneWallKit(art),items:[]}
  models.set('wall',wall)
  for(const line of wineAvenueWalls){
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
      if(tier==='shell'){
        const mesh=new Mesh(mergeRigid(group.children),distant)
        mesh.receiveShadow=true
        group.clear().add(mesh)
      }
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
    if(bounds.distanceToPoint(p)>range+22){root.visible=false;return}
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
      const {x,y,z}=item,r=model.radius??4
      const distance=Math.hypot(x-p.x,y+3-p.y,z-p.z),d=distance-r
      if(d>range||!view.inView(x,z,distance,r)){item.tier=3;continue}
      active=true
      item.tier=d<(low?14:22)*focus+(item.tier===0?3:0)?0:
        d<(low?37:70)*focus+(item.tier<=1?6:0)?1:2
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
