import {Box3,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {datum} from './relief.js'
import {facing,yawOf} from './bearing.js'
import {postCourtsLots,postCourtsWalls} from './postCourtsPlan.js'
import {postCourtsKit,rankStone} from './postCourtsKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {packWards} from './wardBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export * from './postCourtsPlan.js'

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

export function postCourts(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],lamps=[],models=new Map(),batches=[],bounds=new Box3()
  root.name='封丘门·北城驿马院与营外街'
  root.userData={id:'post-courts',lots:postCourtsLots.map(l=>l.id),lamps}
  root.visible=false
  scene.add(root)
  function place(use,id,x,z,yaw,radius,scale=1){
    if(!models.has(use))models.set(use,{items:[],layers:[]})
    const model=models.get(use),y=datum(x,z)
    const matrix=new Matrix4().makeRotationY(yaw).scale({x:scale,y:1,z:1}).setPosition(x,y,z)
    model.items.push({id,x,y,z,matrix,radius,level:0})
    bounds.expandByPoint(new Vector3(x,y,z))
    return {model,y}
  }
  for(const l of postCourtsLots){
    const {use,id,x,z,w,d,over}=l,[c,s]=facing(l)
    const {model,y}=place(use,id,x,z,yawOf(l),Math.hypot(w/2+over,d/2+over)+2)
    const kit=model.kit??=postCourtsKit(art,l)
    for(const [u,h,v,size] of kit.detail.userData.lamps??[])lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
    for(const [u,v,width,depth,h,min=0,roof] of kit.contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:(s?depth:width)/2,d:(s?width:depth)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const line of postCourtsWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/4)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const {model}=place('wall',line.id,x+(a-x)*t,z+(b-z)*t,x===a?Math.PI/2:0,4,len/n)
      model.kit??=lanternWardWallKit(art)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:x===a?.22:len/2,d:x===a?len/2:.22,h:2.3,min:0})
  }
  const ranks=rankStone(art)
  for(const x of [442,445.5,449,452.5])for(const dz of [-3.6,-1.8,1.8,3.6]){
    const {model}=place('ranks','post-courts/ranks/'+x+'/'+dz,x,-3736.25+dz,0,1)
    model.kit=ranks
  }
  solid.push(...contacts)
  for(const {kit,items,layers} of models.values()){
    for(const tier of ['body','detail','shell']){
      if(kit[tier])layers.push(layer(root,kit[tier],tier,items.length))
    }
    batches.push(...layers)
  }
  const packed=multiDraw?packWards(root,root.children.slice()):null,view=wardView()
  // Only republish prototypes whose visible placements have changed.
  // 0 hidden, 1 silhouette, 2 structure, 3 structure with joinery.
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y),focus=Math.max(.85,Math.min(zoom,1.65))
    if(bounds.distanceToPoint(p)>range+25){root.visible=false;return}
    view.sync(camera)
    let active=false,changed=false
    for(const {items,layers,kit} of models.values()){
      let dirty=false
      for(const row of items){
        const {x,y,z,radius,level}=row,distance=Math.hypot(x-p.x,y+4-p.y,z-p.z),d=distance-radius
        row.level=d>range||!view.inView(x,z,distance,radius)?0:
          d<(low?18:30)*focus+(level===3?4:0)?3:d<(low?56:88)*focus+(level>=2?7:0)?2:1
        if(row.level===1&&!kit.shell)row.level=0
        if(row.level)active=true
        if(level!==row.level)dirty=true
      }
      if(!dirty)continue
      changed=true
      for(const {tier,parts,ids} of layers){
        ids.length=0
        for(const {id,matrix,level} of items){
          if(tier==='shell'?level!==1:level<(tier==='body'?2:3))continue
          for(const part of parts)part.setMatrixAt(ids.length,matrix)
          ids.push(id)
        }
        for(const part of parts){
          part.count=ids.length
          part.visible=part.count>0
          if(part.visible)publishWard(part)
        }
      }
    }
    if(changed)packed?.flush()
    root.visible=active
  }
  return {root,cull,contacts,batches,packed}
}
