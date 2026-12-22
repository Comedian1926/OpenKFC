import {Group,Vector3} from 'three'
import {packBlocks} from './blockBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {northPalaceLots,northPalaceWalls,northPoint,northBeds} from './northPalacePlan.js'
import {scrollWallKit} from './scrollEstateKits.js'
import {northPalaceKit,northBedKit} from './northPalaceKits.js'

export * from './northPalacePlan.js'

export function northPalace(scene,art,low,solid,multiDraw=false){
  const root=new Group(),rows=[],records=[],contacts=[],lamps=[]
  root.name='拱宸门外·北苑'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)

  function mount(l,kit){
    const {id,x,z,side}=l,y=datum(x,z),turn=!!(side%2)
    const row={id,x,z,y,r:Math.hypot(l.w,l.d)/2+(l.tower?8:2)}
    rows.push(row)
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const [a,b]=northPoint(l,u,v)
      contacts.push({owner:id,x:a,z:b,w:(turn?d:w)/2,d:(turn?w:d)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:turn}})
    }
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      for(const [u,h,v,size] of source.userData.lamps??[]){
        const [a,b]=northPoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=source.children.map(mesh=>{
        mesh.name=source.name+'·'+mesh.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=side*Math.PI/2
        mesh.updateMatrix()
        mesh.matrixAutoUpdate=false
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        if(mesh.material.userData.depthMaterial)mesh.customDepthMaterial=mesh.material.userData.depthMaterial
        const record={mesh,triangles:mesh.geometry.index.count/3}
        records.push(record)
        return record
      })
      if(source.children.length)root.add(...source.children)
    }
  }
  for(const lot of northPalaceLots)mount(lot,northPalaceKit(art,lot))
  for(const line of northPalaceWalls){
    const [x,z,a,b]=line,w=Math.hypot(x-a,z-b)
    const pierced=w>8&&line.height<2.4
    const kit=scrollWallKit(art,w,line.height,pierced)
    for(const source of [kit.body,kit.detail,kit.shell])source.name='北苑·瓦肩墙'
    mount({id:line.id,x:(x+a)/2,z:(z+b)/2,w,d:.59,side:x===a?1:0},kit)
  }
  for(const bed of northBeds)mount(bed,northBedKit(art,bed))
  solid.push(...contacts)
  packBlocks(records,multiDraw)

  const view=wardView(),anchor=new Vector3()
  let previousZoom,revision
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x-102)>range+68||Math.abs(p.z+2110)>range+26){root.visible=false;return}
    const focus=Math.min(1.7,Math.max(.85,zoom))
    const moved=!root.visible||focus!==previousZoom||anchor.distanceToSquared(p)>4
    const next=view.sync(camera,null,'',moved)
    if(!moved&&next===revision)return
    previousZoom=focus
    revision=next
    anchor.copy(p)
    let active=false
    for(const row of rows){
      const {x,y,z,r,tier}=row,dist=Math.hypot(x-p.x,z-p.z,y+3-p.y),edge=dist-r
      const level=edge>range||!view.inView(x,z,dist,r)?3:
        edge<(low?12:20)*focus+(tier===0?3:0)?0:edge<(low?46:76)*focus+(tier<=1?6:0)?1:2
      if(level<3)active=true
      if(tier===level)continue
      row.tier=level
      for(const {mesh} of row.body)mesh.visible=level<2
      for(const {mesh} of row.detail)mesh.visible=level===0
      for(const {mesh} of row.shell)mesh.visible=level===2
    }
    root.visible=active
  }
  return {root,cull,contacts,rows}
}
