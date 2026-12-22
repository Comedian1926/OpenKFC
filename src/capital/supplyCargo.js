import {DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {fixedLayout,setDistanceVisible} from './fixedLayout.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {compactStatic} from './staticStreams.js'
import {wardView} from './wardView.js'
import {datum} from './relief.js'
import {supplyCargoPlan} from './supplyCargoPlan.js'
import {supplyCargoKit} from './supplyCargoKits.js'

export function supplyCargo(scene,art,low,solid){
  const rows=supplyCargoPlan(),contacts=[],root=new Group(),models=new Map()
  root.name='五丈河·交担与转运'
  root.visible=false
  scene.add(root)
  function batch(parts,count,detail){
    const meshes=parts.map(({geometry,material})=>{
      compactStatic(geometry)
      const mesh=new InstancedMesh(geometry,material,count)
      mesh.name='转运·'+material.name
      mesh.count=0
      mesh.visible=false
      mesh.receiveShadow=true
      mesh.castShadow=!detail
      if(detail)mesh.layers.set(1)
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      streamedRigid.add(mesh)
      root.add(mesh)
      return mesh
    })
    linkWardParts(meshes.map(m=>[m,m.matrix]))
    return meshes
  }
  for(const row of rows){
    const {kind,x,y,z,yaw,id}=row
    if(!models.has(kind)){
      const count=rows.filter(r=>r.kind===kind).length
      const {blocks,body,detail}=supplyCargoKit(art,kind)
      models.set(kind,{blocks,body:batch(body,count,false),detail:batch(detail,count,true)})
    }
    row.model=models.get(kind)
    row.matrix=new Matrix4().makeRotationY(yaw).setPosition(x,y,z)
    row.tier=2
    const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    for(const {x:u,z:v,w,d,h,min} of row.model.blocks){
      const a=x+c*u+s*v,b=z-s*u+c*v
      contacts.push({owner:id,x:a,z:b,w:s?d:w,d:s?w:d,h,min,shift:y-datum(a,b)})
    }
  }
  solid.push(...contacts)
  fixedLayout(root,true,true)
  const view=wardView(),anchor=new Vector3(Infinity,0,0)
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const focus=Math.max(.85,Math.min(1.6,zoom))
    const moved=anchor.distanceToSquared(p)>=1||focus!==lastZoom
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    anchor.copy(p)
    lastZoom=focus
    lastView=revision
    const far=(low?36:78)*focus,near=(low?12:22)*focus
    let changed=false
    for(const row of rows){
      const d2=(row.x-p.x)**2+(row.z-p.z)**2+(row.y+1-p.y)**2
      const tier=d2>(far+(row.tier<2?4:0))**2||!view.inView(row.x,row.z,Math.sqrt(d2),2,true)?2:
        d2<(near+(row.tier===0?2:0))**2?0:1
      if(tier!==row.tier){row.tier=tier;changed=true}
    }
    if(!changed)return
    for(const mesh of root.children)mesh.count=0
    for(const {model,matrix,tier} of rows)if(tier<2){
      for(const m of model.body)m.setMatrixAt(m.count++,matrix)
      if(!tier)for(const m of model.detail)m.setMatrixAt(m.count++,matrix)
    }
    root.visible=false
    for(const mesh of root.children){
      setDistanceVisible(mesh,mesh.count>0)
      if(!mesh.count)continue
      publishWard(mesh)
      root.visible=true
    }
  }
  return {root,cull,rows,contacts}
}
