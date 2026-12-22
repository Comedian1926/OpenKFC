import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Object3D,Vector3} from 'three'
import {eastPlanting,eastSpecies} from './eastOrchardPlan.js'
import {eastOrchardKits} from './eastOrchardKits.js'
import {publishWard,streamedRigid} from './instanceRoom.js'
import {skylineRange} from './skyline.js'

// Match the ward fade midpoint even if the camera stays put. The shared
// canopy shader continues blending pigment on every frame of the fade.
function phase(year,last){
  if(!year)return 'autumn'
  const {x,y,z}=year.weights
  const active=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return active>=.5?year.key:last
}

function batch(root,model,kind,variant,tier,materials,capacity){
  const ids=[],parts=[]
  for(const [part,geometry] of Object.entries(model)){
    const mesh=new InstancedMesh(geometry,materials[part]??materials.produce,capacity)
    mesh.name='东濠·'+kind+variant+'/'+tier+'/'+part
    mesh.userData.treeIds=ids
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    streamedRigid.add(mesh)
    mesh.receiveShadow=true
    mesh.castShadow=tier<2
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
    root.add(mesh)
    parts.push({mesh,part})
  }
  return {ids,parts,show(season){
    for(const {mesh,part} of parts){
      const leaves=part==='leaves'&&season!=='winter'&&!(kind==='peach'&&season==='spring')
      mesh.visible=mesh.count>0&&(part==='wood'||leaves||part===season)
    }
  }}
}

// Construct before finishCityStreams and material conversion. As in groveKits,
// shadows and colour use the scene's own wind clock. No per-tree tick.
export function eastOrchard(scene,art,plants,low,solid){
  const root=new Group(),bounds=new Box3(),transform=new Object3D()
  root.name='东濠·桃柿园与白杨林'
  root.visible=false
  scene.add(root)
  // The public tree factory owns the atlas, depth pass and shared uniforms.
  const [stem,crown]=plants.tree('scholar',1,3).children
  const materials={wood:stem.material,leaves:crown.material,produce:art.leaf}
  const trees=eastPlanting(),batches=[]
  for(const kind of Object.keys(eastSpecies))for(const variant of [0,1]){
    const group=trees.filter(t=>t.kind===kind&&t.variant===variant)
    const levels=eastOrchardKits(kind,variant).map((model,tier)=>
      batch(root,model,kind,variant,tier,materials,group.length))
    batches.push(...levels)
    for(const tree of group){
      const {x,y,z,yaw,width,height,tone,contact}=tree
      transform.position.set(x,y,z)
      transform.rotation.y=yaw
      transform.scale.set(width,height,width)
      transform.updateMatrix()
      bounds.expandByPoint(transform.position)
      solid.push(contact)
      tree.matrix=transform.matrix.clone()
      tree.tint=new Color(tone,.85+.15*tone,1.22-.24*tone)
      tree.levels=levels
    }
  }

  const anchor=new Vector3(),limits=low?[16,44,126]:[26,72,208]
  let lastZoom,season='autumn'
  function cull(p,zoom=1,year){
    const range=skylineRange(low,p.y)
    if(bounds.distanceToPoint(p)>range+16){
      root.visible=false
      return
    }
    const next=phase(year,season),focus=Math.min(1.5,zoom)
    if(root.visible&&focus===lastZoom&&anchor.distanceToSquared(p)<4){
      if(next!==season)for(const b of batches)b.show(next)
      season=next
      return
    }
    season=next
    lastZoom=focus
    anchor.copy(p)
    root.visible=true
    for(const {ids,parts} of batches){
      ids.length=0
      for(const {mesh} of parts)mesh.count=0
    }
    for(const t of trees){
      const distance=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z)
      if(distance>range)continue
      const d=distance/(focus*(.76+.24*t.height))
      let tier=0
      while(tier<3&&d>limits[tier]+(t.tier<=tier?2:0))tier++
      t.tier=tier
      const {ids,parts}=t.levels[tier]
      ids.push(t.id)
      for(const {mesh} of parts){
        mesh.setMatrixAt(mesh.count,t.matrix)
        mesh.setColorAt(mesh.count++,t.tint)
      }
    }
    for(const b of batches){
      for(const {mesh} of b.parts)if(mesh.count)publishWard(mesh)
      b.show(season)
    }
  }
  return {root,cull}
}
