import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {courtFallback} from './courtFallback.js'
import {packBlocks} from './blockBatches.js'
import {mergeRigid} from './mergeRigid.js'
import {wardView} from './wardView.js'
import {datum} from './relief.js'
import {skylineRange} from './skyline.js'
import {registryPoint as brocadeHomesPoint} from './registryWardPlan.js'
import {brocadeHomesKit,wallKit} from './brocadeHomesKits.js'
import {brocadeHomesLots,brocadeHomesWalls} from './brocadeHomesPlan.js'

export * from './brocadeHomesPlan.js'

export function brocadeHomes(scene,art,low,solid,multiDraw=false){
  const root=new Group(),kits=new Map(),contacts=[],rows=[],parts=[],lamps=[]
  const distant=new MeshLambertMaterial({name:'西城锦巷·远景',vertexColors:true})
  root.name='西城锦巷·绣户与锦商楼院'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  function prepare(kit){
    const mesh=new Mesh(mergeRigid(kit.shell.children),distant)
    mesh.receiveShadow=true
    kit.shell.clear().add(mesh)
    return kit
  }
  function mount(kit,id,x,z,yaw,r,scale=1){
    const y=datum(x,z),row={id,x,z,y,r}
    rows.push(row)
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      if(!source)continue
      row[tier]=source.children.map(part=>{
        const mesh=part.clone()
        mesh.name=source.name+'·'+part.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=yaw
        mesh.scale.x=scale
        mesh.updateMatrix()
        mesh.matrixAutoUpdate=false
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        if(mesh.material.userData.depthMaterial)mesh.customDepthMaterial=mesh.material.userData.depthMaterial
        root.add(mesh)
        const record={mesh,triangles:mesh.geometry.index.count/3}
        parts.push(record)
        return record
      })
    }
  }
  for(const l of brocadeHomesLots){
    const {x,z,id,prototype,yaw,roof}=l,y=datum(x,z)
    if(!kits.has(prototype))kits.set(prototype,prepare(brocadeHomesKit(art,l)))
    const kit=kits.get(prototype)
    const extent=l.work==='terrace'?l.d/2+2.25:l.work==='gate'?l.d/2+1.88:roof.hd
    mount(kit,id,x,z,yaw,Math.hypot(roof.hw,extent,l.h+roof.rise-3))
    for(const group of [kit.body,kit.detail])for(const [u,h,v,size] of group.userData.lamps??[]){
      const [a,b]=brocadeHomesPoint(l,u,v)
      lamps.push([a,y+h,b,size])
    }
    for(const [u,v,w,d,h,min=0,cap] of kit.contacts){
      const [a,b]=brocadeHomesPoint(l,u,v),side=!!(l.side%2)
      contacts.push({owner:id,x:a,z:b,w:(side?d:w)/2,d:(side?w:d)/2,h,min,
        shift:y-datum(a,b),roof:side&&cap?.collar?
          {...cap,hw:cap.hd,hd:cap.hw,collar:cap.collar.slice().reverse()}:cap&&{...cap,side}})
    }
  }
  const firstWall=rows.length
  const wall=prepare(wallKit(art,false)),gallery=prepare(wallKit(art,true))
  for(const line of brocadeHomesWalls){
    const [x,z,a,b]=line,len=Math.hypot(a-x,b-z),n=Math.ceil(len/6)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      mount(line.gallery?gallery:wall,line.id,x+(a-x)*t,z+(b-z)*t,-Math.atan2(b-z,a-x),5,len/n)
    }
    if(line.gallery){
      const east=x===a
      contacts.push({owner:line.id,x:(x+a)/2+(east?.83:0),z:(z+b)/2-(east?0:.83),
        axis:east?[1,0]:[0,1],w:1.06,d:len/2,h:3.25,min:2.61,slope:east?-.2:.2})
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:x===a?.34:len/2,d:z===b?.34:len/2,h:2.26,min:0})
  }
  solid.push(...contacts)
  packBlocks(parts,multiDraw)
  const publish=multiDraw?null:courtFallback(root,rows,firstWall)
  const view=wardView(),anchor=new Vector3()
  let lastView,lastZoom
  function cull(p,zoom=1,camera){
    const {x,y=0,z}=p,range=skylineRange(low,y)
    if(Math.abs(x+1800)>range+262||Math.abs(z+1440)>range+482){
      root.visible=false
      return
    }
    const focus=Math.min(1.7,Math.max(.85,zoom))
    const moved=!root.visible||focus!==lastZoom||(anchor.x-x)**2+(anchor.y-y)**2+(anchor.z-z)**2>=4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&lastView===revision)return
    anchor.set(x,y,z)
    lastView=revision
    lastZoom=focus
    let active=false,changed=false
    for(const row of rows){
      const {r,tier}=row,dist=Math.hypot(row.x-x,row.y+3-y,row.z-z),edge=dist-r
      const next=edge>range||!view.inView(row.x,row.z,dist,r)?3:
        edge<(low?13:20)*focus+(tier===0?3:0)?0:
        edge<(low?46:68)*focus+(tier<=1?6:0)?1:2
      if(next<3)active=true
      if(next===tier)continue
      changed=true
      row.tier=next
      for(const {mesh} of row.body)mesh.visible=next<2
      for(const {mesh} of row.detail??[])mesh.visible=next===0
      for(const {mesh} of row.shell)mesh.visible=next===2
    }
    if(changed)publish?.()
    root.visible=active
  }
  return {root,cull,contacts,rows}
}
