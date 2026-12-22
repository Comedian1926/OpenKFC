import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Object3D,Vector3} from 'three'
import {mulberryPlanting} from './mulberryPlan.js'
import {mulberryKits} from './mulberryKits.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {skylineRange} from './skyline.js'
import {wardView} from './wardView.js'

export {mulberryWalk} from './mulberryPlan.js'

function batch(root,model,materials,form,tier){
  const ids=[],parts=[],identity=new Matrix4()
  for(const [part,geometry] of Object.entries(model)){
    const mesh=new InstancedMesh(geometry,materials[part],[32,96,192,384][tier])
    mesh.name='西郊桑林·'+form+'/'+tier+'/'+part
    mesh.userData.plantIds=ids
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    mesh.castShadow=tier<2&&part!=='grass'
    mesh.receiveShadow=true
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    root.add(mesh)
    parts.push({mesh,part})
  }
  linkWardParts(parts.map(({mesh})=>[mesh,identity]))
  return {ids,parts}
}

// Call before city stream finalisation and createTravel. Collision keeps
// world addresses even while the render batches compact or leave range.
export function mulberryGroves(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),transform=new Object3D()
  root.name='西郊·桑垄与老林'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('scholar',1,3).children
  const grass=plants.tree('understory',1).children[0].material
  const materials={wood:stem.material,leaves:crown.material,summer:art.leaf,grass,blades:grass}
  const limits=low?[14,39,115]:[22,63,186]
  const batches=[],cells=new Map(),contacts=[]
  const models=new Map()
  for(const p of mulberryPlanting()){
    const {form,x,y,z,width,height,yaw,tone,contact}=p
    if(!models.has(form)){
      const levels=mulberryKits(form).map((m,tier)=>batch(root,m,materials,form,tier))
      models.set(form,levels)
      batches.push(...levels)
    }
    p.levels=models.get(form)
    transform.position.set(x,y,z)
    transform.rotation.y=yaw
    transform.scale.set(width,height,width)
    transform.updateMatrix()
    p.matrix=transform.matrix.clone()
    p.tint=new Color(tone,.79+.21*tone,1.26-.26*tone)
    bounds.expandByPoint(transform.position)
    const key=Math.floor(x/96)*1024+Math.floor(z/96)
    if(!cells.has(key))cells.set(key,{box:new Box3(),trees:[],edge:[]})
    const cell=cells.get(key)
    cell.box.expandByPoint(transform.position)
    if(contact){
      cell.trees.push(p)
      contacts.push(contact)
      solid.push(contact)
    }else cell.edge.push(p)
  }

  const anchor=new Vector3(),view=wardView()
  let lastZoom,lastView,summer=false,winter=false
  function season(year){
    // The shared foliage shader blends spring, summer and autumn pigment
    // continuously. Keep wood and dry grass in the leafless season.
    summer=(year?.weights.y??0)>=.5
    winter=(year?.weights.z??0)>=.5
    for(const {parts} of batches)for(const {mesh,part} of parts)
      mesh.visible=mesh.count>0&&(part==='summer'?summer:!winter||part==='wood'||part==='grass')
  }

  function emit(group,eye,range,focus){
    for(const p of group){
      const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z-eye.z
      const d2=dx*dx+dy*dy+dz*dz
      if(d2>range*range)continue
      const distance=Math.sqrt(d2)
      if(!view.inView(p.x,p.z,distance,8))continue
      const d=distance/(focus*(.79+.21*p.height)*(p.contact?1:.56))
      let tier=0
      while(tier<3&&d>limits[tier]+(p.tier<=tier?1.6:0))tier++
      p.tier=tier
      const bucket=p.levels[tier]
      if(!bucket)continue
      bucket.ids.push(p.id)
      for(const {mesh} of bucket.parts){
        reserveInstances(mesh)
        mesh.setMatrixAt(mesh.count,p.matrix)
        mesh.setColorAt(mesh.count++,p.tint)
      }
    }
  }

  function cull(eye,zoom=1,year,camera){
    const range=skylineRange(low,eye.y)
    if(bounds.distanceToPoint(eye)>range+12){
      root.visible=false
      return
    }
    const focus=Math.min(1.5,zoom)
    const moved=!root.visible||lastZoom!==focus||anchor.distanceToSquared(eye)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView){
      if(summer!==((year?.weights.y??0)>=.5)||winter!==((year?.weights.z??0)>=.5))season(year)
      return
    }
    lastZoom=focus
    lastView=revision
    anchor.copy(eye)
    root.visible=true
    for(const {ids,parts} of batches){
      ids.length=0
      for(const {mesh} of parts)mesh.count=0
    }
    const fringe=(low?68:110)*focus
    for(const cell of cells.values()){
      const d=cell.box.distanceToPoint(eye)
      if(d<=range)emit(cell.trees,eye,range,focus)
      if(d<=fringe)emit(cell.edge,eye,fringe,focus)
    }
    for(const {parts} of batches)for(const {mesh} of parts)if(mesh.count)publishWard(mesh)
    season(year)
  }
  return {root,contacts,cull,season}
}
