import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {plumFarmLots,plumFarmPlanting,plumFarmWalls} from './plumFarmPlan.js'
import {plumFarmKit,plumRail} from './plumFarmKits.js'
import {plumTreeKits} from './plumFarmTrees.js'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {skylineRange} from './skyline.js'
import {wardView} from './wardView.js'

function seasonOf(year,last){
  if(!year)return 'autumn'
  const {key,weights:{x,y,z}}=year
  const weight=key==='spring'?x:key==='summer'?y:key==='winter'?z:1-x-y-z
  return weight>=.5?key:last
}

export function plumFarm(scene,art,plants,low,solid,multiDraw=false){
  const root=new Group(),bounds=new Box3(),lamps=[],models=new Map(),batches=[]
  root.name='戴楼门外·西南李园'
  root.userData={id:'plum',lamps,lots:plumFarmLots.map(l=>l.id)}
  root.visible=false
  scene.add(root)
  function add(key,id,x,z,yaw,width=1,height=1,depth=1,tint){
    if(!models.has(key))models.set(key,{key,items:[],levels:[]})
    const model=models.get(key),y=datum(x,z)
    const matrix=new Matrix4().makeRotationY(yaw)
    matrix.scale({x:width,y:height,z:depth}).setPosition(x,y,z)
    model.items.push({id,x,y,z,matrix,tint,tier:4})
    bounds.expandByPoint(new Vector3(x,y,z))
    return model
  }
  for(const lot of plumFarmLots){
    const {id,use,x,z}=lot,[c,s]=facing(lot),y=datum(x,z)
    const model=add(use,id,x,z,yawOf(lot))
    const kit=model.kit??=plumFarmKit(art,lot)
    for(const group of [kit.body,kit.detail])for(const [a,h,b,r] of group.userData.lamps??[])
      lamps.push([x+c*a+s*b,y+h,z-s*a+c*b,r])
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      solid.push({owner:id,x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
        roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const l of plumFarmWalls){
    const [x,z,u,v]=l,len=Math.hypot(u-x,v-z),n=Math.ceil(len/2.4)
    for(let i=0;i<n;i++){
      const f=(i+.5)/n
      const model=add('rail',l.id,x+f*(u-x),z+f*(v-z),x===u?Math.PI/2:0,len/n)
      model.kit??=plumRail(art)
    }
    solid.push({owner:l.id,x:(x+u)/2,z:(z+v)/2,w:Math.abs(x-u)/2+.08,d:Math.abs(z-v)/2+.08,min:0,h:1.2})
  }

  function layer(model,tier,build){
    const parts=[],ids=[],rigid=[]
    function part(geometry,material,label,cast,local){
      const mesh=new InstancedMesh(geometry,material,model.items.length)
      mesh.name='李园/'+model.key+'/'+tier+'/'+label
      mesh.userData.plumIds=ids
      mesh.visible=false
      mesh.count=0
      mesh.castShadow=cast
      mesh.receiveShadow=true
      if(model.tree||tier==='detail')mesh.layers.set(1)
      if(material.userData.depthMaterial)mesh.customDepthMaterial=material.userData.depthMaterial
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      if(!geometry.attributes.windBind&&!geometry.attributes.drop){
        streamedRigid.add(mesh)
        if(local)rigid.push([mesh,local])
      }
      parts.push(mesh)
      root.add(mesh)
      return mesh
    }
    build(part)
    linkWardParts(rigid)
    const batch={ids,parts,tier,tree:model.tree}
    batches.push(batch)
    return batch
  }
  for(const model of models.values()){
    for(const tier of ['body','detail','shell']){
      model[tier]=layer(model,tier,part=>model.kit[tier].traverse(o=>{
        if(o.isMesh)part(o.geometry,o.material,o.name,tier==='body'&&o.castShadow,o.matrix)
      }))
    }
    delete model.kit
  }
  // Only pack building layers. The atlas depth pass and the seasonal
  // switches have to stay independent of the rigid multi-draw lists.
  const packed=multiDraw?packWards(root,root.children.slice()):null
  const [stem,crown]=plants.tree('scholar',1,3).children
  const materials={wood:stem.material,leaves:crown.material}
  for(const t of plumFarmPlanting()){
    const {age,id,x,z,yaw,width,height,tone,contact}=t
    add(age,id,x,z,yaw,width,height,width,new Color(tone,.84+.16*tone,1.16-.19*tone)).tree=true
    solid.push(contact)
  }
  for(const model of models.values())if(model.tree){
    model.levels=plumTreeKits(model.key).map((kit,tier)=>layer(model,tier,part=>{
      for(const [label,g] of Object.entries(kit)){
        const mesh=part(g,materials[label]??art.leaf,label,tier<2&&label!=='autumn')
        mesh.userData.cropPart=label
      }
    }))
  }
  function emit(batch,item){
    batch.ids.push(item.id)
    for(const mesh of batch.parts){
      mesh.setMatrixAt(mesh.count,item.matrix)
      if(item.tint)mesh.setColorAt(mesh.count,item.tint)
      mesh.count++
    }
  }
  function show(mesh){
    const part=mesh.userData.cropPart
    mesh.visible=mesh.count>0&&(!part||part==='wood'||part===season||
      part==='leaves'&&(season==='summer'||season==='autumn'))
  }
  const view=wardView(),anchor=new Vector3(),point=new Vector3(),limits=low?[14,39,109]:[22,64,164]
  let previous,revision,season='autumn'
  function cull(p,zoom=1,year,camera){
    point.set(p.x,p.y??0,p.z)
    const range=skylineRange(low,point.y)
    if(bounds.distanceToPoint(point)>range+16){root.visible=false;return}
    const focus=Math.max(.85,Math.min(zoom,1.65)),next=seasonOf(year,season)
    const moved=!root.visible||focus!==previous||anchor.distanceToSquared(point)>=4
    const frame=view.sync(camera,null,'',moved)
    if(!moved&&frame===revision){
      if(next!==season){
        season=next
        for(const b of batches)if(b.tree)for(const mesh of b.parts)show(mesh)
      }
      return
    }
    revision=frame
    previous=focus
    season=next
    anchor.copy(point)
    let active=false
    for(const b of batches){
      b.ids.length=0
      for(const mesh of b.parts)mesh.count=0
    }
    for(const m of models.values())for(const item of m.items){
      const r=m.tree?4:m.key==='rail'?2:12
      const d=Math.hypot(item.x-p.x,item.z-p.z,item.y+2.5-point.y)
      if(d>range+r||!view.inView(item.x,item.z,d,r))continue
      active=true
      if(m.tree){
        let tier=0
        while(tier<3&&d>limits[tier]*focus+(item.tier<=tier?2:0))tier++
        item.tier=tier
        emit(m.levels[tier],item)
      }else{
        item.tier=d-r<(low?15:24)*focus+(item.tier===0?3:0)?0:
          d-r<(low?47:71)*focus+(item.tier<=1?5:0)?1:2
        emit(item.tier===2?m.shell:m.body,item)
        if(item.tier===0)emit(m.detail,item)
      }
    }
    for(const b of batches)for(const mesh of b.parts){
      if(mesh.count)publishWard(mesh)
      show(mesh)
    }
    packed?.flush()
    root.visible=active
  }
  return Object.assign(cull,{root,batches,packed})
}
