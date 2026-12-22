import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Object3D,Vector3} from 'three'
import {canalPlanting} from './canalGrovePlan.js'
import {canalKits} from './canalGroveKits.js'
import {marshModel} from './marshKits.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export {canalGroveWalks} from './canalGrovePlan.js'

function batch(root,model,materials,name,tier,mirror=false){
  const ids=[],parts=[],identity=new Matrix4()
  for(const [part,geometry] of Object.entries(model)){
    const count=part==='vine'||part==='stone'?(tier?128:48):[8,16,24,48][tier]
    const mesh=new InstancedMesh(geometry,materials[part],count)
    mesh.name=(mirror?'水影·':'两渠·')+name+'/'+tier+'/'+part
    mesh.userData.plantIds=ids
    mesh.userData.deciduous=part==='leaves'
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(mirror?2:1)
    mesh.castShadow=!mirror&&tier<(part==='vine'?1:2)&&part!=='stone'
    mesh.receiveShadow=!mirror
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    root.add(mesh)
    parts.push(mesh)
  }
  linkWardParts(parts.map(mesh=>[mesh,identity]))
  return {ids,parts,put(p){
    ids.push(p.id)
    for(const mesh of parts){
      reserveInstances(mesh)
      mesh.setMatrixAt(mesh.count,p.matrix)
      mesh.setColorAt(mesh.count++,p.tint)
    }
  }}
}

const colour={
  spring:[1.04,1.24,.9],summer:[.84,1.12,.89],
  autumn:[1.16,.96,.82],winter:[1.22,.85,.63]
}
function phase(year){
  const {x=0,y=0,z=0}=year?.weights??{}
  return z>=.5?'winter':y>=.5?'summer':x>=.5?'spring':'autumn'
}

// Assemble before finishCityStreams and createTravel. The shore survey is
// static, so constructing the city never materialises the outlying pages.
export function canalGrove(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),transform=new Object3D()
  root.name='金水五丈·柳岸'
  root.visible=false
  scene.add(root)
  const [wood,leaves]=plants.tree('willow',1,3).children
  const materials={wood:wood.material,leaves:leaves.material,vine:art.vine,stone:art.stone}
  const cells=new Map(),batches=[],kits={},reflection={},contacts=[]
  for(const [name,levels] of Object.entries(canalKits(art))){
    kits[name]=levels.map((model,tier)=>batch(root,model,materials,name,tier))
    batches.push(...kits[name])
    if(levels.length===4){
      reflection[name]=batch(root,levels[2],materials,name,2,true)
      batches.push(reflection[name])
    }
  }
  for(const p of canalPlanting()){
    const {x,y,z,contact,tone}=p
    transform.position.set(x,y,z)
    p.tint=new Color(tone,.84+.16*tone,1.21-.21*tone)
    bounds.expandByPoint(transform.position)
    const key=Math.floor(x/64)*1024+Math.floor(z/64)
    if(!cells.has(key))cells.set(key,{box:new Box3(),trees:[],edge:[]})
    const cell=cells.get(key)
    cell.box.expandByPoint(transform.position)
    if(contact){
      p.model='willow'+p.variant
      cell.trees.push(p)
      solid.push(contact)
      contacts.push(contact)
    }else cell.edge.push(p)
  }

  const view=wardView(),anchor=new Vector3(),limits=low?[15,42,112]:[24,68,186]
  let lastView,focus,seasonKey,lastCamera
  function prepare(p){
    // Only allocate a transform when the cell first enters the view.
    if(p.matrix)return
    transform.position.set(p.x,p.y,p.z)
    transform.rotation.y=p.yaw
    transform.scale.set(p.width,p.height,p.depth)
    transform.updateMatrix()
    p.matrix=transform.matrix.clone()
  }

  function updateSeason(year){
    const next=phase(year)
    if(next===seasonKey)return
    seasonKey=next
    const [r,g,b]=colour[next]
    for(const cell of cells.values()){
      for(const p of cell.trees)p.tint.setRGB(p.tone*(.7+.3*r),(.84+.16*p.tone)*(.7+.3*g),1.21-.21*p.tone)
      for(const p of cell.edge){
        if(p.kind==='shelf'){p.model='shelf';continue}
        p.model=marshModel(p,next)
        p.tint.setRGB(p.tone*r,(.32+.68*p.tone)*g,b)
      }
    }
    // Refresh even during a stationary fade, including the mirror pass.
    focus=undefined
  }

  function cull(eye,zoom=1,year,camera){
    const range=skylineRange(low,eye.y)
    if(bounds.distanceToPoint(eye)>range+10){
      root.visible=false
      return
    }
    if(year||!seasonKey)updateSeason(year)
    lastCamera=camera
    const next=Math.min(1.5,zoom)
    const moved=!root.visible||next!==focus||anchor.distanceToSquared(eye)>=2.25
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    focus=next
    lastView=revision
    anchor.copy(eye)
    for(const {ids,parts} of batches){
      ids.length=0
      for(const mesh of parts)mesh.count=0
    }
    const fringe=(low?69:119)*focus
    for(const cell of cells.values()){
      const gap=cell.box.distanceToPoint(eye)
      if(gap>range)continue
      for(const p of cell.trees){
        const dist=Math.hypot(p.x-eye.x,p.z-eye.z,eye.y-3)
        if(dist>range||!view.inView(p.x,p.z,dist,10))continue
        const d=dist/(focus*(.62+.38*p.height))
        let tier=0
        while(tier<3&&d>limits[tier]+(p.tier<=tier?1.8:0))tier++
        p.tier=tier
        prepare(p)
        kits[p.model][tier].put(p)
        if(dist<(low?84:145))reflection[p.model].put(p)
      }
      if(gap>fringe)continue
      for(const p of cell.edge){
        if(!p.model)continue
        const d=Math.hypot(p.x-eye.x,p.y-eye.y,p.z-eye.z)
        if(d>fringe*(p.kind==='smartweed'?.56:1)||!view.inView(p.x,p.z,d,5,true))continue
        p.tier=p.kind==='shelf'||d<focus*((low?12:19)+(p.tier===0?1.5:0))?0:1
        prepare(p)
        kits[p.model][p.tier].put(p)
      }
    }
    root.visible=false
    for(const {parts} of batches)for(const mesh of parts){
      mesh.visible=mesh.count>0&&!(seasonKey==='winter'&&mesh.userData.deciduous)
      if(mesh.visible){
        publishWard(mesh)
        root.visible=true
      }
    }
  }
  function season(year){
    if(root.visible)cull(anchor,focus,year,lastCamera)
    else updateSeason(year)
  }
  return {root,cull,season,contacts}
}
