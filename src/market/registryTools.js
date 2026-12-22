import {Mesh,Vector3,MathUtils} from 'three'
import {meshWriter} from '../architecture/mesh.js'

const shapes=new Map()
const oak=0x69391f,bamboo=0xc49449,red=0xa33925,paper=0xeddcb4,ink=0x302926
function shape(key,wood){
  if(shapes.has(key))return shapes.get(key)
  const m=meshWriter({wood})
  if(key==='朱印'){
    m.box(0,-.053,0,.097,.055,.095,red)
    m.box(0,-.084,0,.092,.008,.091,0xc42b17)
    m.lathe(0,-.03,0,[[.044,0],[.023,.036],[.039,.073],[0,.084]],bamboo,'wood',10)
  }else if(key==='朱笔'){
    m.box(0,0,0,.247,.016,.016,oak)
    m.box(.108,0,0,.025,.022,.022,ink)
    m.beam([.118,0,0],[.159,0,0],.013,.014,red)
  }else if(key==='校样'){
    m.box(0,0,0,.285,.021,.354,0x375260)
    m.box(0,.013,0,.272,.009,.341,paper)
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)
      m.box(i*.033,.019,j*.094,.008,.004,.062+.006*((i+j+4)%3),ink)
    m.box(.079,.02,.114,.046,.005,.043,red)
  }else if(key==='勘合'){
    for(const s of [-1,1]){
      const z=s*.1
      m.box(0,0,z,.267,.033,.174,bamboo)
      for(let j=-2;j<=2;j++)m.box(j*.042,.019,z,.01,.007,j===1?.112:.081,ink)
      m.box(.084,.024,s*.039,.059,.008,.05,red)
    }
  }else if(key==='印匣'){
    m.box(0,0,0,.29,.135,.38,red)
    m.box(0,.041,0,.305,.018,.39,oak)
    for(const z of [-.134,.134])m.box(0,0,z,.308,.144,.019,bamboo)
    m.box(0,.071,0,.187,.009,.06,paper)
  }else if(key==='挑钩'){
    m.box(.08,0,0,.35,.023,.023,bamboo)
    m.beam([.25,0,0],[.29,.068,0],.018,.018,oak)
    m.beam([.29,.068,0],[.235,.081,0],.018,.018,oak)
  }else if(key==='竹耙'){
    m.box(.18,0,0,.51,.025,.025,bamboo)
    m.box(.416,0,0,.029,.041,.212,oak)
    for(let i=-3;i<=3;i++)m.box(.417,-.052,i*.032,.016,.115,.014,bamboo)
  }else if(key==='磨拐'){
    m.box(.45,0,0,1.1,.046,.05,oak)
    for(const x of [0,.9])m.box(x,0,0,.075,.057,.061,bamboo)
  }else if(key==='谷筛'||key==='果筐'){
    const grain=key==='谷筛',h=grain?.047:.093
    m.lathe(0,0,0,[[0,-h],[.163,-h],[.213,h],[.19,h],[.17,-h+.03],[0,-h+.03]],bamboo,'wood',16)
    m.lathe(0,0,0,[[.21,h-.015],[.218,h]],oak,'wood',16)
    if(grain){
      m.lathe(0,0,0,[[.178,0],[0,.032]],0xe5b952,'wood',14)
      for(let i=0;i<24;i++)m.box(.14*Math.cos(i*2.4),.013,.14*Math.sin(i*2.4),.018,.012,.013,paper)
    }else for(let i=0;i<7;i++)m.lathe(.117*Math.sin(i*1.047),i===6?.096:.055,i===6?0:.117*Math.cos(i*1.047),
      [[0,-.054],[.056,-.017],[.053,.028],[.025,.05],[0,.047]],i%2?0xd96728:0xea943e,'wood',8)
  }else if(key==='采竿'){
    m.box(.43,0,0,1.14,.024,.024,bamboo)
    for(let i=0;i<5;i++)m.box(i*.2,0,0,.017,.029,.029,oak)
  }else{
    const r=key==='采李兜'?.103:.13
    m.lathe(0,0,0,[[0,-.169],[r*.76,-.125],[r,0],[r-.012,0],[r*.72,-.12],[0,-.15]],bamboo,'wood',10)
    m.lathe(0,0,0,[[r,-.02],[r+.004,0]],oak,'wood',10)
    for(const s of [-1,1])m.beam([-r,-.07,0],[-.04,.085,s*r*.8],.014,.015,oak)
    if(key==='采柿兜')for(const s of [-1,1]){
      m.beam([r,0,0],[.054,.104,s*.03],.015,.015,ink)
    }
    const hue={'采桃兜':0xec8767,'采李兜':0x9f3e53,'采柿兜':0xe87417}[key]
    m.lathe(0,-.049,0,[[0,-.071],[.071,-.035],[.078,.019],[.044,.058],[0,.057]],hue,'wood',8)
  }
  const geometry=m.finish(key).children[0].geometry
  shapes.set(key,geometry)
  return geometry
}

