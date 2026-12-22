import {Group,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {packBlocks} from './blockBatches.js'
import {mergeRigid} from './mergeRigid.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {banquetWardLots,banquetWardWalls,banquetPoint,courtPieces} from './banquetWardPlan.js'
import {banquetWardKit,courtKit,pavedRuns} from './banquetWardKits.js'
import {scrollWallKit} from './scrollEstateKits.js'

export * from './banquetWardPlan.js'

export function banquetWard(scene,art,low,solid,multiDraw=false){
  const root=new Group(),rows=[],records=[],contacts=[],lamps=[]
  root.name='潘楼东街·宴栈与厨院'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)
  const distant=new MeshLambertMaterial({name:'宴栈·远厢',vertexColors:true})

  function mount(l,kit){
    const shell=new Mesh(mergeRigid(kit.shell.children),distant)
    shell.receiveShadow=true
    kit.shell.clear().add(shell)
    const {id,x,z,side}=l,y=datum(x,z),swap=side%2
    const row={id,x,z,y,r:Math.hypot(l.w/2+1.25,(l.roof?.hd??l.d/2)+.55,l.h+(l.roof?.rise??0)-1)}
    rows.push(row)
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts){
      const [a,b]=banquetPoint(l,u,v)
      // Open collars are queried in world axes, pitches in local axes.
      const profile=swap&&roof?.collar
        ?{...roof,hw:roof.hd,hd:roof.hw,collar:roof.collar.slice().reverse()}
        :roof&&{...roof,side:!!swap}
      contacts.push({owner:id,x:a,z:b,w:(swap?d:w)/2,d:(swap?w:d)/2,h,min,
        shift:y-datum(a,b),roof:profile})
    }
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      for(const [u,h,v,size] of source.userData.lamps??[]){
        const [a,b]=banquetPoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=source.children.slice().map(mesh=>{
        mesh.name=source.name+'·'+mesh.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=l.yaw
        mesh.updateMatrix()
        mesh.matrixAutoUpdate=false
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        if(mesh.material.userData.depthMaterial)mesh.customDepthMaterial=mesh.material.userData.depthMaterial
        const record={mesh,triangles:mesh.geometry.index.count/3}
        root.add(mesh)
        records.push(record)
        return record
      })
    }
  }
  for(const lot of banquetWardLots)mount(lot,banquetWardKit(art,lot))
  for(const line of banquetWardWalls){
    const [x,z,a,b]=line,{id,side}=line,w=Math.hypot(x-a,z-b),h=2.14,pierced=w>2.4
    mount({id,side,x:(x+a)/2,z:(z+b)/2,w,d:.6,h,yaw:side*Math.PI/2},scrollWallKit(art,w,h,pierced))
  }
  for(const piece of courtPieces)mount(piece,courtKit(art,piece))
  for(const [line,kit] of pavedRuns(art))mount(line,kit)
  solid.push(...contacts)
  packBlocks(records,multiDraw)

  const view=wardView(),anchor=new Vector3()
  let previousZoom,revision
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x-240)>range+155||Math.abs(p.z+120)>range+68){root.visible=false;return}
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
