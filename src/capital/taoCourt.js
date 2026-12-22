import {Group,Vector3} from 'three'
import {packBlocks} from './blockBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {datum} from './relief.js'
import {yawOf} from './bearing.js'
import {taoCourtLots,taoCourtWalls,taoPoint} from './taoCourtPlan.js'
import {taoCourtKit} from './taoCourtKits.js'
import {lanternWardWallKit} from './lanternWardKits.js'

export * from './taoCourtPlan.js'

// Each range has its own joinery, openings and fittings. Pack immutable
// transforms by material, retaining one visibility gate per source part.
export function taoCourt(scene,art,low,solid,multiDraw=false){
  const kits=new Map(),root=new Group(),lamps=[],contacts=[],rows=[],records=[]
  root.name='新宋门里·上清宫外院与香药市'
  root.userData.lamps=lamps
  root.visible=false
  scene.add(root)

  function mount(l,kit,scale=1){
    const {id,x,z,side}=l,y=datum(x,z),turn=!!(side%2)
    const row={id,x,z,y,r:Math.hypot(l.w,l.d)/2+(l.levels===4?10:2),tier:undefined}
    rows.push(row)
    for(const [u,v,w,d,h,min=0,roof] of kit.contacts??[]){
      const [a,b]=taoPoint(l,u,v)
      contacts.push({owner:id,axis:l.axis,x:a,z:b,w:(turn?d:w)/2,d:(turn?w:d)/2,h,min,
        shift:y-datum(a,b),roof:roof&&{...roof,side:turn}})
    }
    for(const tier of ['body','detail','shell']){
      const source=kit[tier]
      if(!source)continue
      for(const [u,h,v,size] of source.userData.lamps??[]){
        const [a,b]=taoPoint(l,u,v)
        lamps.push([a,y+h,b,size])
      }
      row[tier]=source.children.map(part=>{
        const mesh=part.clone()
        mesh.name=source.name+'·'+part.name
        mesh.userData.owner=id
        mesh.position.set(x,y,z)
        mesh.rotation.y=yawOf(l)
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
  for(const l of taoCourtLots){
    if(!kits.has(l.prototype))kits.set(l.prototype,taoCourtKit(art,l))
    mount(l,kits.get(l.prototype))
  }
  const wall=lanternWardWallKit(art)
  for(const line of taoCourtWalls){
    const [x,z,a,b]=line,len=Math.hypot(x-a,z-b),n=Math.ceil(len/4.8),side=x===a?1:0
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      mount({id:line.id,x:x+(a-x)*t,z:z+(b-z)*t,w:len/n,d:.52,side},wall,len/n)
    }
    contacts.push({owner:line.id,x:(x+a)/2,z:(z+b)/2,w:side ? .22 : len/2,d:side?len/2:.22,h:2.3,min:0})
  }
  solid.push(...contacts)
  packBlocks(records,multiDraw)

  const view=wardView(),anchor=new Vector3()
  let lastZoom,lastView
  function cull(p,zoom=1,camera){
    const range=skylineRange(low,p.y)
    if(Math.abs(p.x-3250)>range+116||Math.abs(p.z+90)>range+73){root.visible=false;return}
    const focus=Math.min(1.7,Math.max(.85,zoom))
    const moved=!root.visible||focus!==lastZoom||anchor.distanceToSquared(p)>4
    const revision=view.sync(camera,null,'',moved)
    if(!moved&&lastView===revision)return
    lastView=revision
    lastZoom=focus
    anchor.copy(p)
    let active=false
    for(const row of rows){
      const {x,y,z,r,tier}=row,dist=Math.hypot(x-p.x,z-p.z,y+3-p.y),edge=dist-r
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
