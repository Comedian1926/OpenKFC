import {Group,Matrix4,InstancedMesh,DynamicDrawUsage} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {yawOf} from './bearing.js'
import {gateFairLots,gateFairTypes,gateFairWalls,fairPoint} from './gateFairPlan.js'
import {gateFairKit} from './gateFairKits.js'
import {wardKitLists} from './wardPacking.js'
import {linkWardParts,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'

// Short runs follow the grade. A single kit covers the brick foot,
// lime panel and coping. Avoid stretching long walls across a hillside.
function yardKit(art){
  const m=meshWriter(art)
  m.box(0,.18,0,1,.72,.4,0x847564,'stone')
  m.box(0,1.12,0,1,1.2,.27,0xceb892,'lime')
  m.box(0,1.73,0,1,.13,.51,0x696462,'stone')
  for(const s of [-1,1]){
    m.box(s*.48,1.14,0,.04,1.22,.31,0x764936)
    m.beam([0,1.79,s*.32],[0,1.97,0],1,.095,0x65706e,'tiles',true)
  }
  return {body:m.finish('候行场夹墙')}
}

function install(lot,kit,solid,lamps){
  const {x,z,id,side}=lot,y=datum(x,z)
  for(const [u,v,w,d,h,min,roof] of kit.contacts){
    const [a,b]=fairPoint(lot,u,v)
    solid.push({owner:id,x:a,z:b,w:(side%2?d:w)/2,d:(side%2?w:d)/2,
      h,min,shift:y-datum(a,b),roof:roof&&{...roof,side:!!(side%2)}})
  }
  for(const [u,h,v,size] of kit.detail.userData.lamps??[]){
    const [a,b]=fairPoint(lot,u,v)
    lamps.push([a,y+h,b,size])
  }
  return {x,z,y,level:0,matrix:new Matrix4().makeRotationY(yawOf(lot)).setPosition(x,y,z)}
}

function yardRows(solid){
  const rows=[]
  for(const [x,z,a,b] of gateFairWalls){
    const len=Math.hypot(a-x,b-z),n=Math.ceil(len/5),turn=x===a
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=x+(a-x)*t,v=z+(b-z)*t,y=datum(u,v)
      const matrix=new Matrix4().makeRotationY(turn?Math.PI/2:0)
      matrix.scale({x:len/n,y:1,z:1}).setPosition(u,y,v)
      rows.push({x:u,z:v,y,matrix,level:0})
    }
    solid.push({x:(x+a)/2,z:(z+b)/2,w:turn?.2:len/2,d:turn?len/2:.2,h:2.02,min:0})
  }
  return rows
}

// One matrix prefix per kit and tier, independent of page eviction. The
// optional renderer packer keeps wind-bound parts separate.
function layer(root,source,count,body,detail){
  const rigid=[],parts=[]
  for(const part of source.children){
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.name=source.name+'·'+part.name
    mesh.castShadow=body&&part.castShadow
    mesh.receiveShadow=true
    if(detail)mesh.layers.set(1)
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    if(!part.geometry.attributes.windBind&&!part.geometry.attributes.drop){
      streamedRigid.add(mesh)
      rigid.push([mesh,part.matrix])
    }
    mesh.count=0
    mesh.visible=false
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    root.add(mesh)
    parts.push(mesh)
  }
  linkWardParts(rigid)
  return parts
}

export function gateFair(scene,art,low,solid,multiDraw=false){
  const root=new Group(),lamps=[],view=wardView(),batches=[]
  root.name='卫州门·濠桥内外'
  root.userData={id:'gate-fair',lots:gateFairLots.map(l=>l.id),lamps}
  root.visible=false
  scene.add(root)
  function register(kit,rows){
    const layers=[]
    for(const key of ['body','detail','shell'])if(kit[key]){
      const parts=layer(root,kit[key],rows.length,key==='body',key==='detail')
      layers.push({key,parts})
    }
    batches.push({rows,layers,far:!!kit.shell})
  }
  for(const use of Object.keys(gateFairTypes)){
    const lots=gateFairLots.filter(l=>l.use===use)
    const kit=gateFairKit(art,lots[0])
    register(kit,lots.map(lot=>install(lot,kit,solid,lamps)))
  }
  register(yardKit(art),yardRows(solid))
  const {packed,append,publish}=wardKitLists(root,multiDraw)

  return (p,zoom=1,camera)=>{
    const y=p.y??0,range=skylineRange(low,y),scale=Math.min(1.75,Math.max(.85,zoom))
    if(Math.abs(p.x+900)>range+90||Math.abs(p.z+5175)>range+160){
      root.visible=false
      return
    }
    view.sync(camera)
    let changed=false,active=false
    for(const {rows,layers,far} of batches){
      let dirty=false
      for(const row of rows){
        const d=Math.hypot(row.x-p.x,row.y+3-y,row.z-p.z)
        const level=d>range+10||!view.inView(row.x,row.z,d,11)?0:
          d<(low?29:43)*scale+(row.level===3?5:0)?3:
          d<(low?68:96)*scale+(row.level>=2?8:0)?2:1
        if(level!==row.level)dirty=true
        if(level>1||level===1&&far)active=true
        row.level=level
      }
      if(dirty){
        changed=true
        for(const group of layers){
          for(const mesh of group.parts)mesh.count=0
          for(const row of rows){
            if(group.key==='shell'?row.level!==1:row.level<(group.key==='body'?2:3))continue
            for(const mesh of group.parts)append(mesh,row.matrix)
          }
          for(const mesh of group.parts){
            mesh.visible=mesh.count>0
            if(mesh.visible)publish(mesh)
          }
        }
      }
    }
    if(changed)packed?.flush()
    root.visible=active
  }
}
