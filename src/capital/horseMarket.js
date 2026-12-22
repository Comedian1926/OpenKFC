import {Group,Matrix4,InstancedMesh,DynamicDrawUsage} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {postCourtsKit} from './postCourtsKits.js'
import {gateFairKit} from './gateFairKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {horseMarketKit} from './horseMarketKits.js'
import {horseMarketLots,horseMarketWalls,horseMarketFixtures} from './horseMarketPlan.js'
import {wardKitLists} from './wardPacking.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './horseMarketPlan.js'

function layer(root,source,tier,count){
  const rigid=[],parts=[]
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
  return {tier,parts,ids:[]}
}

export function horseMarket(scene,art,low,solid,multiDraw=false){
  const root=new Group(),models=new Map(),contacts=[],lamps=[],batches=[],view=wardView()
  root.name='东门街·井台马市与行客院'
  root.userData={id:'horse-market',lots:horseMarketLots.map(l=>l.id),lamps}
  root.visible=false
  scene.add(root)
  function place(l,build,scale=1){
    const {x,z,id,use,w,d,over}=l,[c,s]=facing(l),y=datum(x,z)
    const key=l.prototypeId??use
    if(!models.has(key))models.set(key,{kit:build(art,l),items:[],layers:[]})
    const {kit,items}=models.get(key)
    const matrix=new Matrix4().makeRotationY(yawOf(l)).scale({x:scale,y:1,z:1}).setPosition(x,y,z)
    items.push({id,x,y,z,matrix,radius:Math.hypot(w/2+over,d/2+over)+1,level:0})
    for(const [u,h,v,size] of kit.detail?.userData.lamps??[])lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    for(const [u,v,width,depth,h,min=0,roof] of kit.contacts??[]){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?depth:width)/2,d:(s?width:depth)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const l of horseMarketLots)place(l,l.bays?gateFairKit:postCourtsKit)
  for(const l of horseMarketFixtures)place(l,horseMarketKit)
  for(const line of horseMarketWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/4)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      place({use:'wall',id:line.id,x:x+(a-x)*t,z:z+(b-z)*t,side:x===a?1:0,w:len/n,d:.62,over:0},
        lanternWardWallKit,len/n)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  for(const {kit,items,layers} of models.values()){
    for(const tier of ['body','detail','shell'])if(kit[tier])layers.push(layer(root,kit[tier],tier,items.length))
    batches.push(...layers)
  }
  const {packed,append,publish}=wardKitLists(root,multiDraw)
  function cull(p,zoom=1,camera){
    const y=p.y??0,range=skylineRange(low,y),focus=Math.max(.85,Math.min(zoom,1.65))
    if(Math.abs(p.x-2565)>range+100||Math.abs(p.z+70)>range+55){root.visible=false;return}
    view.sync(camera,undefined,'',true)
    let active=false,changed=false
    for(const {kit,items,layers} of models.values()){
      let dirty=false
      for(const row of items){
        const {x,z,level,radius}=row,distance=Math.hypot(x-p.x,row.y+3-y,z-p.z),d=distance-radius
        row.level=d>range||!view.inView(x,z,distance,radius)?0:
          d<(low?18:30)*focus+(level===3?4:0)?3:d<(low?56:88)*focus+(level>=2?7:0)?2:kit.shell?1:0
        if(row.level)active=true
        if(level!==row.level)dirty=true
      }
      if(!dirty)continue
      changed=true
      for(const {tier,parts,ids} of layers){
        ids.length=0
        for(const part of parts)part.count=0
        for(const {id,matrix,level} of items){
          if(tier==='shell'?level!==1:level<(tier==='body'?2:3))continue
          for(const part of parts)append(part,matrix)
          ids.push(id)
        }
        for(const part of parts){
          part.visible=part.count>0
          if(part.visible)publish(part)
        }
      }
    }
    if(changed)packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
