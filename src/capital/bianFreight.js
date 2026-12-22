import {DynamicDrawUsage,Group,InstancedMesh,Matrix4} from 'three'
import {datum} from './relief.js'
import {wardView} from './wardView.js'
import {compactStatic} from './staticStreams.js'
import {linkWardParts,publishWard,streamedRigid} from './instanceRoom.js'
import {freightSites} from './bianFreightPlan.js'
import {freightKit} from './bianFreightKits.js'

export function bianFreight(scene,art,low,solid){
  const root=new Group(),view=wardView(),models=new Map(),contacts=[],meshes=[]
  root.name='汴河中段·分货埠'
  root.visible=false
  scene.add(root)
  const sites=freightSites.map(({id,x,z,axis,point,yaw,parts})=>{
    const y=datum(x,z)
    const pieces=parts.map(([kind,s,h,t])=>{
      if(!models.has(kind))models.set(kind,{kit:freightKit(art,kind),count:0})
      const model=models.get(kind),[a,b]=point(s,t)
      model.count++
      for(const [dx,dz,w,d,top,bottom] of model.kit.blocks){
        const [x,z]=point(s+dx,t+dz)
        contacts.push({owner:id,x,z,w:w/2,d:d/2,min:bottom+h,h:top+h,axis,shift:y-datum(x,z)})
      }
      return {model,matrix:new Matrix4().makeRotationY(yaw).setPosition(a,y+h,b)}
    })
    return {x,y,z,pieces,tier:3}
  })
  solid.push(...contacts)
  for(const model of models.values())for(const tier of ['body','detail','shell']){
    const group=model.kit[tier],rigid=[]
    model[tier]=group.children.map(o=>{
      compactStatic(o.geometry)
      const mesh=new InstancedMesh(o.geometry,o.material,model.count)
      mesh.name=root.name+'/'+group.name+'/'+o.name
      mesh.castShadow=tier==='body'
      mesh.receiveShadow=o.material!==art.contact
      if(tier==='detail')mesh.layers.set(1)
      mesh.visible=false
      mesh.count=0
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      streamedRigid.add(mesh)
      rigid.push([mesh,o.matrix])
      root.add(mesh)
      meshes.push(mesh)
      return mesh
    })
    linkWardParts(rigid)
  }
  let lastX,lastY,lastZ,lastFocus,lastView
  function cull(p,zoom=1,camera){
    const focus=Math.min(1.8,Math.max(.85,zoom)),range=(low?154:235)*focus
    if(p.x<470-range||p.x>2720+range||p.z<250-range||p.z>480+range){
      root.visible=false
      return
    }
    const y=p.y??0
    const moved=!root.visible||focus!==lastFocus||(p.x-lastX)**2+(y-lastY)**2+(p.z-lastZ)**2>=1
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&revision===lastView)return
    lastX=p.x;lastY=y;lastZ=p.z;lastFocus=focus;lastView=revision
    root.visible=false
    for(const mesh of meshes)mesh.count=0
    for(const site of sites){
      const {x,y,z,pieces,tier}=site,d=Math.hypot(p.x-x,(p.y??0)-y-1,p.z-z)
      if(d>range||!view.inView(x,z,d,7))continue
      root.visible=true
      site.tier=d<(low?26:43)*focus+(tier===0?4:0)?0:d<(low?66:103)*focus+(tier<=1?7:0)?1:2
      for(const {model,matrix} of pieces){
        for(const mesh of site.tier===2?model.shell:model.body)mesh.setMatrixAt(mesh.count++,matrix)
        if(site.tier===0)for(const mesh of model.detail)mesh.setMatrixAt(mesh.count++,matrix)
      }
    }
    for(const mesh of meshes){
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
  }
  return {root,cull,contacts}
}
