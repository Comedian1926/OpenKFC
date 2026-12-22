import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {packBlocks} from './blockBatches.js'
import {mergeRigid} from './mergeRigid.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {fuelWardLots,fuelWardWalls,fuelPoint} from './fuelWardPlan.js'
import {fuelWardKit} from './fuelWardKits.js'
import {scrollWallKit} from './scrollEstateKits.js'

export * from './fuelWardPlan.js'

export function fuelWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),rows=[],records=[],contacts=[],lamps=[]
  root.name='京城柴米巷·炭栈与食坊'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  const distant=new MeshLambertMaterial({name:'京城柴米巷·远厢',vertexColors:true})

  const kits=new Map()
  function mount(l,build){
    const key=l.prototype??l.id
    if(!kits.has(key)){
      const kit=build()
      const shell=new Mesh(mergeRigid(kit.shell.children),distant)
      shell.receiveShadow=true
      kit.shell.clear().add(shell)
      kits.set(key,kit)
    }
    const kit=kits.get(key)
    const {id,x,z,side}=l,y=datum(x,z),swap=side%2
    const row={id,x,z,y,r:Math.hypot(l.w/2+1.3,l.d/2+1.3,l.h?l.h+l.roof.rise-2:3)}
    rows.push(row)
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const [a,b]=fuelPoint(l,u,v)
      contacts.push({owner:id,x:a,z:b,w:(swap?d:w)/2,d:(swap?w:d)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:!!swap}})
    }
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      for(const [u,h,v,size] of source.userData.lamps??[]){
        const [a,b]=fuelPoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=source.children.map(part=>{
        const mesh=part.clone()
        root.add(mesh)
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
    }
  }
  for(const lot of fuelWardLots)mount(lot,()=>fuelWardKit(art,lot))
  for(const line of fuelWardWalls){
    const [x,z,a,b]=line,w=Math.hypot(x-a,z-b)
    const kit=scrollWallKit(art,w,2.17,w>8)
    for(const source of [kit.body,kit.detail,kit.shell])source.name='京城柴米巷·瓦肩墙'
    mount({id:line.id,x:(x+a)/2,z:(z+b)/2,w,d:.59,side:x===a?1:0},()=>kit)
  }
  solid.push(...contacts)
  packBlocks(records,multiDraw)

  const view=wardView(),anchor=new Vector3()
  let previousZoom,revision
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x-2010)>range+880||Math.abs(p.z+3890)>range+605){root.visible=false;return}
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
