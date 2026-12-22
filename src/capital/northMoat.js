import {Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {walls} from './survey.js'
import {northMoatPlanting} from './northMoatPlan.js'
import {northMoatKits} from './northMoatKits.js'

export {northMoatWalks} from './northMoatPlan.js'

const herbs={
  spring:[.86,1.2,.72,.59],summer:[.79,1.13,.92,1],
  autumn:[1.21,.98,.75,.94],winter:[1.31,.87,.67,.68]
}
function phase(year,last){
  if(!year)return last
  const {x,y,z}=year.weights
  const w=year.key==='spring'?x:year.key==='summer'?y:year.key==='winter'?z:1-x-y-z
  return w>=.5?year.key:last
}

export function northMoat(scene,art,plants,low,solid){
  const root=new Group(),identity=new Matrix4(),batches={},cells=new Map()
  root.name='北濠·汛料与柳汀'
  root.visible=false
  scene.add(root)
  const leaves=plants.tree('willow',1,3).children[1].material
  for(const [kind,levels] of Object.entries(northMoatKits(art,leaves))){
    const herb=kind==='rush'||kind==='plume'
    batches[kind]=levels.map((parts,tier)=>{
      const meshes=parts.map(({geometry,material})=>{
        const m=new InstancedMesh(geometry,material,tier&&herb?96:12)
        m.name=[root.name,kind,tier,material.name].join('/')
        m.layers.set(1)
        m.castShadow=!tier&&!herb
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
  const wall=walls.find(w=>!w.ring&&!w.edge)
  const offset=(x,z)=>(x-wall.x)*wall.v-(z-wall.z)*wall.u
  let min=Infinity,max=-Infinity
  for(const o of northMoatPlanting()){
    if(o.contact)solid.push(o.contact)
    o.herb=o.kind==='rush'||o.kind==='plume'
    const k=Math.floor(o.x/48)
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(o)
    const q=offset(o.x,o.z)
    min=Math.min(min,q)
    max=Math.max(max,q)
  }
  const view=wardView(),anchor=new Vector3(),eye=new Vector3(),tint=new Color()
  let season='autumn',revision,focus
  function cull(p,zoom=1,year,camera){
    const scale=Math.max(.8,Math.min(1.55,zoom)),range=(low?114:180)*scale
    const q=offset(p.x,p.z)
    if(q<min-range||q>max+range||p.x< -3000-range||p.x>3900+range||Math.abs(p.y)>range+12){
      root.visible=false
      return
    }
    eye.set(p.x,p.y??0,p.z)
    const moved=!root.visible||focus!==scale||anchor.distanceToSquared(eye)>=2.25
    const rev=view.sync(camera,null,'',moved),next=phase(year,season)
    if(!moved&&rev===revision&&season===next)return
    revision=rev
    focus=scale
    season=next
    anchor.copy(eye)
    const [r,g,b,growth]=herbs[season]
    for(const m of root.children)m.count=0
    for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
      const cell=cells.get(i)
      if(!cell)continue
      for(const o of cell){
        const {x,y,z,herb,kind,contact,tone,width,height}=o
        if(herb&&(season==='winter'&&o.age<.56||season==='spring'&&kind==='plume'&&o.age<.82))continue
        const radius=range*(herb?.4:kind==='shoot'?.62:1)
        const dx=x-p.x,dz=z-p.z,dy=y-eye.y,d2=dx*dx+dz*dz+dy*dy
        if(d2>radius*radius||!view.inView(x,z,Math.sqrt(d2),herb?2:4,herb))continue
        const limit=herb?13:contact?28:20
        const near=scale*((low?.63:1)*limit+(o.tier===0?1.6:0))
        o.tier=d2<near*near?0:1
        o.matrix??=new Matrix4().makeRotationY(o.yaw).scale({x:width,y:height,z:width}).setPosition(x,y,z)
        if(herb){
          o.matrix.elements[5]=height*growth
          tint.setRGB(tone*r,(.3+.7*tone)*g,b)
        }else if(contact)tint.setScalar(tone)
        else tint.setRGB(tone,.83+.17*tone,1.15-.15*tone)
        for(const m of batches[kind][o.tier]){
          if(season==='winter'&&m.material===leaves)continue
          reserveInstances(m)
          m.setMatrixAt(m.count,o.matrix)
          m.setColorAt(m.count++,tint)
        }
      }
    }
    root.visible=false
    for(const m of root.children){
      m.visible=m.count>0
      if(!m.visible)continue
      publishWard(m)
      root.visible=true
    }
  }
  return {root,cull}
}
