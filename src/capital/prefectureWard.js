import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {packBlocks} from './blockBatches.js'
import {mergeRigid} from './mergeRigid.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {prefectureWardLots,prefectureWardWalls,prefecturePoint} from './prefectureWardPlan.js'
import {prefectureKit} from './prefectureWardKits.js'

export * from './prefectureWardPlan.js'

export function prefectureWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),contacts=[],rows=[],records=[],lamps=[]
  const distant=new MeshLambertMaterial({name:'开封府·远檐',vertexColors:true})
  root.name='开封府·仪门至送卷街'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  function mount(l){
    const {id,x,z}=l,y=datum(x,z),swap=!!(l.side%2)
    const kit=prefectureKit(art,l)
    const shell=new Mesh(mergeRigid(kit.shell.children),distant)
    shell.receiveShadow=true
    kit.shell.clear().add(shell)
    const row={id,x,y,z,r:Math.hypot(l.w/2+1.4,l.d/2+1.4,l.h+l.rise-2)}
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const [a,b]=prefecturePoint(l,u,v)
      contacts.push({owner:id,x:a,z:b,w:(swap?d:w)/2,d:(swap?w:d)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:swap}})
    }
    for(const tier of ['body','detail','shell']){
      const part=kit[tier]
      for(const [u,h,v,size] of part.userData.lamps??[]){
        const [a,b]=prefecturePoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=part.children.map(mesh=>{
        mesh.name=part.name+'·'+mesh.material.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=l.yaw
        mesh.updateMatrix()
        mesh.matrixAutoUpdate=false
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        if(mesh.material.userData.depthMaterial)mesh.customDepthMaterial=mesh.material.userData.depthMaterial
        return {mesh,triangles:mesh.geometry.index.count/3}
      })
      records.push(...row[tier])
      root.add(...part.children)
    }
    rows.push(row)
  }
  for(const l of prefectureWardLots)mount(l)
  for(const line of prefectureWardWalls){
    const [x,z,a,b]=line,side=x===a?1:0
    mount({id:line.id,name:'开封府·院墙',use:'wall',side,yaw:side*Math.PI/2,x:(x+a)/2,z:(z+b)/2,
      basin:line.basin,w:Math.hypot(a-x,b-z),d:line.basin?3.5:.56,h:2.36,rise:0})
  }
  solid.push(...contacts)
  packBlocks(records,multiDraw)
  const view=wardView(),anchor=new Vector3()
  let revision,scale
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x+313)>range+61||Math.abs(p.z+93)>range+16){root.visible=false;return}
    const focus=Math.max(.85,Math.min(1.7,zoom))
    const moved=!root.visible||scale!==focus||anchor.distanceToSquared(p)>4
    const next=view.sync(camera,null,'',moved)
    if(!moved&&next===revision)return
    anchor.copy(p)
    revision=next
    scale=focus
    root.visible=false
    for(const row of rows){
      const {x,y,z,r,tier}=row,distance=Math.hypot(p.x-x,p.y-y-3,p.z-z),edge=distance-r
      const level=edge>range||!view.inView(x,z,distance,r)?3:
        edge<(low?11:18)*focus+(tier===0?3:0)?0:edge<(low?45:72)*focus+(tier<=1?6:0)?1:2
      if(level<3)root.visible=true
      if(level===tier)continue
      row.tier=level
      for(const {mesh} of row.body)mesh.visible=level<2
      for(const {mesh} of row.detail)mesh.visible=level===0
      for(const {mesh} of row.shell)mesh.visible=level===2
    }
  }
  return {root,cull,contacts,rows}
}
