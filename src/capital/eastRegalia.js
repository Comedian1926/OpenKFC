import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {regaliaCourts} from './eastRegaliaPlan.js'
import {gardenWall,gardenPaving} from './privyGardenKits.js'
import {regaliaHouse} from './eastRegaliaKits.js'

export * from './eastRegaliaPlan.js'

export function eastRegalia(scene,court,low,solid){
  const root=new Group(),contacts=[],groups=[],lamps=[],view=wardView(),last=new Vector3()
  root.name='大内·御府库与东序礼院'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  for(const {name,lots,walls,paths} of regaliaCourts){
    const m=meshWriter(court.library),n=meshWriter(court.library),far=meshWriter(court.library)
    const batch={m,n,far,contacts,low},floor=meshWriter(court)
    for(const lot of lots)regaliaHouse(batch,lot)
    for(const wall of walls)gardenWall(batch,wall)
    gardenPaving(floor,paths)
    const body=m.finish(name),trim=n.finish(name+'·细作'),shell=far.finish(name+'·远檐')
    for(const part of body.children.slice())if(part.userData.nearDetail)trim.add(part)
    for(const part of trim.children)part.layers.set(1)
    for(const part of shell.children)part.castShadow=false
    for(const part of [...trim.children,...body.children]){
      if(part.material.userData.depthMaterial)part.customDepthMaterial=part.material.userData.depthMaterial
    }
    const paving=floor.finish(name+'·青砖')
    for(const part of paving.children)part.castShadow=false
    // Paving extends all the way to the old drive. Only the occupied
    // court should bring its interior fittings into the near tier.
    const detailBox=new Box3().setFromObject(trim)
    body.add(...paving.children)
    lamps.push(...(trim.userData.lamps??[]))
    const box=new Box3().setFromObject(body).expandByObject(trim)
    const center=box.getCenter(new Vector3()),radius=box.getSize(new Vector3()).length()/2+Math.abs(center.y-7)
    root.add(body,trim,shell)
    groups.push({name,body,trim,shell,box,detailBox,center,radius})
  }
  solid.push(...contacts)
  let revision,scale
  function cull(p,zoom=1,camera){
    const factor=Math.min(1.5,Math.max(.85,zoom))
    const moved=!root.visible||scale!==factor||last.distanceToSquared(p)>1
    const next=view.sync(camera,null,'',moved)
    if(!moved&&revision===next)return
    revision=next
    scale=factor
    last.copy(p)
    const range=(low?360:435)*factor+Math.max(0,p.y-32)*3.38
    root.visible=false
    for(const {body,trim,shell,box,detailBox,center,radius} of groups){
      const dist=box.distanceToPoint(p)
      const visible=dist<range&&view.inView(center.x,center.z,center.distanceTo(p),radius)
      body.visible=visible&&dist<(low?59:94)*factor
      trim.visible=body.visible&&detailBox.distanceToPoint(p)<(low?23:32)*factor
      shell.visible=visible&&!body.visible
      if(visible)root.visible=true
    }
  }
  return {root,cull,contacts,groups}
}
