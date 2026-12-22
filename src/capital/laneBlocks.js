import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {courtFallback} from './courtFallback.js'
import {packBlocks} from './blockBatches.js'
import {mergeRigid} from './mergeRigid.js'
import {wardView} from './wardView.js'
import {datum} from './relief.js'
import {skylineRange} from './skyline.js'
import {lanternWardWallKit} from './lanternWardKits.js'
import {westResidenceKit} from './westResidencesKits.js'
import {westPoint} from './westResidencesPlan.js'

// The deeper courts share the same wall spans and shell handoff. A kit
// can supply a finished shell or an assembly of pitches to be merged.
export function laneBlocks(scene,art,low,solid,multiDraw,{name,lots,walls,kit:makeKit}){
  const root=new Group(),kits=new Map(),contacts=[],rows=[],parts=[],lamps=[]
  const distant=new MeshLambertMaterial({name:name.split('·')[0]+'·远景',vertexColors:true})
  root.name=name
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  function prepare(kit){
    const mesh=new Mesh(mergeRigid(kit.shell.children),distant)
    mesh.receiveShadow=true
    kit.shell.clear().add(mesh)
    return kit
  }
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
  function mount(kit,id,x,z,yaw,r,scale=1){
    west=Math.min(west,x-r)
    east=Math.max(east,x+r)
    north=Math.min(north,z-r)
    south=Math.max(south,z+r)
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
  for(const l of lots){
    const {x,z,id,prototype,yaw,roof}=l,y=datum(x,z)
    if(!kits.has(prototype)){
      if(prototype.startsWith('west-residences/'))kits.set(prototype,westResidenceKit(art,l))
      else{
        const kit=makeKit(art,l)
        kits.set(prototype,prototype.startsWith('bamboo-ward/')?kit:prepare(kit))
      }
    }
    const kit=kits.get(prototype)
    mount(kit,id,x,z,yaw,Math.hypot(roof.hw,roof.hd,l.h+roof.rise-3))
    for(const group of [kit.body,kit.detail])for(const [u,h,v,size] of group.userData.lamps??[]){
      const [a,b]=westPoint(l,u,v)
      lamps.push([a,y+h,b,size])
    }
    for(const [u,v,w,d,h,min=0,cap] of kit.contacts){
      const [a,b]=westPoint(l,u,v),side=!!(l.side%2)
      contacts.push({owner:id,x:a,z:b,w:(side?d:w)/2,d:(side?w:d)/2,h,min,
        shift:y-datum(a,b),roof:cap&&{...cap,side}})
    }
  }
  const firstWall=rows.length
  const wall=walls.length&&prepare(lanternWardWallKit(art))
  for(const line of walls){
    const [x,z,a,b]=line,len=Math.hypot(a-x,b-z),n=Math.ceil(len/6)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      mount(wall,line.id,x+(a-x)*t,z+(b-z)*t,-Math.atan2(b-z,a-x),5,len/n)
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
    if(x<west-range||x>east+range||z<north-range||z>south+range){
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
