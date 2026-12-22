import {Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {linkWardParts,publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'
import {wardView} from './wardView.js'
import {walls} from './survey.js'
import {datum} from './relief.js'
import {southMoatPlanting,southMoatContacts} from './southMoatPlan.js'
import {southMoatKits} from './southMoatKits.js'

export {southMoatWalks,southMoatViews} from './southMoatPlan.js'

function contacts(o,solid){
  const {x,y,z,width,depth,yaw,rise,kind}=o
  const u=Math.cos(yaw),v=-Math.sin(yaw)
  for(const [a,b,w,d,min,h] of southMoatContacts[kind]){
    const cx=x+u*a*width-v*b*depth,cz=z+v*a*width+u*b*depth
    solid.push({x:cx,z:cz,w:w*width,d:d*depth,min,h,axis:[u,v],slope:rise/width,
      shift:y+rise*a-datum(cx,cz),owner:'south-moat/'+kind})
  }
}

export function southMoat(scene,art,plants,low,solid){
  const root=new Group(),batches={},cells=new Map(),identity=new Matrix4()
  root.name='南城濠·戍鼓与陂滩'
  root.visible=false
  scene.add(root)
  for(const [kind,levels] of Object.entries(southMoatKits(art))){
    batches[kind]=levels.map((parts,tier)=>{
      const meshes=parts.map(({geometry,material})=>{
        const m=new InstancedMesh(geometry,material,tier?32:12)
        m.name=[root.name,kind,tier,material.name].join('/')
        m.layers.set(1)
        m.visible=false
        m.count=0
        m.castShadow=kind==='drum'||kind==='rack'||(!tier&&(kind==='boom'||kind==='plume'||kind==='cattail'))
        m.receiveShadow=true
        m.customDepthMaterial=material.userData.depthMaterial
        m.instanceMatrix.setUsage(DynamicDrawUsage)
        streamedRigid.add(m)
        root.add(m)
        return m
      })
      linkWardParts(meshes.map(m=>[m,identity]))
      return meshes
    })
  }
  for(const o of southMoatPlanting()){
    if(southMoatContacts[o.kind])contacts(o,solid)
    const k=Math.floor(o.x/48)
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(o)
  }
  const wall=walls.find(o=>!o.ring&&o.edge===2)
  const view=wardView(),eye=new Vector3(),anchor=new Vector3(),tint=new Color()
  let revision,focus,season
  function cull(p,zoom=1,year,camera){
    const scale=Math.max(.8,Math.min(1.55,zoom)),range=(low?175:265)*scale
    const off=(p.x-wall.x)*wall.v-(p.z-wall.z)*wall.u
    if(Math.abs(off-38)>range+22||p.x< -3372-range||p.x>2726+range||Math.abs(p.y)>range+12){
      root.visible=false
      return
    }
    eye.set(p.x,p.y??0,p.z)
    const changed=!root.visible||scale!==focus||anchor.distanceToSquared(eye)>2.25
    const rev=view.sync(camera,null,'',changed)
    const key=year?.revision??-1
    if(!changed&&revision===rev&&season===key)return
    anchor.copy(eye)
    revision=rev
    season=key
    focus=scale
    const {x:spring,y:summer,z:winter}=year?.weights??{x:0,y:0,z:0}
    for(const m of root.children)m.count=0
    for(let i=Math.floor((p.x-range)/48);i<=Math.floor((p.x+range)/48);i++){
      const cell=cells.get(i)
      if(!cell)continue
      for(const o of cell){
        const {x,y,z,width,height,depth,kind,tone,age}=o
        const herb=age!==undefined,watch=o.dry&&!herb
        if(herb&&age<.59*winter+(kind==='plume'||kind==='cattail'?.71:.12)*spring)continue
        const d=Math.hypot(x-p.x,y-eye.y,z-p.z)
        if(d>range*(watch?1:herb?.24:.57)||!view.inView(x,z,d,watch?6:herb?2:9,!watch))continue
        const detail=(watch?48:herb?14:23)*(low?.65:1)*scale
        o.tier=d<detail+(o.tier===0?2:0)?0:1
        if(!o.matrix){
          o.matrix=new Matrix4().makeRotationY(o.yaw).scale({x:width,y:height,z:depth}).setPosition(x,y,z)
          o.matrix.elements[1]=o.rise??0
        }
        if(herb){
          o.matrix.elements[5]=height*(1-.37*spring+.08*summer-.31*winter)
          tint.setRGB(tone*(1.16-.27*spring-.35*summer+.18*winter),
            (.27+.73*tone)*(.98+.26*spring+.18*summer-.14*winter),.78+.15*summer-.19*winter)
        }else tint.setScalar(tone)
        for(const m of batches[kind][o.tier]){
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
