import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {fruitGrovePlanting} from './fruitGrovePlan.js'
import {fruitGroveKits} from './fruitGroveKits.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

export {fruitGrovePaths,fruitGroveClearing,fruitGroveWalks} from './fruitGrovePlan.js'

function phase(year,last){
  if(!year)return last
  const {x,y,z}=year.weights
  const active=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return active>=.5?year.key:last
}

const hues={spring:[.91,1.25,.78],summer:[.73,1.11,.81],autumn:[1.19,.89,.69],winter:[1.23,.72,.52]}
function layer(root,materials,name,model,tier){
  const parts=[],rigid=[],identity=new Matrix4()
  for(const [part,geometry] of Object.entries(model)){
    const herb=part==='herb'||part==='twig'
    const mesh=new InstancedMesh(geometry,materials[part]??materials.produce,herb?64:16)
    mesh.name='五院果园/'+name+'/'+tier+'/'+part
    mesh.userData.plantIds=[]
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.castShadow=herb?!tier&&name==='brush':tier<2&&!(name.startsWith('plum')&&part==='autumn')
    mesh.receiveShadow=true
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    rigid.push([mesh,identity])
    root.add(mesh)
    parts.push({mesh,part})
  }
  linkWardParts(rigid)
  return {name,tier,parts}
}

function active(part,t,season){
  if(part==='wood'||part==='twig')return true
  if(part==='herb')return season!=='winter'||t.model==='grass'
  if(part==='leaves')return season!=='winter'&&(season!=='spring'||t.kind==='persimmon'||t.kind==='poplar')
  // Newly planted whips can bloom but never carry a crop.
  return part===season&&(part==='spring'||t.age>0)
}

// Assemble before the city stream pass. No live page generation in cull,
// and only the permanent stems enter the collision grid.
export function fruitGrove(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),cells=new Map(),kits={},batches=[]
  root.name='东郊·五院果园'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('scholar',1,3).children
  const materials={wood:stem.material,leaves:crown.material,produce:art.leaf,herb:art.vine,twig:art.vine}
  for(const [name,levels] of Object.entries(fruitGroveKits(art))){
    kits[name]=levels.map((m,tier)=>layer(root,materials,name,m,tier))
    batches.push(...kits[name])
  }
  const {trees,cover}=fruitGrovePlanting(),contacts=trees.map(t=>t.contact)
  solid.push(...contacts)
  const point=new Vector3()
  for(const t of [...trees,...cover]){
    const {x,y,z,tone}=t,key=Math.floor(x/48)*1024+Math.floor(z/48)
    if(!cells.has(key))cells.set(key,{box:new Box3(),trees:[],cover:[]})
    const cell=cells.get(key)
    cell.box.expandByPoint(point.set(x,y,z))
    bounds.expandByPoint(point)
    t.tint=new Color(tone,.84+.16*tone,1.19-.21*tone)
    if(t.contact)cell.trees.push(t)
    else cell.cover.push(t)
  }

  const view=wardView(),anchor=new Vector3(),limits=low?[12,32,88]:[18,47,129]
  let focus,revision,season='autumn'
  function emit(t,tier){
    t.tier=tier
    if(!t.matrix)t.matrix=new Matrix4().makeRotationY(t.yaw)
      .scale({x:t.width,y:t.height,z:t.width}).setPosition(t.x,t.y,t.z)
    if(!t.contact){
      const [r,g,b]=hues[season]
      t.tint.setRGB(t.tone*r,(.36+.64*t.tone)*g,b)
    }
    for(const {part,mesh} of kits[t.model][tier].parts){
      if(!active(part,t,season))continue
      reserveInstances(mesh)
      mesh.userData.plantIds.push(t.id)
      mesh.setMatrixAt(mesh.count,t.matrix)
      mesh.setColorAt(mesh.count++,t.tint)
    }
  }
  function cull(p,zoom=1,year,camera){
    point.set(p.x,p.y??0,p.z)
    const range=skylineRange(low,point.y)
    if(bounds.distanceToPoint(point)>range+12){root.visible=false;return}
    const next=phase(year,season),scale=Math.max(.85,Math.min(1.6,zoom))
    const moved=!root.visible||scale!==focus||anchor.distanceToSquared(point)>=2.25
    const rev=view.sync(camera,null,'',moved)
    if(!moved&&rev===revision&&next===season)return
    revision=rev
    focus=scale
    season=next
    anchor.copy(point)
    for(const mesh of root.children){
      mesh.count=0
      mesh.userData.plantIds.length=0
    }
    const fringe=focus*(low?43:69)
    for(const cell of cells.values()){
      const gap=cell.box.distanceToPoint(point)
      if(gap>range+12)continue
      for(const t of cell.trees){
        const dist=Math.hypot(t.x-point.x,t.y+2.5-point.y,t.z-point.z)
        const r=t.kind==='poplar'?12:6
        if(dist>range+r||!view.inView(t.x,t.z,dist,r))continue
        const d=dist/(focus*(.71+.29*t.height))
        let tier=0
        while(tier<3&&d>limits[tier]+(t.tier<=tier?1.7:0))tier++
        emit(t,tier)
      }
      if(gap>fringe)continue
      for(const t of cell.cover){
        const d=Math.hypot(t.x-point.x,t.y-point.y,t.z-point.z)
        if(d>fringe*(t.model==='grass'?.63:1)||!view.inView(t.x,t.z,d,2,true))continue
        emit(t,d<focus*((low?9:15)+(t.tier===0?1.4:0))?0:1)
      }
    }
    root.visible=false
    for(const mesh of root.children){
      mesh.visible=mesh.count>0
      if(mesh.visible){
        publishWard(mesh)
        root.visible=true
      }
    }
  }
  return {root,batches,cull,contacts}
}
