import {Box3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {courtPlantingPlan} from './courtPlantingPlan.js'
import {courtPlantingKits} from './courtPlantingKits.js'
import {linkWardParts,publishWard,streamedRigid,reserveInstances} from './instanceRoom.js'
import {wardView} from './wardView.js'

const ranges={plum:[18,44,86,168],bamboo:[21,177],chrys:[14,73],herbs:[12,52],iris:[13,67],shade:[24]}
const hues={spring:[.91,1.18,.82],summer:[.79,1.08,.86],autumn:[1,.99,.92],winter:[1.15,.86,.73]}
function phase(year,last){
  if(!year)return last
  const {key,weights:{x,y,z}}=year
  return (key==='spring'?x:key==='summer'?y:key==='winter'?z:1-x-y-z)>=.5?key:last
}

// Only visual instances. The accepted addresses are checked offline against
// the complete fixed survey, streamed lots and routes. Never register them
// as obstacles or force a page into the player's cache.
export function courtPlanting(scene,art,plants,low,solid){
  const root=new Group(),cells=new Map(),kits={},identity=new Matrix4()
  root.name='锦巷至村院·檐前花木'
  root.visible=false
  scene.add(root)
  for(const [kind,levels] of Object.entries(courtPlantingKits(art,plants))){
    kits[kind]=levels.map((parts,tier)=>{
      const meshes=parts.map(({geometry,material,userData})=>{
        const mesh=new InstancedMesh(geometry,material,kind==='iris'?64:16)
        mesh.name='庭植/'+kind+'/'+tier+'/'+material.name
        mesh.userData={plantIds:[],season:userData?.season}
        mesh.layers.set(1)
        mesh.visible=false
        mesh.count=0
        mesh.receiveShadow=true
        mesh.castShadow=tier===0&&kind!=='shade'&&kind!=='iris'||kind==='plum'&&tier===1
        mesh.customDepthMaterial=material.userData.depthMaterial
        mesh.instanceMatrix.setUsage(DynamicDrawUsage)
        streamedRigid.add(mesh)
        root.add(mesh)
        return mesh
      })
      linkWardParts(meshes.map(mesh=>[mesh,identity]))
      return meshes
    })
  }
  const point=new Vector3(),anchor=new Vector3(),view=wardView()
  for(const t of courtPlantingPlan()){
    const {x,y,z,yaw,width,height}=t,key=Math.floor(x/64)*1024+Math.floor(z/64)
    if(!cells.has(key))cells.set(key,{box:new Box3(),items:[]})
    const cell=cells.get(key)
    cell.box.expandByPoint(point.set(x,y,z))
    t.matrix=new Matrix4().makeRotationY(yaw).scale({x:width,y:height,z:width}).setPosition(point)
    cell.items.push(t)
  }
  const color=new Color()
  let focus,revision,season='autumn'
  function cull(p,zoom=1,year,camera){
    point.set(p.x,p.y??0,p.z)
    const scale=Math.max(.85,Math.min(1.6,zoom))*(low?.68:1)
    const moved=focus!==scale||anchor.distanceToSquared(point)>2.25
    const rev=view.sync(camera,null,'',moved),next=phase(year,season)
    if(!moved&&revision===rev&&season===next)return
    focus=scale
    anchor.copy(point)
    revision=rev
    season=next
    for(const mesh of root.children){
      mesh.count=0
      mesh.userData.plantIds.length=0
    }
    for(const cell of cells.values()){
      if(cell.box.distanceToPoint(point)>180*scale)continue
      for(const t of cell.items){
        const {kind,x,z,y,tone}=t,limits=ranges[kind]
        const d=Math.hypot(point.x-x,point.y-y,point.z-z)
        if(d>scale*limits.at(-1)||!view.inView(x,z,d,5,d>32))continue
        let tier=0
        while(tier<limits.length-1&&d>scale*(limits[tier]+(t.tier<=tier?1.4:0)))tier++
        t.tier=tier
        for(const mesh of kits[kind][tier]){
          const when=mesh.userData.season
          if(when==='summergreen'?season!=='summer'&&season!=='autumn':when&&when!==season)continue
          color.setRGB(tone,.84+.16*tone,1.19-.21*tone)
          if(!when&&mesh.material===art.vine){
            const [r,g,b]=hues[season]
            color.setRGB(r*tone,g*(.42+.58*tone),b)
          }
          reserveInstances(mesh)
          mesh.userData.plantIds.push(t.id)
          mesh.setMatrixAt(mesh.count,t.matrix)
          mesh.setColorAt(mesh.count++,color)
        }
      }
    }
    root.visible=false
    for(const mesh of root.children){
      mesh.visible=mesh.count>0
      if(mesh.visible){
        publishWard(mesh)
        root.visible=true
      }
    }
  }
  return {root,cull}
}
