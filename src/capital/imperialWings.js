import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {imperialWingsPlan} from './imperialWingsPlan.js'
import {wingCanopy} from './imperialWingsKits.js'

// Like royalSkyline, keep all structural timber and roof profiles in
// the distance mesh. Both sides of each gate switch together.
export function imperialWings(scene,court,low,solid){
  const root=new Group(),view=wardView(),groups=[]
  root.name='宣德至大庆·重檐夹阙'
  root.visible=false
  scene.add(root)
  for(const name of ['宣德门','大庆门']){
    const main=meshWriter(court.library),near=meshWriter(court.library)
    for(const lot of imperialWingsPlan)if(lot.name.startsWith(name))wingCanopy(main,near,solid,lot,low)
    const body=main.finish(name+'·阙架'),trim=near.finish(name+'·彩栱')
    for(const part of trim.children)part.layers.set(1)
    root.add(body,trim)
    const box=new Box3().setFromObject(body),center=box.getCenter(new Vector3())
    center.y=7
    groups.push({body,trim,box,center,radius:center.distanceTo(box.max)})
  }
  function cull(p,zoom=1,camera){
    view.sync(camera)
    const focus=Math.min(zoom,1.5)
    const range=435*(low?.83:1)*focus+Math.max(0,p.y-32)*3.38
    root.visible=false
    for(const {body,trim,box,center,radius} of groups){
      const d=center.distanceTo(p)
      body.visible=d<range&&view.inView(center.x,center.z,d,radius)
      trim.visible=body.visible&&box.distanceToPoint(p)<(low?23:39)*focus
      if(body.visible)root.visible=true
    }
  }
  return {root,cull}
}
