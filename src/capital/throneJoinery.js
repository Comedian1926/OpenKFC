import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {fiveGates,council} from './throneJoineryData.js'
import {gateShoulders,hallYokes} from './throneJoineryKits.js'

// All joints are high on the existing piers or under the original roof.
// Neither the folded doors nor the flight and roof contacts move.
export function throneJoinery(scene,court,low,solid){
  const root=new Group(),view=wardView(),groups=[]
  root.name='宫城·门枋与殿架'
  root.visible=false
  scene.add(root)
  for(const [host,build] of [[fiveGates,gateShoulders],[council,hallYokes]]){
    const m=meshWriter(court.library),n=meshWriter(court.library)
    build(m,n,host,low)
    const body=m.finish(host.name+'·承架'),trim=n.finish(host.name+'·斗口与榫头')
    for(const mesh of trim.children){
      mesh.layers.set(1)
      mesh.castShadow=false
    }
    const frame=new Group()
    frame.name=host.id
    frame.add(body,trim)
    frame.position.set(host.x,0,host.z)
    root.add(frame)
    const box=new Box3().setFromObject(frame),center=box.getCenter(new Vector3())
    const radius=box.getSize(new Vector3()).length()/2+Math.abs(center.y-7)
    groups.push({host,frame,body,trim,box,center,radius})
  }
  function cull(p,zoom=1,camera){
    const scale=Math.min(zoom,1.5)
    view.sync(camera,null,'',true)
    root.visible=false
    for(const {frame,trim,box,center,radius} of groups){
      const distance=center.distanceTo(p)
      frame.visible=distance<(low?165:220)*scale&&view.inView(center.x,center.z,distance,radius)
      trim.visible=frame.visible&&box.distanceToPoint(p)<(low?26:40)*scale
      if(frame.visible)root.visible=true
    }
  }
  return {root,cull,groups}
}
