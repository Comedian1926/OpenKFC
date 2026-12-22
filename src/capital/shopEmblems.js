import {Group,Matrix4,InstancedMesh,Vector3,DynamicDrawUsage} from 'three'
import {compactStatic} from './staticStreams.js'
import {fixedLayout,setDistanceVisible} from './fixedLayout.js'
import {publishWard,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {shopEmblemsPlan} from './shopEmblemsPlan.js'
import {emblemKit} from './shopEmblemsKits.js'

// Compose in column space. All transforms are right-handed, including
// the two opposite bracket hands. Keep the legible face of the print
// block oblique so it reads both along the street and across the lane.
function assemble(row,add){
  const {form,trade:[main,small],scale,hand,rise,variant}=row
  const root=new Matrix4().makeRotationY(row.yaw).setPosition(row.x,row.y,row.z)
  function hang(key,x,z,k,angle){
    const size=k*scale
    const local=new Matrix4().makeRotationY(angle*hand)
    local.scale(new Vector3(size,size,size)).setPosition(x*hand,0,z)
    add(key,local.premultiply(root))
  }
  add([form,form==='end'?1:hand,rise].join('/'),root)
  if(form==='end'){
    hang(main,0,1.043,.82,main==='lute'?Math.PI/2:1.34)
    hang(small,0,.693,.55,main==='lute'?Math.PI/2:1.18)
    return
  }
  hang(main,0,.976,1,.58+variant*.155)
  hang(small,form==='pair'?.383:.354,.696,.63,-.16)
  if(form==='triple')hang(variant%2?small:'ribbon',.638,.696,.52,.06)
  else if(variant<2&&main!=='wine')hang('ribbon',0,.608,.59,1.36)
}

// Call after the source wards have registered solid and before streetCloth
// traverses the scene. No new contacts, light anchors or per-frame callbacks.
export function shopEmblems(scene,art,low,solid){
  const plan=shopEmblemsPlan(solid),root=new Group(),batches=new Map()
  root.name='街铺·百业物幌'
  root.visible=false
  scene.add(root)
  for(const row of plan.rows){
    row.shown=false
    row.parts=[]
    assemble(row,(key,matrix)=>{
      if(!batches.has(key))batches.set(key,{key,count:0})
      const batch=batches.get(key)
      batch.count++
      row.parts.push({batch,matrix})
    })
  }
  const cost={geometries:0,triangles:0,vertices:0,instances:0,placedTriangles:0,bytes:0}
  for(const batch of batches.values()){
    const {key,count}=batch
    batch.meshes=emblemKit(art,key).map(({geometry,material})=>{
      compactStatic(geometry)
      const mesh=new InstancedMesh(geometry,material,count)
      mesh.name='物幌·'+key
      mesh.layers.set(1)
      mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      if(!geometry.attributes.windBind)streamedRigid.add(mesh)
      mesh.visible=false
      mesh.count=0
      root.add(mesh)
      const triangles=geometry.index.count/3
      cost.geometries++
      cost.vertices+=geometry.attributes.position.count
      cost.triangles+=triangles
      cost.instances+=count
      cost.placedTriangles+=count*triangles
      for(const a of [...Object.values(geometry.attributes),geometry.index,mesh.instanceMatrix])
        cost.bytes+=a.array.byteLength
      return mesh
    })
  }
  fixedLayout(root,true,true)
  const view=wardView(),anchor=new Vector3(Infinity,0,0),stats={draws:0,triangles:0,shops:0}
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const focus=Math.max(.85,Math.min(1.6,zoom))
    const moved=anchor.distanceToSquared(p)>=1||focus!==lastZoom
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    anchor.copy(p)
    lastZoom=focus
    lastView=revision
    const range=(low?25:42)*focus
    let changed=false
    for(const row of plan.rows){
      const d2=(row.x-p.x)**2+(row.z-p.z)**2+(row.y-p.y)**2
      const shown=d2<(range+(row.shown?3:0))**2&&view.inView(row.x,row.z,Math.sqrt(d2),1.5)
      if(shown!==row.shown){row.shown=shown;changed=true}
    }
    if(!changed)return
    stats.shops=stats.draws=stats.triangles=0
    for(const mesh of root.children)mesh.count=0
    for(const row of plan.rows)if(row.shown){
      stats.shops++
      for(const {batch,matrix} of row.parts)for(const mesh of batch.meshes)
        mesh.setMatrixAt(mesh.count++,matrix)
    }
    for(const mesh of root.children){
      setDistanceVisible(mesh,mesh.count>0)
      if(!mesh.count)continue
      if(publishWard(mesh)&&mesh.geometry.attributes.windBind)mesh.boundingSphere.radius+=.18
      stats.draws++
      stats.triangles+=mesh.count*mesh.geometry.index.count/3
    }
    root.visible=stats.shops>0
  }
  return {root,cull,cost,stats,...plan}
}
