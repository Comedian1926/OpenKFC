import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {privyCourts} from './privyGardenPlan.js'
import {gardenHouse,gardenWall,gardenBed,gardenPaving} from './privyGardenKits.js'

export * from './privyGardenPlan.js'

// Mount in world space alongside royalSkyline, outside palace.bin.
// Each courtyard changes tier as a unit, including both bridge landings.
export function privyGarden(scene,court,low,solid){
  const root=new Group(),contacts=[],groups=[],lamps=[],view=wardView(),last=new Vector3()
  root.name='内廷·复道与苑舍'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  for(const {name,lots,walls,beds,paths} of privyCourts){
    const m=meshWriter(court.library),n=meshWriter(court.library),far=meshWriter(court.library)
    const batch={m,n,far,contacts,low},floor=meshWriter(court)
    for(const lot of lots)gardenHouse(batch,lot)
    for(const wall of walls)gardenWall(batch,wall)
    for(const bed of beds)gardenBed(batch,bed)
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
    body.add(...paving.children)
    lamps.push(...(trim.userData.lamps??[]))
    const box=new Box3().setFromObject(body).expandByObject(trim)
    const center=box.getCenter(new Vector3()),radius=box.getSize(new Vector3()).length()/2+Math.abs(center.y-7)
    root.add(body,trim,shell)
    groups.push({name,body,trim,shell,box,center,radius})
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
    for(const {body,trim,shell,box,center,radius} of groups){
      const dist=box.distanceToPoint(p)
      const visible=dist<range&&view.inView(center.x,center.z,center.distanceTo(p),radius)
      body.visible=visible&&dist<(low?59:94)*factor
      trim.visible=body.visible&&dist<(low?23:37)*factor
      shell.visible=visible&&!body.visible
      if(visible)root.visible=true
    }
  }
  return {root,cull,contacts,groups}
}
