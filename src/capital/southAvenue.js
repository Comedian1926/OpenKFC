import {Group,InstancedMesh,Matrix4} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {datum} from './relief.js'
import {southAvenueTypes,southAvenueLots,southAvenueWalls,southAvenueDaylight} from './southAvenuePlan.js'
import {southAvenueKit} from './southAvenueRooms.js'

export {southAvenueKit}
export * from './southAvenuePlan.js'

// All landings and steps are level relative to the same foundation. The
// travel index measures each contact relative to terrain under its centre.
function install(lot,kit,solid,lamps){
  const {x,z}=lot,y=datum(x,z),[c,s]=facing(lot)
  for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
    const a=x+c*u+s*v,b=z-s*u+c*v
    solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),
      roof:roof&&{...roof,side:!!s}})
  }
  for(const group of [kit.body,kit.detail]){
    for(const [u,h,v,size] of group.userData.lamps??[])
      lamps.push([x+c*u+s*v,y+h,z-s*u+c*v,size])
  }
  return {x,z,y,level:0,matrix:new Matrix4().makeRotationY(yawOf(lot)).setPosition(x,y,z)}
}

function instances(root,source,count,level){
  const group=new Group()
  group.name='south-avenue/'+source.name
  for(const part of source.children){
    const mesh=new InstancedMesh(part.geometry,part.material,count)
    mesh.count=0
    mesh.castShadow=level===2&&part.castShadow
    mesh.receiveShadow=true
    if(part.material.userData.depthMaterial)mesh.customDepthMaterial=part.material.userData.depthMaterial
    if(level===3)mesh.layers.set(1)
    group.add(mesh)
  }
  group.visible=false
  root.add(group)
  return group
}

// Rebuild a material's instance list only when an address crosses a
// distance boundary. Shell, joinery and goods share the address transform.
function publish(group,rows,level){
  let count=0
  for(const row of rows){
    if(level===1?row.level!==1:row.level<level)continue
    for(const mesh of group.children)mesh.setMatrixAt(count,row.matrix)
    count++
  }
  group.visible=count>0
  for(const mesh of group.children){
    mesh.count=count
    if(count){
      mesh.instanceMatrix.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
}

function yardWalls(root,art,solid){
  const walls=[]
  for(const [x,z,a,b] of southAvenueWalls){
    const m=meshWriter(art),len=Math.hypot(x-a,z-b),u=(x+a)/2,v=(z+b)/2
    m.box(0,.94,0,len,2.18,.31,0xcab996,'lime')
    m.box(0,.16,0,len,.62,.42,0x817869,'stone')
    for(const s of [-1,1])m.beam([0,2.04,s*.36],[0,2.21,0],len+.08,.11,0x636965,'tiles',true)
    const wall=m.finish('南街院墙')
    wall.rotation.y=x===a?Math.PI/2:0
    wall.position.set(u,datum(u,v),v)
    wall.visible=false
    walls.push(wall)
    root.add(wall)
    solid.push({x:u,z:v,w:x===a?.21:len/2,d:x===a?len/2:.21,h:2.26,min:0})
  }
  return walls
}

// Call after dressMarketPorches so the archived shop lettering UVs have
// already been replayed. One set of world-space lamps serves every LOD.
export function buildSouthAvenue(scene,art,low,solid,fixtures){
  const collect=fixtures?.collect(solid,scene)
  const root=new Group(),lamps=[],batches=[]
  root.name='南门大街·南市'
  root.userData.lamps=lamps
  for(const use of Object.keys(southAvenueTypes)){
    const lots=southAvenueLots.filter(l=>l.use===use)
    if(!lots.length)continue
    const kit=southAvenueKit(art,lots[0])
    const rows=lots.map(lot=>install(lot,kit,solid,lamps))
    const groups=[kit.shell,kit.body,kit.detail].map((g,i)=>instances(root,g,rows.length,i+1))
    batches.push({groups,rows})
  }
  const walls=yardWalls(root,art,solid)
  scene.add(root)
  collect?.()
  if(fixtures)southAvenueDaylight(fixtures)
  return (p,zoom=1)=>{
    const scale=Math.max(.85,Math.min(zoom,2)),height=p.y??0
    const near=(low?28:46)*scale,middle=(low?76:114)*scale
    const far=(low?410:620)*scale+Math.max(0,height-30)
    for(const {groups,rows} of batches){
      let changed=false
      for(const row of rows){
        const d=Math.hypot(p.x-row.x,p.z-row.z,height-row.y-3)
        const level=d<near+(row.level===3?5:0)?3:d<middle+(row.level>=2?8:0)?2:
          d<far+(row.level?12:0)?1:0
        if(level===row.level)continue
        row.level=level
        changed=true
      }
      if(changed)for(let i=0;i<3;i++)publish(groups[i],rows,i+1)
    }
    for(const wall of walls){
      const {x,z}=wall.position
      wall.visible=Math.hypot(x-p.x,z-p.z,height)<middle*1.45+(wall.visible?8:0)
    }
  }
}
