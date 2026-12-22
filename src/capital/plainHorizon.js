import {Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Vector3} from 'three'
import {apron,apronSurvey,horizonCell,limit} from './plainHorizonPlan.js'
import {horizonTree,vergeKit} from './plainHorizonKits.js'
import {bounds} from './scale.js'
import {span} from './compounds.js'
import {skylineRange} from './skyline.js'
import {cropGrowth} from './crops.js'
import {wardView} from './wardView.js'
import {publishWard,reserveInstances,streamedRigid} from './instanceRoom.js'

const centre=(bounds.north+bounds.south)/2
const inset=bounds.east+apron
const extent=(x,z)=>Math.max(Math.abs(x),Math.abs(z-centre))

export function plainHorizon(scene,art,plants,low){
  const root=new Group(),cells=new Map(),batches=[],clear=apronSurvey()
  root.name='四郊·平畴与远林'
  root.visible=false
  scene.add(root)
  const [stem,crown]=plants.tree('scholar',1,3).children
  function batch(name,g,material){
    const mesh=new InstancedMesh(g,material,128)
    mesh.name=root.name+'/'+name
    mesh.count=0
    mesh.visible=false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.userData.plantIds=[]
    streamedRigid.add(mesh)
    root.add(mesh)
    batches.push(mesh)
    return mesh
  }
  const models={}
  for(const kind of ['row','persimmon','poplar']){
    const {wood,leaves}=horizonTree(kind)
    models[kind]={stem:batch(kind+'/wood',wood,stem.material),crown:batch(kind+'/leaves',leaves,crown.material)}
  }
  const verge=batch('verge',vergeKit(),art.leaf)
  const matrix=new Matrix4(),tint=new Color()
  function emit(mesh,id){
    reserveInstances(mesh)
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,tint)
    mesh.userData.plantIds.push(id)
  }
  // Never survey a page at city startup. Keep recently visited cells
  // through a turn, but bound residency even after a full perimeter tour.
  function page(i,j){
    const key=i*1024+j
    let sites=cells.get(key)
    if(sites)cells.delete(key)
    else{
      sites=horizonCell(i,j,clear)
      if(cells.size>=192)cells.delete(cells.keys().next().value)
    }
    cells.set(key,sites)
    return sites
  }
  const view=wardView(),anchor=new Vector3(),lastSeason=new Vector3(),autumn=new Vector3()
  let lastFocus,lastView
  function cull(p,zoom=1,year,camera){
    const focus=Math.min(1.35,Math.max(1,zoom)),range=(skylineRange(low,p.y)+96)*focus
    if(extent(p.x,p.z)+range+20<inset){
      root.visible=false
      return
    }
    const moved=!root.visible||lastFocus!==focus||anchor.distanceToSquared(p)>=9
    const revision=view.sync(camera,null,'',moved),weights=year?.weights??autumn
    if(!moved&&lastView===revision&&lastSeason.equals(weights))return
    if(moved)anchor.copy(p)
    lastSeason.copy(weights)
    lastFocus=focus
    lastView=revision
    root.visible=true
    for(const mesh of batches){
      mesh.count=0
      mesh.userData.plantIds.length=0
    }
    const {x:spring,y:summer,z:winter}=weights
    // Retain permanent forks. Stagger budbreak and abscission by tree,
    // including transitions that reverse before the target season arrives.
    const shed=.14*spring+winter
    const green=cropGrowth(weights,false),grain=cropGrowth(weights,true)
    const reach=range+18
    for(let j=Math.floor((p.z-reach)/span);j<=Math.floor((p.z+reach)/span);j++)
      for(let i=Math.floor((p.x-reach)/span);i<=Math.floor((p.x+reach)/span);i++){
        const cx=(i+.5)*span,cz=(j+.5)*span,r=extent(cx,cz)
        if(r+span/2<inset||r-span/2>limit)continue
        const d=Math.hypot(cx-p.x,cz-p.z)
        if(d>reach+102||!view.inView(cx,cz,d,120))continue
        for(const site of page(i,j)){
          const {x,y,z,kind,width,height,yaw,id,tone}=site
          const dist=Math.hypot(x-p.x,z-p.z)
          if(dist>reach||!view.inView(x,z,dist,17))continue
          const c=Math.cos(yaw),s=Math.sin(yaw)
          if(kind==='verge'){
            const h=height*(site.gold?grain:green)
            matrix.set(c*width,0,-s,x,site.slope,h,0,y-.032,s*width,0,c,z,0,0,0,1)
            const ripe=site.gold?1-spring-summer-winter:0
            tint.setRGB(1+.46*ripe-.31*summer+.32*winter,1+.17*spring-.27*winter,1-.16*ripe)
            tint.multiplyScalar(tone)
            emit(verge,id)
          }else{
            matrix.set(c*width,0,-s*width,x,0,height,0,y-.032,s*width,0,c*width,z,0,0,0,1)
            tint.setRGB(tone,.75+.25*tone,1.21-.21*tone)
            const tree=models[kind]
            emit(tree.stem,id)
            if(site.drop>=shed)emit(tree.crown,id)
          }
        }
      }
    for(const mesh of batches){
      mesh.visible=mesh.count>0
      if(mesh.visible)publishWard(mesh)
    }
  }
  return {root,cull}
}
