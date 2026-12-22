import {DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {nanxunFairLots,nanxunFairWalls,nanxunPoint} from './nanxunFairPlan.js'
import {nanxunFairKit} from './nanxunFairKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardKitLists} from './wardPacking.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './nanxunFairPlan.js'

function layer(root,group,tier,count){
  const rigid=[]
  const parts=group.children.map(part=>{
    const {geometry,material}=part,mesh=new InstancedMesh(geometry,material,count)
    mesh.name=group.name+'·'+part.name
    mesh.count=0
    mesh.visible=false
    mesh.receiveShadow=true
    mesh.castShadow=tier==='body'&&part.castShadow
    if(tier==='detail')mesh.layers.set(1)
    if(material.userData.depthMaterial)mesh.customDepthMaterial=material.userData.depthMaterial
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    if(!geometry.attributes.windBind&&!geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    root.add(mesh)
    return mesh
  })
  linkWardParts(rigid)
  return {tier,parts,ids:[]}
}

export function nanxunFair(scene,art,low,solid,multiDraw=false){
  const root=new Group(),models=new Map(),contacts=[],lamps=[],batches=[]
  root.name='南薰门·官桥商院'
  root.userData={id:'nanxun',lots:nanxunFairLots.map(l=>l.id),lamps}
  root.visible=false
  scene.add(root)

  function place(key,id,x,z,yaw,radius,scale=1){
    if(!models.has(key))models.set(key,{rows:[],layers:[]})
    const model=models.get(key),y=datum(x,z)
    const matrix=new Matrix4().makeRotationY(yaw).scale({x:scale,y:1,z:1}).setPosition(x,y,z)
    model.rows.push({id,x,y,z,radius,matrix,level:0})
    return {model,y}
  }
  for(const l of nanxunFairLots){
    const {id,prototype,x,z,w,d,side,yaw,over}=l
    const {model,y}=place(prototype,id,x,z,yaw,Math.hypot(w/2+over,d/2+over)+1)
    const kit=model.kit??=nanxunFairKit(art,l)
    for(const [u,h,v,size] of kit.detail.userData.lamps??[]){
      const [a,b]=nanxunPoint(l,u,v)
      lamps.push([a,y+h,b,size])
    }
    for(const [u,v,width,depth,h,min,roof] of kit.contacts){
      const [a,b]=nanxunPoint(l,u,v),turn=!!(side%2)
      contacts.push({owner:id,x:a,z:b,w:(turn?depth:width)/2,d:(turn?width:depth)/2,
        h,min,shift:y-datum(a,b),roof:roof&&{...roof,side:turn}})
    }
  }
  for(const line of nanxunFairWalls){
    const [x,z,a,b]=line,length=Math.hypot(a-x,b-z),n=Math.ceil(length/4.5),turn=x===a
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      const {model}=place('wall',line.id+'/'+j,x+t*(a-x),z+t*(b-z),turn?Math.PI/2:0,3,length/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:turn?.22:length/2,d:turn?length/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const {kit,layers,rows} of models.values()){
    for(const tier of ['body','detail','shell'])if(kit[tier])layers.push(layer(root,kit[tier],tier,rows.length))
    batches.push(...layers)
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw)
  const view=wardView(),last=new Vector3()
  let revision,focus
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x)>range+100||Math.abs(p.z-2730)>range+430){
      root.visible=false
      return
    }
    const scale=Math.min(1.7,Math.max(.85,zoom))
    const moved=!root.visible||scale!==focus||last.distanceToSquared(p)>4
    const next=view.sync(camera,null,'',moved)
    if(!moved&&revision===next)return
    revision=next
    focus=scale
    last.copy(p)
    let active=false,changed=false
    for(const {rows,layers} of models.values()){
      let dirty=false
      for(const row of rows){
        const {x,y,z,radius,level}=row,r=Math.hypot(x-p.x,z-p.z,y+4-p.y),d=r-radius
        row.level=d>range||!view.inView(x,z,r,radius)?0:
          d<(low?15:24)*scale+(level===3?4:0)?3:d<(low?44:66)*scale+(level>=2?7:0)?2:1
        if(row.level!==level)dirty=true
        if(row.level)active=true
      }
      if(!dirty)continue
      changed=true
      for(const {ids,parts,tier} of layers){
        ids.length=0
        for(const mesh of parts)mesh.count=0
        for(const {id,level,matrix} of rows){
          if(tier==='shell'?level!==1:level<(tier==='detail'?3:2))continue
          ids.push(id)
          for(const mesh of parts)append(mesh,matrix)
        }
        for(const mesh of parts){
          mesh.visible=mesh.count>0
          if(mesh.visible)publish(mesh)
        }
      }
    }
    if(changed)packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
