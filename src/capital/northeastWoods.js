import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Object3D,Vector3} from 'three'
import {northeastPlanting} from './northeastWoodsPlan.js'
import {woodsKits} from './northeastWoodsKits.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {skylineRange} from './skyline.js'
import {wardView} from './wardView.js'

export {northeastWoodsWalks} from './northeastWoodsPlan.js'

function batch(root,model,materials,key,tier){
  const parts=[],identity=new Matrix4()
  for(const [part,geometry] of Object.entries(model)){
    const mesh=new InstancedMesh(geometry,materials[part]??materials.blades,[8,24,64,128][tier])
    mesh.name='东北林野·'+key+'/'+tier+'/'+part
    mesh.userData.plantIds=[]
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    mesh.castShadow=tier<2&&part in materials
    mesh.receiveShadow=true
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    root.add(mesh)
    parts.push({mesh,part})
  }
  if(model.wood)linkWardParts(parts.map(({mesh})=>[mesh,identity]))
  return parts
}

function phase(year,last){
  if(!year)return 'autumn'
  const {x,y,z}=year.weights
  const weight=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return weight>=.5?year.key:last
}

export function northeastWoods(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),transform=new Object3D()
  root.name='东北林野·护田老槐与风草坡'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('scholar',1,3).children
  const materials={wood:stem.material,leaves:crown.material,
    blades:plants.tree('understory',1).children[0].material}
  const models=new Map(),cells=new Map(),contacts=[]
  for(const t of northeastPlanting()){
    const {x,y,z,kind,variant,height,width,yaw,tone,contact}=t,key=kind+variant
    if(!models.has(key)){
      const levels=woodsKits(plants,kind,variant)
      models.set(key,levels.map((model,tier)=>batch(root,model,materials,key,tier)))
    }
    t.levels=models.get(key)
    t.detail=kind==='young'?.68:kind==='grass'?1:Math.min(1.12,.43+.57*height)
    transform.position.set(x,y,z)
    transform.rotation.y=yaw
    transform.scale.set(width,height,width)
    transform.updateMatrix()
    t.matrix=transform.matrix.clone()
    t.tint=new Color(tone,.74+.26*tone,1.24-.24*tone)
    const address=Math.floor(x/96)*1024+Math.floor(z/96)
    if(!cells.has(address))cells.set(address,{box:new Box3(),trees:[],saplings:[],tufts:[]})
    const cell=cells.get(address)
    const group=!contact?cell.tufts:t.stand==='young'?cell.saplings:cell.trees
    group.push(t)
    cell.box.expandByPoint(transform.position)
    bounds.expandByPoint(transform.position)
    if(contact){
      contacts.push(contact)
      solid.push(contact)
    }
  }

  const view=wardView(),anchor=new Vector3(),limits=low?[6,16,43]:[9,24,68]
  let lastZoom,lastView,season='autumn'
  function pack(group,p,focus,range,grass=false){
    for(const t of group){
      const d=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z)
      if(d>range||!view.inView(t.x,t.z,d,grass?4:15,grass))continue
      const scaled=d/(focus*t.detail)
      let tier=0
      while(tier<t.levels.length-1&&scaled>limits[tier]+(t.tier<=tier?1.25:0))tier++
      // Ward skyline trees keep only the bole behind their summer
      // sprays. Extend their scaffold when the leaves have dropped.
      if(season==='winter'&&tier===3&&t.stand!=='young'&&t.kind!=='poplar'&&scaled<(low?97:143))tier=2
      t.tier=tier
      for(const {mesh,part} of t.levels[tier]){
        if(grass?part!==season:season==='winter'&&part!=='wood')continue
        reserveInstances(mesh)
        mesh.userData.plantIds.push(t.id)
        mesh.setMatrixAt(mesh.count,t.matrix)
        mesh.setColorAt(mesh.count++,t.tint)
      }
    }
  }
  function cull(p,zoom=1,year,camera){
    const range=skylineRange(low,p.y)
    if(bounds.distanceToPoint(p)>range+16){
      root.visible=false
      return
    }
    const focus=Math.min(1.5,zoom),next=phase(year,season)
    const moved=!root.visible||lastZoom!==focus||anchor.distanceToSquared(p)>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView&&next===season)return
    season=next
    lastView=revision
    lastZoom=focus
    anchor.copy(p)
    root.visible=true
    for(const mesh of root.children){
      mesh.userData.plantIds.length=0
      mesh.count=0
    }
    // Short plants have their own horizon. Never scan thousands of grass
    // roots just because their overstorey is visible from the ramparts.
    const grassRange=(low?37:58)*focus,youngRange=(low?163:238)*focus
    for(const {box,trees,saplings,tufts} of cells.values()){
      const distance=box.distanceToPoint(p)
      if(distance>range)continue
      pack(trees,p,focus,range)
      if(distance<=youngRange)pack(saplings,p,focus,youngRange)
      if(distance<=grassRange)pack(tufts,p,focus,grassRange,true)
    }
    for(const mesh of root.children){
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
  }
  return {root,contacts,cull}
}
