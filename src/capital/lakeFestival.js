import {Color,DynamicDrawUsage,Group,InstancedMesh,Object3D,Vector3} from 'three'
import {gardenModule} from './gardenKits.js'
import {lotusModel,lotusNames} from './lotusBeds.js'
import {publishWard,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {marks,stands,floats,guards,festivalLotus,festivalWater} from './lakeFestivalPlan.js'
import {markBoat,silkStand,smallKit} from './lakeFestivalKits.js'

function phase(year){
  const {x=0,y=0,z=0}=year?.weights??{}
  return z>=.5?'winter':x>=.5?'spring':y>=.5?'summer':'autumn'
}

export function lakeFestival(scene,art,plants,low,solid){
  const root=new Group(),contacts=[],actors=[],batches=[],kits={}
  root.name='金明池·双标竞渡'
  root.visible=false
  scene.add(root)
  for(const o of [...marks,...stands]){
    const afloat=!o.bays
    const [body,detail]=afloat?markBoat(art,o):silkStand(art,o,contacts)
    const frame=new Group()
    frame.name=body.name
    frame.position.set(o.x,afloat?festivalWater:0,o.z)
    frame.add(body,detail)
    for(const part of detail.children){
      part.castShadow=false
      part.layers.set(1)
    }
    for(const mesh of body.children)if(mesh.geometry.attributes.windBind){
      mesh.geometry.computeBoundingSphere()
      mesh.geometry.boundingSphere.radius+=1.4
    }
    root.add(frame)
    actors.push({frame,detail,o,afloat})
  }
  solid.push(...contacts)

  function pair(key,make,material,count){
    kits[key]=[true,false].map(fine=>{
      const mesh=new InstancedMesh(make(fine),material,count)
      mesh.name=root.name+'/'+key+'/'+(fine?'近':'远')
      mesh.visible=false
      mesh.receiveShadow=true
      mesh.count=0
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      if(material===art.vine)mesh.layers.set(1)
      streamedRigid.add(mesh)
      batches.push(mesh)
      root.add(mesh)
      return mesh
    })
  }
  const lotus=festivalLotus()
  for(const key of Object.keys(lotusNames))
    pair(key,fine=>gardenModule(art,key,fine).children[0].geometry,art.vine,lotus.length)
  for(const key of ['护桩','朱标','青标'])
    pair(key,fine=>smallKit(art,key==='护桩',key==='朱标',fine),art.wood,floats.length)
  const sites=[...guards.map(o=>({...o,key:'护桩'})),...floats.map(o=>({...o,key:o.red?'朱标':'青标'})),...lotus]
  const eye=new Vector3(),pose=new Object3D(),tint=new Color(),view=wardView()
  let revision,focus,season
  function cull(p,zoom=1,year,camera){
    const k=Math.min(1.55,zoom),next=phase(year)
    const range=(low?219:346)*k
    if(p.x< -4314-range||p.x> -3767+range||Math.abs(p.z+30)>34+range){
      root.visible=false
      return
    }
    const moved=!root.visible||focus!==k||eye.distanceToSquared(p)>1.44
    const v=view.sync(camera,null,'',moved)
    if(!moved&&v===revision&&season===next)return
    revision=v
    focus=k
    season=next
    eye.copy(p)
    root.visible=false
    for(const {frame,detail,o,afloat} of actors){
      const d=Math.hypot(p.x-o.x,p.z-o.z,p.y-2)
      frame.visible=d<range*(afloat?1:.72)&&view.inView(o.x,o.z,d,11)
      detail.visible=frame.visible&&d<(low?36:62)*k
      if(frame.visible)root.visible=true
    }
    for(const mesh of batches)mesh.count=0
    for(const o of sites){
      const d=Math.hypot(p.x-o.x,p.z-o.z,p.y-festivalWater)
      if(d>k*(o.key?(low?92:146):(low?63:109))||!view.inView(o.x,o.z,d,3,true))continue
      const key=o.key??lotusModel(o,season)
      if(!key)continue
      o.fine=d<(low?16:28)*k+(o.fine?1.6:0)
      const mesh=kits[key][o.fine?0:1]
      pose.position.set(o.x,festivalWater,o.z)
      pose.rotation.y=o.yaw??0
      if(o.key)pose.scale.setScalar(1)
      else{
        const {size,tone}=o
        if(season==='spring')pose.scale.set(.77*size,.62*size,.77*size)
        else pose.scale.setScalar(size)
        mesh.setColorAt(mesh.count,tint.setRGB(tone,.91*tone+.09,1.157-.16*tone))
      }
      pose.updateMatrix()
      mesh.setMatrixAt(mesh.count++,pose.matrix)
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0
      if(mesh.visible){
        publishWard(mesh)
        root.visible=true
      }
    }
  }

  // Use absolute scene time so a long trip away never creates a large
  // integration step. Ropes keep both moored vessels on station.
  function update(elapsed){
    if(!root.visible)return
    for(const {frame,afloat,o} of actors)if(afloat&&frame.visible){
      const phase=elapsed*1.43+o.x
      frame.position.y=festivalWater+.035*Math.sin(phase)
      frame.rotation.x=.009*Math.sin(phase*1.21)
      frame.rotation.z=.005*Math.cos(phase*.93)
    }
  }
  return {root,cull,update,contacts}
}