// workPose has already solved the wrists and restored the previous pose.
// Fit only to its live grip. Never mutate a borrowed skeleton or geometry.
const dressed=new WeakMap(),tip=new Vector3(),axis=new Vector3(1,0,0),left=new Vector3()
// Hold the working end at the fixture and let the handle slide in the
// palm. Shaft length stays fixed through the stroke.
function aim(mesh,target,length){
  mesh.position.set(-.063,0,0)
  target.sub(mesh.position)
  const slide=target.length()-length
  mesh.quaternion.setFromUnitVectors(axis,target.normalize())
  mesh.position.addScaledVector(target,slide)
}
export function registryTools(root,job){
  const {work}=job,key=work?.registry??job.point?.registry??job.delivery?.registry
  let state=dressed.get(root)
  if(!key&&!state)return
  const slot=key&&root.children.find(o=>o.visible&&o.userData.handheld)
  if(state&&state.key===key&&!slot)return
  if(state&&(state.key!==key||slot!==state.slot)){
    const {slot,stock,mesh,support}=state
    if(!slot.visible||![job.work,job.point,job.delivery].some(q=>q?.backstreet||q?.herb))stock.visible=true
    slot.remove(mesh)
    if(support)slot.remove(support)
    dressed.delete(root)
    state=null
  }
  if(!slot)return
  if(!state){
    const stock=slot.children[0]
    function fit(name){
      const mesh=new Mesh(shape(name,stock.material),stock.material)
      mesh.receiveShadow=mesh.userData.handheld=true
      mesh.name=name
      slot.add(mesh)
      return mesh
    }
    stock.visible=false
    state={key,slot,stock,mesh:fit(key)}
    if(work)state.wrist=root.getObjectByName('L_Hand')
    if(work?.tree)state.support=fit('采竿')
    if(key==='朱笔'||key==='朱印')state.support=fit('校样')
    dressed.set(root,state)
  }
  const {mesh,support,wrist}=state
  if(!wrist)return
  slot.worldToLocal(wrist.getWorldPosition(left))
  mesh.position.set(-.063,0,0)
  mesh.quaternion.copy(slot.quaternion).invert()
  if(work.tree||key==='磨拐'){
    // A long fruit pole nods towards the particular fruiting spur. The
    // short crank stays coupled to the fixed peg on the upper millstone.
    const shaft=support??mesh
    const lift=MathUtils.smoothstep(slot.position.y*root.scale.y,1.25,1.46)
    if(work.tree){
      // Cradle the peach, sweep under the plum, pull the forked
      // persimmon cutter down the stem.
      const drop=1-lift
      if(key==='采桃兜')tip.set(.85-.11*drop,work.spur[2]-.08-.29*drop,.09*drop)
      if(key==='采李兜')tip.set(.85+.08*drop,work.spur[2]-.07-.38*drop,-.27*drop)
      if(key==='采柿兜')tip.set(.85+.06*drop,work.spur[2]-.09-.52*drop,0)
    }else tip.set(.605,1.54,0)
    tip.addScaledVector(slot.position,-root.scale.x).applyQuaternion(mesh.quaternion)
    if(support)mesh.position.copy(tip)
    shaft.scale.x=support?Math.hypot(.53,work.spur[2]-1.53):.35
    aim(shaft,tip,shaft.scale.x)
  }else if(support){
    support.quaternion.copy(mesh.quaternion)
    support.position.copy(left).add(tip.set(.057,-.041,.146).applyQuaternion(mesh.quaternion))
    if(key==='朱印'){
      const press=1-MathUtils.smoothstep(slot.position.y*root.scale.y-work.h,-.04,.09)
      tip.subVectors(mesh.position,support.position).applyQuaternion(slot.quaternion)
      tip.set(0,tip.y-.11-.054*(1-press),0)
      support.position.add(tip.applyQuaternion(mesh.quaternion))
    }else{
      tip.subVectors(support.position,mesh.position).applyQuaternion(slot.quaternion)
      tip.x+=.031
      tip.y+=.021
      tip.applyQuaternion(support.quaternion).add(mesh.position)
      aim(mesh,tip,.159)
    }
  }else if(key==='竹耙'||key==='挑钩'){
    const rake=key==='竹耙'
    const height=slot.position.y*root.scale.y
    tip.set(rake?.94:.61,rake?Math.max(1.31,height+.03):height+.13,slot.quaternion.y*.42)
    tip.addScaledVector(slot.position,-root.scale.x).applyQuaternion(mesh.quaternion)
    mesh.scale.x=rake?1.46:1.15
    aim(mesh,tip,mesh.scale.x*(rake?.417:.29))
  }else{
    mesh.position.lerp(left,.5)
    if(key==='谷筛')mesh.rotateX(.21*slot.quaternion.z)
    else mesh.rotateZ(.42)
  }
}
