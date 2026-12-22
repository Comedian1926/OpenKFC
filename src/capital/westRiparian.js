import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Object3D,Vector3} from 'three'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {marshModel} from './marshKits.js'
import {westPlanting} from './westRiparianPlan.js'
import {westKits} from './westRiparianKits.js'

// Early shoots, full leaf, mature seed heads and standing winter stalks.
// Canopy colour continues to interpolate on the scene's own wind material.
const seasons={
  spring:[.67,1.04,1.27,.87],summer:[1,.88,1.13,.94],
  autumn:[.94,1.19,.96,.81],winter:[.79,1.28,.89,.72]
}
function phase(year){
  const {x=0,y=0,z=0}=year?.weights??{}
  return z>=.5?'winter':x>=.5?'spring':y>=.5?'summer':'autumn'
}

function batch(root,model,tier,parts,materials,mirror=false){
  const ids=[],meshes=[],local=new Matrix4()
  for(const [part,geometry] of Object.entries(parts)){
    const count=part==='vine'?(tier?64:24):tier===3?32:12
    const mesh=new InstancedMesh(geometry,materials[part],count)
    mesh.name=(mirror?'水影·':'西堤·')+model+'/'+tier+'/'+part
    mesh.layers.set(mirror?2:1)
    mesh.userData.plantIds=ids
    mesh.userData.deciduous=part==='leaves'
    mesh.receiveShadow=!mirror
    mesh.castShadow=!mirror&&part!=='stone'&&tier<(part==='vine'||part==='reed'?1:2)
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.count=0
    mesh.visible=false
    streamedRigid.add(mesh)
    meshes.push(mesh)
    root.add(mesh)
  }
  linkWardParts(meshes.map(mesh=>[mesh,local]))
  return {ids,meshes,put(p){
    ids.push(p.id)
    for(const mesh of meshes){
      reserveInstances(mesh)
      mesh.setMatrixAt(mesh.count,p.matrix)
      if(p.tint)mesh.setColorAt(mesh.count,p.tint)
      mesh.count++
    }
  }}
}

// All addresses are surveyed offline. The runtime needs no pageCache,
// collision scan or extra clock. Add the trunks before createTravel.
export function westRiparian(scene,art,plants,low,solid){
  const root=new Group(),pose=new Object3D(),bounds=new Box3(),cells=new Map()
  root.name='西堤·柳汀蒲埠'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('willow',1,3).children
  const materials={wood:stem.material,leaves:crown.material,vine:art.vine,stone:art.stone,reed:art.reed}
  const kits={},mirrors={},batches=[],contacts=[]
  for(const [name,levels] of Object.entries(westKits(art))){
    kits[name]=levels.map((parts,i)=>batch(root,name,i,parts,materials))
    batches.push(...kits[name])
    if(levels.length===4||name==='fender'){
      const tier=levels.length===4?2:1
      mirrors[name]=batch(root,name,tier,levels[tier],materials,true)
      batches.push(mirrors[name])
    }
  }
  for(const p of westPlanting()){
    const key=Math.floor(p.x/64)*16+Math.floor(p.z/32)
    if(!cells.has(key))cells.set(key,{box:new Box3(),trees:[],edge:[]})
    const cell=cells.get(key)
    pose.position.set(p.x,p.y,p.z)
    bounds.expandByPoint(pose.position)
    cell.box.expandByPoint(pose.position)
    if(p.contact){
      contacts.push(p.contact)
      solid.push(p.contact)
      p.tint=new Color(p.tone,.84+.16*p.tone,1.21-.21*p.tone)
      cell.trees.push(p)
    }else{
      if(p.kind==='bar'||p.kind==='fender')p.model=p.kind
      else p.tint=new Color()
      cell.edge.push(p)
    }
  }

  const limits=low?[15,42,112]:[24,68,186],view=wardView(),anchor=new Vector3()
  let lastZoom,lastView,season
  function show(p,tier,reflect,growth=1){
    if(!p.matrix){
      pose.position.set(p.x,p.y,p.z)
      pose.rotation.y=p.yaw
      pose.scale.set(p.width,p.height*growth,p.depth)
      pose.updateMatrix()
      p.matrix=pose.matrix.clone()
    }
    p.tier=tier
    kits[p.model][tier].put(p)
    if(reflect)mirrors[p.model].put(p)
  }
  function cull(eye,zoom=1,year,camera){
    const range=skylineRange(low,eye.y)
    if(bounds.distanceToPoint(eye)>range+12){
      root.visible=false
      return
    }
    const focus=Math.min(1.5,zoom),next=phase(year)
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(eye)>=2.25
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView&&next===season)return
    lastView=revision
    lastZoom=focus
    season=next
    anchor.copy(eye)
    const [growth,r,g,b]=seasons[season]
    for(const {ids,meshes} of batches){
      ids.length=0
      for(const mesh of meshes)mesh.count=0
    }
    const fringe=focus*(low?67:111)
    for(const cell of cells.values()){
      const gap=cell.box.distanceToPoint(eye)
      if(gap>range+10)continue
      for(const p of cell.trees){
        const d=Math.hypot(p.x-eye.x,p.z-eye.z,eye.y-p.y-4)
        if(d>range||!view.inView(p.x,p.z,d,12))continue
        const distance=d/(focus*(.68+.32*p.height))
        let tier=0
        while(tier<3&&distance>limits[tier]+(p.tier<=tier?1.8:0))tier++
        show(p,tier,d<(low?82:135))
      }
      if(gap>fringe)continue
      for(const p of cell.edge){
        const d=Math.hypot(p.x-eye.x,p.z-eye.z,p.y-eye.y)
        const small=p.kind==='smartweed'||p.kind==='plantain'
        const fender=p.kind==='fender',bar=p.kind==='bar'
        if(d>fringe*(small?.56:fender?.69:1)||!view.inView(p.x,p.z,d,bar?12:3,true))continue
        const scale=p.tint&&p.kind!=='osier'?growth:1
        if(p.tint&&p.season!==season){
          p.season=season
          p.model=marshModel(p,season)
          p.tint.setRGB(p.tone*r,(.28+.72*p.tone)*g,b)
          // Yaw leaves the up column vertical. Keep the root and the
          // other two columns fixed across a stationary season change.
          if(p.matrix)p.matrix.elements[5]=p.height*scale
        }
        if(!p.model)continue
        const tier=bar||d<focus*((low?12:19)+(p.tier===0?1.5:0))?0:1
        show(p,tier,fender&&d<(low?28:44),scale)
      }
    }
    root.visible=false
    for(const {meshes} of batches)for(const mesh of meshes){
      mesh.visible=mesh.count>0&&!(season==='winter'&&mesh.userData.deciduous)
      if(mesh.visible){
        publishWard(mesh)
        root.visible=true
      }
    }
  }
  return {root,cull,contacts}
}
