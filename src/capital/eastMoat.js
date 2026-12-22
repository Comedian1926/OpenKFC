import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {eastMoatPlanting} from './eastMoatPlan.js'
import {eastMoatKits} from './eastMoatKits.js'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {walls} from './survey.js'

export {eastMoatWalks} from './eastMoatPlan.js'

const hues={
  spring:[.92,1.26,.78,.65],summer:[.83,1.12,.94,1],
  autumn:[1.23,.94,.71,.92],winter:[1.36,.83,.57,.72]
}
function phase(year,last){
  if(!year)return last
  const {x,y,z}=year.weights
  const w=year.key==='winter'?z:year.key==='spring'?x:year.key==='summer'?y:1-x-y-z
  return w>=.5?year.key:last
}

// Only flexible stools on land. All masonry, fill and hurdles face the old
// cut, below the cap. The travel grid and the streamed tree list stay intact.
export function eastMoat(scene,art,plants,low,solid){
  const root=new Group(),cells=new Map(),kits={},identity=new Matrix4()
  root.name='东濠·编柳与蓼滩'
  root.visible=false
  scene.add(root)
  const leaves=plants.tree('willow',1,3).children[1].material
  for(const [kind,levels] of Object.entries(eastMoatKits(art,leaves))){
    kits[kind]=levels.map((parts,tier)=>{
      const meshes=parts.map(({geometry,material})=>{
        const mesh=new InstancedMesh(geometry,material,tier?32:12)
        mesh.name=root.name+'/'+kind+'/'+tier+'/'+material.name
        mesh.layers.set(1)
        mesh.castShadow=!tier&&(kind==='osier'||kind==='sedge'||material===art.wood)
        mesh.receiveShadow=true
        mesh.customDepthMaterial=material.userData.depthMaterial
        mesh.instanceMatrix.setUsage(DynamicDrawUsage)
        mesh.visible=false
        mesh.count=0
        streamedRigid.add(mesh)
        root.add(mesh)
        return mesh
      })
      linkWardParts(meshes.map(m=>[m,identity]))
      return meshes
    })
  }

  // The axis-aligned box of this diagonal reach includes a kilometre of
  // unrelated city. Reject that wedge before updating the camera frustum.
  const wall=walls.find(w=>w.ring===0&&w.edge===1)
  const point=new Vector3(),bounds=new Box3()
  function relative(p){
    const x=p.x-wall.x,z=p.z-wall.z
    return point.set(x*wall.v-z*wall.u,p.y??0,x*wall.u+z*wall.v)
  }
  for(const o of eastMoatPlanting()){
    const key=Math.floor(o.z/48)
    if(!cells.has(key))cells.set(key,{box:new Box3(),items:[]})
    const cell=cells.get(key)
    cell.items.push(o)
    cell.box.expandByPoint(point.set(o.x,o.y,o.z))
    bounds.expandByPoint(relative(o))
  }
  const anchor=new Vector3(),view=wardView(),color=new Color()
  let season='autumn',revision,focus
  function cull(p,zoom=1,year,camera){
    const scale=Math.max(.8,Math.min(1.55,zoom)),range=(low?118:191)*scale
    if(bounds.distanceToPoint(relative(p))>range+9){root.visible=false;return}
    point.set(p.x,p.y??0,p.z)
    const next=phase(year,season)
    const moved=!root.visible||focus!==scale||anchor.distanceToSquared(point)>=2.25
    const rev=view.sync(camera,null,'',moved)
    if(!moved&&rev===revision&&next===season)return
    season=next
    revision=rev
    focus=scale
    anchor.copy(point)
    const [r,g,b,growth]=hues[season]
    for(const m of root.children)m.count=0
    for(let i=Math.floor((p.z-range-9)/48);i<=Math.floor((p.z+range+9)/48);i++){
      const cell=cells.get(i)
      if(!cell||cell.box.distanceToPoint(point)>range+9)continue
      for(const o of cell.items){
        const {kind,x,y,z,width,height,depth,tone}=o
        const osier=kind==='osier',herb=!osier&&o.rise===undefined
        if(herb&&(season==='winter'&&(kind==='knotweed'||o.age<.49)||
            season==='spring'&&kind==='knotweed'&&o.age<.64))continue
        const d=Math.hypot(x-p.x,y-point.y,z-p.z)
        if(d>range*(osier?1:herb?.42:.77)||!view.inView(x,z,d,herb?2:osier?5:9,!osier))continue
        const limit=herb?(low?10:17):(low?16:27)
        o.tier=d<scale*(limit+(o.tier===0?1.5:0))?0:1
        if(!o.matrix){
          o.matrix=new Matrix4().makeRotationY(o.yaw).scale({x:width,y:height,z:depth}).setPosition(x,y,z)
          // Carry the surveyed longitudinal grade through both tiers.
          if(o.rise!==undefined)o.matrix.elements[1]=o.rise
        }
        if(herb)o.matrix.elements[5]=height*growth
        for(const m of kits[kind][o.tier]){
          if(m.material===leaves&&season==='winter')continue
          if(herb)color.setRGB(tone*r,(.29+.71*tone)*g,b)
          else if(osier)color.setRGB(tone,.82+.18*tone,1.18-.18*tone)
          else color.setScalar(tone)
          reserveInstances(m)
          m.setMatrixAt(m.count,o.matrix)
          m.setColorAt(m.count++,color)
        }
      }
    }
    root.visible=false
    for(const m of root.children){
      m.visible=m.count>0
      if(m.visible){
        publishWard(m)
        root.visible=true
      }
    }
  }
  return {root,cull}
}
