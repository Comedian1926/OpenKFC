import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Object3D,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {eastOrchardKits} from './eastOrchardKits.js'
import {mulberryKits} from './mulberryKits.js'
import {northPlanting} from './northGrovesPlan.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {skylineRange} from './skyline.js'
import {wardView} from './wardView.js'

export {northGrovesWalks} from './northGrovesPlan.js'

// One rooted culm with pale node rings, alternating lateral sprays and
// drooping lanceolate blades. Retain its green foliage through winter.
function bamboo(art,tier){
  const m=meshWriter(art),sides=[7,5,3,3][tier],steps=[12,6,3,1][tier]
  const stem=t=>[.35*t*t,6.52*t-.12,.11*t*t]
  const along=([x,y,z],a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
  function section(t,u,scale,tint){
    const ring=(v,j)=>along(stem(v),j*2*Math.PI/sides,scale*.064*(1-.61*v),0)
    for(let j=0;j<sides;j++)m.quad('leaf',tint,ring(t,j),ring(u,j),ring(u,j+1),ring(t,j+1))
  }
  for(let i=0;i<steps;i++){
    const t=i/steps,u=(i+1)/steps
    section(t,u,1,0x687d42)
    if(!tier)section(u-.005,u,1.21,0xa09c63)
  }
  const jade=[0x4a662f,0x627f36,0x799149,0x405d34]
  for(let j=0;j<8;j+=[1,1,2,2][tier]){
    const t=(j+4)/12,i=Math.floor(t*steps),f=t*steps-i
    const p=stem(i/steps).map((x,k)=>x*(1-f)+stem((i+1)/steps)[k]*f)
    const a=j*2.4,reach=1.12-.58*t
    const tip=along(p,a,reach,.29)
    if(tier<2)m.beam(p,tip,.024,.023,0x708449,'leaf')
    else m.quad('leaf',0x708449,p,along(p,a,0,.055),tip,tip)
    const count=[12,7,5,3][tier]
    for(let k=0;k<count;k++){
      const v=(k+1)/count,b=a+(k%2?1:-1)*(1.31-.87*v)
      const start=along(p,a,v*reach,.29*v),l=.34+.12*Math.cos(a+k)+tier*.065
      const mid=along(start,b,l*.42,.079),end=along(start,b,l,l*(.28*Math.cos(j+2*k)-.24))
      const w=[.037,.064,.14,.21][tier]
      const left=along(mid,b-1.57,w,0),right=along(mid,b+1.57,w,0)
      const tone=jade[(j+k)%4]
      if(!tier){
        const rib=along(mid,b,0,.024)
        m.quad('leaf',tone,rib,end,left,start)
        m.quad('leaf',tone,rib,start,right,end,undefined,.81)
      }else m.quad('leaf',tone,start,right,end,left)
    }
  }
  return {bamboo:m.finish('北郊·青竹').children[0].geometry}
}

function levels(art,kind,variant){
  if(kind==='bamboo')return [0,1,2,3].map(tier=>bamboo(art,tier))
  if(kind==='row'||kind==='veteran')return mulberryKits(kind)
  return eastOrchardKits(kind,variant)
}

function batch(root,model,materials,kind,variant,tier){
  const ids=[],parts=[],identity=new Matrix4()
  for(const [part,geometry] of Object.entries(model)){
    const mesh=new InstancedMesh(geometry,materials[part]??materials.produce,[16,48,96,160][tier])
    mesh.name='北郊·'+kind+variant+'/'+tier+'/'+part
    mesh.userData.plantIds=ids
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    mesh.castShadow=tier<2
    mesh.receiveShadow=true
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    root.add(mesh)
    parts.push({mesh,part})
  }
  linkWardParts(parts.map(({mesh})=>[mesh,identity]))
  return {ids,parts,kind}
}

function phase(year,last){
  if(!year)return 'autumn'
  const {x,y,z}=year.weights
  const active=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return active>=.5?year.key:last
}

export function northGroves(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),transform=new Object3D()
  root.name='北郊·官桥竹影与桑果林'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('scholar',1,3).children
  const materials={wood:stem.material,leaves:crown.material,produce:art.leaf,
    blades:plants.tree('understory',1).children[0].material}
  const batches=[],models=new Map(),cells=new Map(),contacts=[]
  for(const tree of northPlanting()){
    const {kind,variant,x,y,z,yaw,width,height,tone,contact}=tree,key=kind+variant
    if(!models.has(key)){
      const lod=levels(art,kind,variant).map((m,tier)=>batch(root,m,materials,kind,variant,tier))
      models.set(key,lod)
      batches.push(...lod)
    }
    tree.levels=models.get(key)
    // Fruit and coppice crowns are much shorter than the windbreak.
    tree.detail=(.78+.22*height)*(kind==='poplar'?1:kind==='bamboo'?.84:.72)
    transform.position.set(x,y,z)
    transform.rotation.y=yaw
    transform.scale.set(width,height,width)
    transform.updateMatrix()
    tree.matrix=transform.matrix.clone()
    tree.tint=new Color(tone,.79+.21*tone,1.26-.26*tone)
    const address=Math.floor(x/96)*1024+Math.floor(z/96)
    if(!cells.has(address))cells.set(address,{box:new Box3(),trees:[]})
    const cell=cells.get(address)
    cell.trees.push(tree)
    cell.box.expandByPoint(transform.position)
    bounds.expandByPoint(transform.position)
    contacts.push(contact)
    solid.push(contact)
  }

  const anchor=new Vector3(),view=wardView(),limits=low?[12,34,104]:[20,56,172]
  let lastZoom,lastView,season='autumn'
  function show(next){
    season=next
    for(const {kind,parts} of batches)for(const {mesh,part} of parts){
      const leaves=(part==='leaves'||part==='blades')&&next!=='winter'&&!(kind==='peach'&&next==='spring')
      mesh.visible=mesh.count>0&&(part==='wood'||part==='bamboo'||leaves||part===next)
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
    if(!moved&&revision===lastView){
      if(next!==season)show(next)
      return
    }
    lastZoom=focus
    lastView=revision
    anchor.copy(p)
    root.visible=true
    for(const {ids,parts} of batches){
      ids.length=0
      for(const {mesh} of parts)mesh.count=0
    }
    for(const {box,trees} of cells.values()){
      if(box.distanceToPoint(p)>range)continue
      for(const t of trees){
        const distance=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z)
        if(distance>range||!view.inView(t.x,t.z,distance,12))continue
        const d=distance/(focus*t.detail)
        let tier=0
        while(tier<3&&d>limits[tier]+(t.tier<=tier?1.6:0))tier++
        t.tier=tier
        const {ids,parts}=t.levels[tier]
        ids.push(t.id)
        for(const {mesh} of parts){
          reserveInstances(mesh)
          mesh.setMatrixAt(mesh.count,t.matrix)
          mesh.setColorAt(mesh.count++,t.tint)
        }
      }
    }
    for(const {parts} of batches)for(const {mesh} of parts)if(mesh.count)publishWard(mesh)
    show(next)
  }
  return {root,contacts,cull}
}
