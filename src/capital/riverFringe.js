import {Color,DynamicDrawUsage,Group,InstancedMesh,Object3D,Vector3} from 'three'
import {publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {riverFringePlan} from './riverFringePlan.js'
import {riverFringeKit} from './riverFringeKits.js'

function seasonOf(year,previous){
  if(!year)return 'autumn'
  const {x,y,z}=year.weights
  const weight=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return weight>=.5?year.key:previous
}

// This is soft growth only. The existing contact list, water surface,
// towpath and woody tree population remain under their original owners.
export function riverFringe(scene,art,plants,low,solid){
  const root=new Group(),pose=new Object3D(),anchor=new Vector3()
  root.name='汴蔡·水蓼与柳汀'
  root.visible=false
  scene.add(root)
  const cells=new Map(),kits={},view=wardView()
  const key=(i,j)=>i*1024+j
  for(const kind of ['grass','smartweed','reed','willow']){
    kits[kind]={}
    for(const season of ['spring','summer','autumn','winter']){
      if(season==='winter'&&(kind==='grass'||kind==='smartweed'))continue
      kits[kind][season]=[true,false].map(fine=>{
        const mesh=new InstancedMesh(riverFringeKit(kind,season,fine),art.vine,
          kind==='willow'?4:fine?24:64)
        mesh.name=root.name+'/'+kind+'/'+season+'/'+(fine?'near':'far')
        mesh.layers.set(1)
        mesh.userData.plantIds=[]
        mesh.instanceMatrix.setUsage(DynamicDrawUsage)
        mesh.receiveShadow=true
        mesh.visible=false
        mesh.count=0
        streamedRigid.add(mesh)
        root.add(mesh)
        return mesh
      })
    }
  }
  for(const t of riverFringePlan()){
    const {x,y,z,width,height,depth,tone}=t
    pose.position.set(x,y,z)
    pose.rotation.y=t.yaw
    pose.scale.set(width,height,depth)
    pose.updateMatrix()
    t.matrix=pose.matrix.clone()
    t.tint=new Color(tone,.4+.6*tone,1.18-.18*tone)
    const id=key(Math.floor(x/96),Math.floor(z/96))
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(t)
  }

  const limits=low?{grass:32,smartweed:45,reed:72,willow:88}:
    {grass:55,smartweed:74,reed:119,willow:142}
  let lastView,lastZoom,season='autumn'
  function cull(p,zoom=1,year,camera){
    const focus=Math.min(1.5,zoom),next=seasonOf(year,season)
    const moved=lastZoom!==focus||anchor.distanceToSquared(p)>1.44
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView&&next===season)return
    lastZoom=focus
    lastView=revision
    season=next
    anchor.copy(p)
    root.visible=false
    for(const mesh of root.children){
      mesh.visible=false
      mesh.count=mesh.userData.plantIds.length=0
    }
    // A plume against open water still reads from the high bridge view.
    // Keep this extension local to the broad alluvial banks.
    const plume=Math.min(138,limits.reed+Math.max(0,p.y-5)*1.45)
    const reach=Math.max(limits.willow,plume)*focus
    for(let i=Math.floor((p.x-reach)/96);i<=Math.floor((p.x+reach)/96);i++)
      for(let j=Math.floor((p.z-reach)/96);j<=Math.floor((p.z+reach)/96);j++){
        const row=cells.get(key(i,j))
        if(!row)continue
        for(const t of row){
          const pair=kits[t.kind][season]
          if(!pair)continue
          const d=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z)
          const range=t.kind==='reed'&&t.inset>0?plume:limits[t.kind]
          if(d>range*focus||!view.inView(t.x,t.z,d,4,true))continue
          const detail=t.kind==='willow'?1.5:t.kind==='grass'?.71:1
          t.near=d<focus*detail*(low?13:22)+(t.near?1.65:0)
          const mesh=pair[t.near?0:1]
          reserveInstances(mesh)
          mesh.setMatrixAt(mesh.count,t.matrix)
          mesh.setColorAt(mesh.count++,t.tint)
          mesh.userData.plantIds.push(t.id)
        }
      }
    for(const mesh of root.children)if(mesh.count){
      root.visible=mesh.visible=true
      publishWard(mesh)
    }
  }
  return {root,cull}
}
