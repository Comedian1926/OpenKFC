import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {mergeRigid} from './mergeRigid.js'
import {packBlocks} from './blockBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {southPassageLots,southPassageWalls,southPassagePoint} from './southPassagePlan.js'
import {southPassageKit} from './southPassageKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'

export * from './southPassagePlan.js'

// Each range has its own joinery, openings and fittings. Pack immutable
// transforms by material, retaining one visibility gate per source part.
export function southPassage(scene,art,low,solid,multiDraw=false){
  // The city weather pass binds these three materials to growingYear.
  // Keep the branches and the stone pots visible throughout winter.
  const materials={...art}
  for(const kind of ['flower','summergreen','fruit']){
    const material=art.leaf.clone()
    material.name='夹市盆景·'+kind
    material.userData.orchard=kind
    materials[kind]=material
  }
  const kits=new Map(),root=new Group(),lamps=[],contacts=[],rows=[],records=[]
  root.name='朱雀门·穿堂夹市'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)

  // A single vertex-coloured skyline pass per distant house or wall.
  // The original roof, post and opening silhouettes survive this merge.
  const distant=new MeshLambertMaterial({name:'夹市·远厢',vertexColors:true})
  function prepare(kit){
    const {shell}=kit
    const mesh=new Mesh(mergeRigid(shell.children),distant)
    mesh.name=distant.name
    mesh.receiveShadow=true
    shell.clear().add(mesh)
    return kit
  }
  function mount(l,kit,scale=1){
    const {id,x,z}=l,y=datum(x,z),swap=l.side%2
    const row={id,x,z,y,r:Math.hypot(l.w/2+1,l.d/2+1,(l.h??3)+(l.rise??0)-2),tier:undefined}
    rows.push(row)
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts??[]){
      const [a,b]=southPassagePoint(l,u,v)
      // The travel controller checks both ceiling and collar in world XZ.
      const profile=swap&&roof?.collar
        ?{...roof,hw:roof.hd,hd:roof.hw,collar:roof.collar.slice().reverse()}
        :roof&&{...roof,side:!!swap}
      contacts.push({owner:id,x:a,z:b,w:(swap?d:w)/2,d:(swap?w:d)/2,h,min,
        shift:y-datum(a,b),roof:profile})
    }
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      if(!source)continue
      for(const [u,h,v,size] of source.userData.lamps??[]){
        const [a,b]=southPassagePoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=source.children.map(part=>{
        const mesh=part.clone()
        mesh.name=source.name+'·'+part.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=l.yaw
        mesh.scale.x=scale
        mesh.updateMatrix()
        mesh.matrixAutoUpdate=false
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        if(mesh.material.userData.depthMaterial)mesh.customDepthMaterial=mesh.material.userData.depthMaterial
        root.add(mesh)
        const record={mesh,triangles:mesh.geometry.index.count/3}
        records.push(record)
        return record
      })
    }
  }
  for(const l of southPassageLots){
    if(!kits.has(l.prototype))kits.set(l.prototype,prepare(southPassageKit(materials,l)))
    mount(l,kits.get(l.prototype))
  }
  const wall=prepare(lanternWardWallKit(art))
  for(const line of southPassageWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/9),yaw=-Math.atan2(b-z,a-x)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      mount({id:line.id,x:x+(a-x)*t,z:z+(b-z)*t,w:len/n,d:.52,yaw},wall,len/n)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,axis:[(a-x)/len,(b-z)/len],w:len/2,d:.22,h:2.26,min:0})
  }
  solid.push(...contacts)
  packBlocks(records,multiDraw)

  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x+110)>range+750||Math.abs(p.z-860)>range+330){root.visible=false;return}
    const focus=Math.min(1.7,Math.max(.85,zoom))
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&lastView===revision)return
    lastView=revision
    lastZoom=focus
    anchor.copy(p)
    let active=false
    for(const row of rows){
      const {x,y,z,r,tier}=row
      if(tier===3&&Math.abs(p.x-x)>range+r)continue
      const dist=Math.hypot(x-p.x,z-p.z,y+3-p.y),edge=dist-r
      const next=edge>range||!view.inView(x,z,dist,r)?3:
        edge<(low?14:22)*focus+(tier===0?3:0)?0:
        edge<(low?50:72)*focus+(tier<=1?6:0)?1:2
      if(next!==3)active=true
      if(next===tier)continue
      row.tier=next
      for(const {mesh} of row.body)mesh.visible=next<2
      for(const {mesh} of row.detail??[])mesh.visible=next===0
      for(const {mesh} of row.shell)mesh.visible=next===2
    }
    root.visible=active
  }
  return {root,cull,contacts,rows}
}
