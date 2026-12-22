import {Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {walls} from './survey.js'
import {westMoatPlanting} from './westMoatPlan.js'
import {westMoatKits} from './westMoatKits.js'

export {westMoatWalks} from './westMoatPlan.js'

const hues={
  spring:[.94,1.26,.81,.58],summer:[.82,1.13,.95,1],
  autumn:[1.18,.97,.79,.94],winter:[1.34,.85,.63,.66]
}
function phase(year,last){
  if(!year)return last
  const {x,y,z}=year.weights
  const w=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return w>=.5?year.key:last
}

// The dry plants are flexible shoots. Rigid repairs stay below the cap,
// inside the old water cut. Never register a new obstacle or deck.
export function westMoat(scene,art,plants,low,solid){
  const root=new Group(),cells=new Map(),batches={},identity=new Matrix4()
  root.name='西濠·编竹与柳汊'
  root.visible=false
  scene.add(root)
  const leaves=plants.tree('willow',1,3).children[1].material
  for(const [kind,levels] of Object.entries(westMoatKits(art,leaves))){
    batches[kind]=levels.map((parts,tier)=>{
      const meshes=parts.map(({geometry,material})=>{
        const m=new InstancedMesh(geometry,material,tier?32:12)
        m.name=[root.name,kind,tier,material.name].join('/')
        m.layers.set(1)
        m.castShadow=!tier&&(kind==='stool'||kind==='whip'||kind==='foxtail'||material===art.wood)
        m.receiveShadow=true
        m.customDepthMaterial=material.userData.depthMaterial
        m.instanceMatrix.setUsage(DynamicDrawUsage)
        m.visible=false
        m.count=0
        streamedRigid.add(m)
        root.add(m)
        return m
      })
      linkWardParts(meshes.map(m=>[m,identity]))
      return meshes
    })
  }
  const wall=walls.find(w=>!w.ring&&w.edge===3)
  let north=Infinity,south=-Infinity
  for(const o of westMoatPlanting()){
    north=Math.min(north,o.z)
    south=Math.max(south,o.z)
    const key=Math.floor(o.z/48)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(o)
  }
  const view=wardView(),anchor=new Vector3(),eye=new Vector3(),tint=new Color()
  let season='autumn',revision,focus
  function cull(p,zoom=1,year,camera){
    const scale=Math.max(.8,Math.min(1.55,zoom)),range=(low?115:184)*scale
    const offset=(p.x-wall.x)*wall.v-(p.z-wall.z)*wall.u
    if(Math.abs(offset-38)>range+36||p.z<north-range||p.z>south+range||Math.abs(p.y)>range+12){
      root.visible=false
      return
    }
    eye.set(p.x,p.y??0,p.z)
    const next=phase(year,season)
    const moved=!root.visible||focus!==scale||anchor.distanceToSquared(eye)>=2.25
    const rev=view.sync(camera,null,'',moved)
    if(!moved&&rev===revision&&next===season)return
    season=next
    revision=rev
    focus=scale
    anchor.copy(eye)
    const [r,g,b,growth]=hues[season]
    for(const m of root.children)m.count=0
    for(let i=Math.floor((p.z-range)/48);i<=Math.floor((p.z+range)/48);i++){
      const cell=cells.get(i)
      if(!cell)continue
      for(const o of cell){
        const {kind,x,y,z,width,height,depth,tone}=o
        const herb=kind==='grass'||kind==='foxtail',willow=kind==='stool'||kind==='whip'
        if(herb&&(season==='winter'&&o.age<.57||season==='spring'&&kind==='foxtail'&&o.age<.73))continue
        const d=Math.hypot(x-p.x,y-eye.y,z-p.z)
        if(d>range*(herb?.39:willow?1:.82)||!view.inView(x,z,d,herb?2:willow?5:10,!willow))continue
        const limit=herb?(low?9:15):(low?15:24)
        o.tier=d<scale*(limit+(o.tier===0?1.5:0))?0:1
        if(!o.matrix){
          o.matrix=new Matrix4().makeRotationY(o.yaw).scale({x:width,y:height,z:depth}).setPosition(x,y,z)
          if(o.rise!==undefined)o.matrix.elements[1]=o.rise
        }
        if(herb){
          o.matrix.elements[5]=height*growth
          tint.setRGB(tone*r,(.28+.72*tone)*g,b)
        }else if(willow)tint.setRGB(tone,.84+.16*tone,1.18-.18*tone)
        else tint.setScalar(tone)
        for(const m of batches[kind][o.tier]){
          if(m.material===leaves&&season==='winter')continue
          reserveInstances(m)
          m.setMatrixAt(m.count,o.matrix)
          m.setColorAt(m.count++,tint)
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
