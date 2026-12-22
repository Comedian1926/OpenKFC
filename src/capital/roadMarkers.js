import {Group,InstancedMesh,Matrix4,DynamicDrawUsage} from 'three'
import {span} from './compounds.js'
import {datum} from './relief.js'
import {publishWard,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {roadMarkerSites} from './roadMarkersPlan.js'
import {roadMarkerKits} from './roadMarkersKits.js'

// Register after the archived frontage inscriptions, like dressMarketPorches.
// The old UV addresses are positional. Both faces share one new atlas entry.
export function roadMarkers(scene,art,low,solid){
  const root=new Group(),kits=roadMarkerKits(art),pages=new Map(),contacts=[]
  root.name='十二门·官道路榜'
  root.visible=false
  scene.add(root)
  const batches=new Map()
  for(const site of roadMarkerSites){
    const {x,y,z,id,arms,seat}=site
    const key=Math.floor(x/span)*1024+Math.floor(z/span)
    if(!pages.has(key))pages.set(key,[])
    const parts=[]
    function add(kind,axis,level=0,text){
      const [u,v]=axis,kit=kits(kind,text)
      const matrix=new Matrix4().makeRotationY(-Math.atan2(v,u)).setPosition(x,y+level,z)
      if(!batches.has(kit))batches.set(kit,{count:0})
      const batch=batches.get(kit)
      batch.count++
      parts.push({matrix,batch,label:!!text})
      for(const [t,w,d,lo,hi] of kit.contacts){
        const a=x+u*t,b=z+v*t
        contacts.push({owner:id,x:a,z:b,axis,w,d,min:level+lo,h:level+hi,shift:y-datum(a,b)})
      }
    }
    add('standard',site.axis)
    add(seat?'seat':'stonePost',site.axis)
    for(const {axis,level,text} of arms){
      add('board',axis,level)
      add('label',axis,level,text)
    }
    pages.get(key).push({site,parts})
  }
  solid.push(...contacts)
  const meshes=[]
  for(const [{group},batch] of batches){
    batch.meshes=group.children.map(part=>{
      const mesh=new InstancedMesh(part.geometry,part.material,batch.count)
      mesh.name=group.name+'·'+part.name
      mesh.castShadow=part.castShadow&&part.material!==art.contact
      mesh.receiveShadow=part.material!==art.contact
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.count=0
      streamedRigid.add(mesh)
      meshes.push(mesh)
      root.add(mesh)
      return mesh
    })
  }
  const view=wardView()
  function cull(p,zoom=1,camera){
    const focus=Math.min(1.7,Math.max(.85,zoom)),range=(low?65:98)*focus
    for(const mesh of meshes)mesh.count=0
    root.visible=false
    view.sync(camera)
    for(let i=Math.floor((p.x-range)/span);i<=Math.floor((p.x+range)/span);i++)
      for(let j=Math.floor((p.z-range)/span);j<=Math.floor((p.z+range)/span);j++){
        const rows=pages.get(i*1024+j)
        if(!rows)continue
        for(const {site:{x,y,z},parts} of rows){
          const d=Math.hypot(x-p.x,y+1.5-p.y,z-p.z)
          if(d>range||!view.inView(x,z,d,3))continue
          root.visible=true
          for(const {matrix,batch,label} of parts){
            if(label&&d>(low?28:44)*focus)continue
            for(const mesh of batch.meshes)mesh.setMatrixAt(mesh.count++,matrix)
          }
        }
      }
    for(const mesh of meshes){
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
  }
  return {root,cull,contacts}
}
