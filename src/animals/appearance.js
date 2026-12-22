import * as T from 'three'
import {shadeTexture} from '../craft.js'
import {animalLibrary,detailedAnimal} from './models.js'
import {rig} from './rig.js'

const {sin,cos,PI}=Math
const scales={dog:.016,cat:.0095,hen:.012,sparrow:.0044}
const names={dog:'黄黑背犬',cat:'狸花猫',hen:'褐羽母鸡',sparrow:'家麻雀'}

export function animalModels(group,low,load){
  const library=animalLibrary(load)
  const rigs=new Map()
  const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
  const plane=new T.PlaneGeometry(1,1)
  const shade=new T.MeshBasicMaterial({map:shadeTexture(),transparent:true,opacity:.62,depthWrite:false})
  function create(a){
    const {type,id}=a
    const root=new T.Group()
    root.name=names[type]+'·'+id
    root.userData.species=type
    const patch=new T.Mesh(plane,shade)
    patch.rotation.x=-PI/2
    patch.position.y=.019
    group.add(root)
    const asset=library.get(type)
    const actor=asset?detailedAnimal(a,asset,low,root,patch):fallback(a,root,patch)
    function place(zoom){
      root.position.set(a.x,a.y,a.z)
      root.rotation.y=a.yaw
      root.userData.activity=a.activity
      root.userData.stalking=!!a.prey
      actor.place(zoom)
    }
    return {...actor,root,place}
  }
  function fallback(a,root,patch){
    const {type,id}=a
    if(!rigs.has(type))rigs.set(type,rig(type))
    const model=rigs.get(type)
    const skin=new T.SkinnedMesh(model.geometry,fur)
    const bones=model.joints.map(position=>{
      const b=new T.Bone()
      b.position.fromArray(position)
      skin.add(b)
      return b
    })
    skin.bind(new T.Skeleton(bones))
    skin.boundingSphere=new T.Sphere(new T.Vector3(0,20,0),54)
    skin.receiveShadow=true
    const scale=scales[type]*(1+.065*sin(id*2.33))
    skin.scale.setScalar(scale)
    root.add(skin,patch)
    let nod=0,rest=0,gait=0,spread=0
    function pose(now,dt){
      const t=now+id*1.78
      const bird=type==='sparrow',fowl=type==='hen'||bird
      const fly=a.activity==='fly'
      const phase=a.distance/(scale*(fowl?23:48))*2*PI
      const response=1-Math.exp(-dt*14)
      const feeding=a.activity==='forage'
      const peck=feeding?Math.max(0,sin((fowl?6:2.7)*t))**(fowl?3:1):0
      nod+=(peck-nod)*(1-Math.exp(-dt*25))
      rest+=((a.activity==='rest'?1:0)-rest)*response
      gait+=(Math.min(1,a.speed/a.traits.walk)-gait)*response
      spread+=((fly?1:0)-spread)*response
      const bob=.32*sin(3*t)+gait*.68*sin(2*phase)
      const drop=(fowl?4:9)*rest+nod*(fowl?.2:type==='dog'?1:3)
      const torso=bones[model.body]
      torso.position.y=bob-drop
      const head=bones[model.head]
      head.position.y=model.joints[model.head][1]+bob-drop
      head.rotation.z=-nod*(fowl?1.88:type==='dog'?1.42:1.69)-rest*.35+.05*sin(4*t)+
        (a.activity==='alert'?.13:0)
      head.rotation.y=(.18+.16*rest)*sin(2.2*t)+a.gaze*.73
      const tail=bones[model.tail]
      tail.position.y=model.joints[model.tail][1]+bob-drop
      tail.rotation.y=(type==='dog'?.49:.2)*sin(t*(type==='dog'?8:3))
      tail.rotation.z=rest*.6+gait*.36+.08*sin(2*t)
      for(const {s,front,knee,paw} of model.legs){
        const p=phase+(s<0?PI:0)+(front?PI:0)
        const advance=gait*(fowl?5.6:11.2)*cos(p)
        const lift=gait*(fowl?3.8:5.2)*Math.max(0,-sin(p))
        const foot=bones[paw].position
        foot.x=model.joints[paw][0]+advance+(front?5:-3)*rest
        foot.y=model.joints[paw][1]+lift+spread*6
        if(knee!==undefined){
          const bend=front?-1:1
          bones[knee].position.x=model.joints[knee][0]+advance*.5+bend*(lift*.58+drop*.46)
          bones[knee].position.y=12+(lift+bob-drop)*.5
        }
      }
      for(const {wing,s} of model.wings){
        const w=bones[wing]
        w.position.y=20+bob-drop
        w.scale.x=1+spread*.82
        w.rotation.y=s*spread*1.22
        w.rotation.x=-s*spread*(.3+sin(t*47)*.95)
      }
      skin.rotation.z=spread*.12*sin(t*12)
    }
    function place(){
      skin.position.y=a.lift
      const footprint=scale/(1+a.lift*2)
      patch.scale.set(footprint*68,footprint*35,1)
    }
    return {skin,pose,place}
  }
  function dispose(){
    library.dispose()
    for(const model of rigs.values())model.geometry.dispose()
    plane.dispose()
    shade.map.dispose()
    shade.dispose()
    fur.dispose()
  }
  return {create,dispose,ready:library.ready,prepare:library.prepare}
}
