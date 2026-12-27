import {Box3,Group,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {wardView} from './wardView.js'
import {royalGalleries,royalStandards,royalCrowns} from './royalSkylinePlan.js'
import {gallery,standard,fin,gateSilk} from './royalSkylineKits.js'

// Mount beside the palace, outside the archive and static city bake.
// The south street and all four courts share the flat royal datum.
// Keep each court's paired returns and standards together at range.
export function royalSkyline(scene,court,low,solid,xuande=false,daqing=false){
  const root=new Group(),contacts=[],groups=[],view=wardView(),last=new Vector3()
  root.name='宫城·仪廊与旌幢'
  root.visible=false
  scene.add(root)
  for(const host of royalCrowns){
    const m=meshWriter(court.library),n=meshWriter(court.library)
    for(const lot of royalGalleries)if(lot.court===host.court)gallery(m,n,contacts,lot,low)
    for(const pole of royalStandards)if(pole.court===host.court)standard(m,contacts,pole)
    // The replacement roof carries its own ceramic ridge and end fins.
    if(!(xuande&&host.court==='宣德门'||daqing&&host.court==='大庆殿'))fin(m,contacts,host)
    if(host.court==='宣德门')gateSilk(m,host,xuande)
    const body=m.finish(host.court+'·列仗'),trim=n.finish(host.court+'·檐下彩作')
    // The roof writer marks the dense ceramic end discs separately.
    for(const part of body.children.slice())if(part.userData.nearDetail)trim.add(part)
    for(const part of trim.children)part.layers.set(1)
    for(const part of body.children)if(part.geometry.attributes.drop){
      part.geometry.computeBoundingSphere()
      part.geometry.boundingSphere.radius+=1.2
      if(part.material.userData.depthMaterial)part.customDepthMaterial=part.material.userData.depthMaterial
    }
    const box=new Box3().setFromObject(body),center=box.getCenter(new Vector3())
    const radius=box.getSize(new Vector3()).length()/2+Math.abs(center.y-7)
    root.add(body,trim)
    groups.push({body,trim,trimBox:new Box3().setFromObject(trim),center,radius,host})
  }
  solid.push(...contacts)
  let revision,scale
  function cull(p,zoom=1,camera){
    const factor=Math.min(1.5,zoom)
    const moved=!root.visible||scale!==factor||last.distanceToSquared(p)>1
    const next=view.sync(camera,null,'',moved)
    if(!moved&&revision===next)return
    revision=next
    scale=factor
    last.copy(p)
    const range=435*(low?.83:1)*factor+Math.max(0,p.y-32)*3.38
    root.visible=false
    for(const {body,trim,trimBox,center,radius,host} of groups){
      // Base the distance test on the host, so the roof ornaments
      // can't outlive an unloaded hall on the far side of a long court.
      body.visible=Math.hypot(p.x-host.x,p.y-host.eave,p.z-host.z)<range&&
        view.inView(center.x,center.z,center.distanceTo(p),radius)
      trim.visible=body.visible&&trim.children.length>0&&trimBox.distanceToPoint(p)<(low?24:37)*factor
      if(body.visible)root.visible=true
    }
  }
  return {root,cull,contacts,groups}
}
