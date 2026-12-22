import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {royalCourtDressPlan} from './royalCourtDressPlan.js'
import {dressLot} from './royalCourtDressKits.js'

export function royalCourtDress(scene,court,low,solid){
  const root=new Group(),groups=[],contacts=[],view=wardView(),last=new Vector3()
  root.name='宫城·御苑与卤簿'
  root.visible=false
  scene.add(root)
  for(const {name,lots} of royalCourtDressPlan){
    const m=meshWriter(court.library),n=meshWriter(court.library),far=meshWriter(court.library)
    for(const lot of lots)dressLot({m,n,far,low,contacts},lot)
    const body=m.finish(name),trim=n.finish(name+'·细作'),shell=far.finish(name+'·远景')
    for(const part of trim.children)part.layers.set(1)
    for(const part of shell.children)part.castShadow=false
    for(const part of body.children)if(part.geometry.attributes.windBind){
      part.geometry.computeBoundingSphere()
      part.geometry.boundingSphere.radius+=1.4
      if(part.material.userData.depthMaterial)part.customDepthMaterial=part.material.userData.depthMaterial
    }
    root.add(body,trim,shell)
    const box=new Box3().setFromObject(body).expandByObject(trim).expandByObject(shell)
    const center=box.getCenter(new Vector3())
    const radius=box.getSize(new Vector3()).length()/2+Math.abs(center.y-7)+1.4
    groups.push({name,body,trim,shell,box,center,radius})
  }
  solid.push(...contacts)
  let revision,scale
  function cull(p,zoom=1,camera){
    const factor=Math.max(.85,Math.min(zoom,1.5))
    const moved=!root.visible||scale!==factor||last.distanceToSquared(p)>1
    const next=view.sync(camera,null,'',moved)
    if(!moved&&next===revision)return
    last.copy(p)
    scale=factor
    revision=next
    root.visible=false
    const range=(low?186:255)*factor+Math.max(0,p.y-32)*1.55
    for(const {body,trim,shell,box,center,radius} of groups){
      const d=box.distanceToPoint(p)
      const show=d<range&&view.inView(center.x,center.z,center.distanceTo(p),radius)
      body.visible=show&&d<(low?62:96)*factor
      trim.visible=body.visible&&d<(low?23:37)*factor
      shell.visible=show&&!body.visible
      if(show)root.visible=true
    }
  }
  return {root,groups,contacts,cull}
}
