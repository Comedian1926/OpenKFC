import {MathUtils,Mesh,MeshBasicMaterial} from 'three'
import {shadowPlayCutouts} from './shadowPlayCutouts.js'
import {shadowPlayRig} from './shadowPlayRig.js'

// B57 M37 also contains small props at the ticket stall. Find the actual
// street-facing panel, not the bounds or tiled UVs of the whole material.
function screen(model,slot){
  let panel
  model.traverse(o=>{
    if(o.material?.name!==slot)return
    const {position:p,normal:n}=o.geometry.attributes
    let corners=0,z
    for(let i=0;i<p.count;i++){
      if(n.getZ(i)<.999||Math.abs(p.getZ(i)+2.8205)>.0001)continue
      const u=p.getX(i)-2.25,v=p.getY(i)-1.55
      if(Math.abs(Math.abs(u)-2.785)>.0001||Math.abs(Math.abs(v)-.912)>.0001)continue
      corners|=1<<((u>0?1:0)+(v>0?2:0))
      z=p.getZ(i)
    }
    if(corners===15)panel={silk:o,z}
  })
  return panel
}

function mount(model,panel){
  const rig=shadowPlayRig()
  const {geometry,project}=shadowPlayCutouts(rig)
  // A front-only film 0.4 mm above the backing, biased by a few depth
  // units at street distance. Keep the wood, ties and people as occluders.
  const material=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetUnits:-4})
  const mesh=new Mesh(geometry,material)
  mesh.name='汴水饲鹭'
  mesh.position.set(0,.64,panel.z+.0004)
  mesh.raycast=()=>{}
  panel.silk.add(mesh)
  let last=-1
  function show(t,opacity){
    mesh.visible=true
    material.opacity=opacity
    const frame=Math.floor(t*30)
    if(last===frame)return
    last=frame
    rig.pose(frame/30)
    project()
  }
  function dispose(){
    mesh.removeFromParent()
    geometry.dispose()
    material.dispose()
  }
  return {mesh,model,show,dispose}
}

// Call once per camera cull, after workshops.update, even while stationary.
// The stream retains the old model during a pending or failed replacement.
// Its 'removed' event precedes resource disposal and also runs on pagehide.
export function shadowPlay(workshops){
  const {root,entrances}=workshops,door=entrances.get('B57')
  let current
  function dispose(){
    if(!current)return
    current.model.removeEventListener('removed',dispose)
    current.dispose()
    current=null
  }
  function update(elapsed,eye,zoom,hour,climate){
    if(current)current.mesh.visible=false
    if(!door||!root.parent||!root.visible||(hour!==1&&hour!==2))return
    const wet=Math.max(climate.x,climate.y)
    if(wet>.2)return
    const t=elapsed%16
    if(t<=0||t>=14.8)return
    // The B57 door is at local (-1.5,0,0), facing west.
    const dx=door.x+2.8205-eye.x,dy=door.y+1.55-eye.y,dz=door.z+3.75-eye.z
    if(dx<=.07)return
    const distance=Math.sqrt(dx*dx+dy*dy+dz*dz)/MathUtils.clamp(zoom,1,1.5)
    if(distance>=54)return
    if(!current){
      const page=root.children.find(o=>o.name===door.page)
      const model=page?.children.find(o=>o.name==='B57/model.glb'||o.name==='B57/lod1.glb')
      if(!model)return
      const panel=screen(model,model.name==='B57/model.glb'?'M37-0':'M37-1')
      if(!panel)return
      current=mount(model,panel)
      model.addEventListener('removed',dispose)
    }
    const {model,mesh}=current
    if(!model.visible||!model.parent?.visible||!mesh.parent.visible)return
    const fade=MathUtils.smoothstep(t,0,.65)*(1-MathUtils.smoothstep(t,13.82,14.8))
    const strength=(hour===2?1:.88)*(1-MathUtils.smoothstep(distance,40,54))
    current.show(t,fade*strength)
    return mesh
  }
  return {update,dispose}
}
